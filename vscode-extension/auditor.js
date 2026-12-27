"use strict";

/**
 * Deterministic AWS + LLM/Bedrock FinOps Audit Engine (Zero External Dependencies).
 * Mirrors aws_finops_guard/auditor.py so the VS Code extension works out-of-the-box
 * with zero Python installation and zero cloud credentials leaving the workstation.
 */

const GUMROAD_PRO_URL = "https://gabbler407.gumroad.com/l/aws-finops-guard-pro";

const LLM_PRICING_PER_1M = {
  "claude-3-5-sonnet": { input: 3.0, output: 15.0, tier: "premium" },
  "claude-3-5-haiku": { input: 0.8, output: 4.0, tier: "fast" },
  "gpt-4o": { input: 2.5, output: 10.0, tier: "premium" },
  "gpt-4o-mini": { input: 0.15, output: 0.6, tier: "fast" },
  "gemini-2.5-pro": { input: 1.25, output: 10.0, tier: "premium" },
  "gemini-2.5-flash": { input: 0.15, output: 0.6, tier: "fast" },
  "amazon-nova-pro": { input: 0.8, output: 3.2, tier: "balanced" },
  "amazon-nova-lite": { input: 0.06, output: 0.24, tier: "fast" },
};

const SAMPLE_SNAPSHOT = {
  account_alias: "demo-prod-us-east-1",
  region: "us-east-1",
  ebs_volumes: [
    { id: "vol-0a1b2c3d4e5f001", type: "gp2", size_gb: 500, state: "in-use", tags: { Env: "prod" } },
    { id: "vol-0a1b2c3d4e5f002", type: "gp3", size_gb: 250, state: "available", tags: {} },
  ],
  nat_gateways: [
    { id: "nat-0123456789abcdef0", avg_gb_per_month: 1800, has_s3_gateway_endpoint: false },
    { id: "nat-0123456789abcdef1", avg_gb_per_month: 0.4, has_s3_gateway_endpoint: true },
  ],
  elastic_ips: [
    { allocation_id: "eipalloc-00112233", associated: false },
    { allocation_id: "eipalloc-00112244", associated: true },
  ],
  rds_instances: [
    { id: "db-staging-01", instance_class: "db.m5.xlarge", avg_cpu_pct: 6.5, monthly_cost_usd: 292.0, env: "staging" },
  ],
  llm_workloads: [
    {
      name: "support-triage-agent",
      model: "claude-3-5-sonnet",
      monthly_input_millions: 45.0,
      monthly_output_millions: 12.0,
      prompt_cache_enabled: false,
      task_complexity: "classification",
    },
  ],
};

function round2(value) {
  return Math.round((Number(value) + Number.EPSILON) * 100) / 100;
}

function formatUsd(value) {
  return Number(value).toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

function escapeHtml(text) {
  return String(text)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function auditSnapshot(snapshot) {
  const data = snapshot && typeof snapshot === "object" ? snapshot : {};
  const findings = [];
  const region = String(data.region || "us-east-1");

  // 1. EBS Volumes (unattached or legacy gp2)
  const ebsVolumes = Array.isArray(data.ebs_volumes) ? data.ebs_volumes : [];
  for (const vol of ebsVolumes) {
    if (!vol || typeof vol !== "object") continue;
    const vid = String(vol.id || "vol-unknown");
    const vtype = String(vol.type || "gp3").toLowerCase();
    const sizeGb = Number(vol.size_gb || 0);
    const state = String(vol.state || "in-use").toLowerCase();

    if (state === "available" && sizeGb > 0) {
      const waste = round2(sizeGb * (vtype === "gp2" ? 0.1 : 0.08));
      findings.push({
        rule_id: "FINOPS-EBS-001",
        severity: "HIGH",
        category: "AWS Storage",
        resource: vid,
        monthly_waste_usd: waste,
        summary: `Unattached EBS volume (${sizeGb.toFixed(0)} GB ${vtype}) incurring $${waste.toFixed(2)}/mo.`,
        recommendation: "Create final snapshot if needed and delete unattached EBS volume.",
        terraform_patch: `# Remove orphaned aws_ebs_volume "${vid}" after taking snapshot\n# terraform state rm aws_ebs_volume.${vid.replace(/-/g, "_")}`,
        cli_command: `aws ec2 create-snapshot --region ${region} --volume-id ${vid} && aws ec2 delete-volume --region ${region} --volume-id ${vid}`,
      });
    } else if (vtype === "gp2" && sizeGb >= 50) {
      const waste = round2(sizeGb * 0.02);
      findings.push({
        rule_id: "FINOPS-EBS-002",
        severity: "MEDIUM",
        category: "AWS Storage",
        resource: vid,
        monthly_waste_usd: waste,
        summary: `Legacy gp2 EBS volume (${sizeGb.toFixed(0)} GB) costs 20% more than gp3 (+$${waste.toFixed(2)}/mo).`,
        recommendation: "Migrate online with zero downtime from gp2 to gp3.",
        terraform_patch: `resource "aws_ebs_volume" "${vid.replace(/-/g, "_")}" {\n  type = "gp3"\n  size = ${Math.trunc(sizeGb)}\n}`,
        cli_command: `aws ec2 modify-volume --region ${region} --volume-id ${vid} --volume-type gp3`,
      });
    }
  }

  // 2. NAT Gateways (idle or missing S3/DynamoDB Gateway Endpoints)
  const natGateways = Array.isArray(data.nat_gateways) ? data.nat_gateways : [];
  for (const nat of natGateways) {
    if (!nat || typeof nat !== "object") continue;
    const nid = String(nat.id || "nat-unknown");
    const gb = Number(nat.avg_gb_per_month || 0);
    const hasEp = nat.has_s3_gateway_endpoint === undefined ? true : Boolean(nat.has_s3_gateway_endpoint);

    if (gb < 5.0) {
      const waste = 32.85;
      findings.push({
        rule_id: "FINOPS-NET-001",
        severity: "HIGH",
        category: "AWS Networking",
        resource: nid,
        monthly_waste_usd: waste,
        summary: `Idle NAT Gateway (${gb.toFixed(1)} GB/mo) burning $${waste.toFixed(2)}/mo base hourly charge.`,
        recommendation: "Delete unused NAT Gateway or consolidate single-AZ NAT in non-prod VPCs.",
        terraform_patch: `# Remove idle aws_nat_gateway "${nid}" and update non-prod route tables`,
        cli_command: `aws ec2 delete-nat-gateway --region ${region} --nat-gateway-id ${nid}`,
      });
    } else if (!hasEp && gb >= 100) {
      const s3Gb = gb * 0.65;
      const waste = round2(s3Gb * 0.045);
      findings.push({
        rule_id: "FINOPS-NET-002",
        severity: "HIGH",
        category: "AWS Networking",
        resource: nid,
        monthly_waste_usd: waste,
        summary: `NAT Gateway processing ${gb.toFixed(0)} GB/mo without S3 Gateway Endpoint (~$${waste.toFixed(2)}/mo avoidable).`,
        recommendation: "Attach a $0 AWS VPC Gateway Endpoint for S3 and DynamoDB.",
        terraform_patch: `resource "aws_vpc_endpoint" "s3_gateway" {\n  vpc_id            = var.vpc_id\n  service_name      = "com.amazonaws.${region}.s3"\n  vpc_endpoint_type = "Gateway"\n  route_table_ids   = var.private_route_table_ids\n}`,
        cli_command: `aws ec2 create-vpc-endpoint --region ${region} --vpc-id <VPC_ID> --service-name com.amazonaws.${region}.s3 --vpc-endpoint-type Gateway`,
      });
    }
  }

  // 3. Unattached Elastic IPs
  const elasticIps = Array.isArray(data.elastic_ips) ? data.elastic_ips : [];
  for (const eip of elasticIps) {
    if (!eip || typeof eip !== "object") continue;
    const associated = eip.associated === undefined ? true : Boolean(eip.associated);
    if (!associated) {
      const aid = String(eip.allocation_id || "eipalloc-unknown");
      const waste = 3.65;
      findings.push({
        rule_id: "FINOPS-NET-003",
        severity: "LOW",
        category: "AWS Networking",
        resource: aid,
        monthly_waste_usd: waste,
        summary: `Unassociated Elastic IP (${aid}) billed at $0.005/hr ($${waste.toFixed(2)}/mo).`,
        recommendation: "Release unused Elastic IP immediately.",
        terraform_patch: `# Remove unused aws_eip "${aid}" resource block`,
        cli_command: `aws ec2 release-address --region ${region} --allocation-id ${aid}`,
      });
    }
  }

  // 4. Oversized / Idle RDS
  const rdsInstances = Array.isArray(data.rds_instances) ? data.rds_instances : [];
  for (const db of rdsInstances) {
    if (!db || typeof db !== "object") continue;
    const dbid = String(db.id || "db-unknown");
    const cpu = Number(db.avg_cpu_pct !== undefined && db.avg_cpu_pct !== null ? db.avg_cpu_pct : 50);
    const cost = Number(db.monthly_cost_usd || 0);
    const env = String(db.env || "prod").toLowerCase();

    if (cpu < 15.0 && cost >= 80) {
      const factor = env !== "prod" ? 0.55 : 0.35;
      const waste = round2(cost * factor);
      findings.push({
        rule_id: "FINOPS-RDS-001",
        severity: "HIGH",
        category: "AWS Databases",
        resource: dbid,
        monthly_waste_usd: waste,
        summary: `Underutilized RDS (${db.instance_class || "unknown"}, ${cpu.toFixed(1)}% CPU, $${cost.toFixed(0)}/mo) wastes ~$${waste.toFixed(2)}/mo.`,
        recommendation: "Downsize instance class or switch non-prod to Aurora Serverless v2 with scale-to-zero.",
        terraform_patch: `resource "aws_db_instance" "${dbid.replace(/-/g, "_")}" {\n  instance_class = "db.t4g.medium"\n}`,
        cli_command: `aws rds modify-db-instance --region ${region} --db-instance-identifier ${dbid} --db-instance-class db.t4g.medium --apply-immediately`,
      });
    }
  }

  // 5. LLM / Bedrock Agent Token Optimization
  const llmWorkloads = Array.isArray(data.llm_workloads) ? data.llm_workloads : [];
  for (const wl of llmWorkloads) {
    if (!wl || typeof wl !== "object") continue;
    const name = String(wl.name || "llm-agent");
    const model = String(wl.model || "claude-3-5-sonnet").toLowerCase();
    const inM = Number(wl.monthly_input_millions || 0);
    const outM = Number(wl.monthly_output_millions || 0);
    const cached = Boolean(wl.prompt_cache_enabled);
    const complexity = String(wl.task_complexity || "general").toLowerCase();
    const pricing = LLM_PRICING_PER_1M[model];
    if (!pricing || inM + outM <= 0) continue;

    const currentCost = round2(inM * pricing.input + outM * pricing.output);
    const fastTasks = new Set(["classification", "extraction", "routing", "triage"]);

    if (pricing.tier === "premium" && fastTasks.has(complexity)) {
      const fastModel = model.includes("gemini")
        ? "gemini-2.5-flash"
        : model.includes("nova")
        ? "amazon-nova-lite"
        : "claude-3-5-haiku";
      const fp = LLM_PRICING_PER_1M[fastModel];
      const newCost = round2(inM * fp.input + outM * fp.output);
      const waste = round2(Math.max(0.0, currentCost - newCost));
      if (waste >= 10.0) {
        findings.push({
          rule_id: "FINOPS-LLM-001",
          severity: "CRITICAL",
          category: "AI / LLM FinOps",
          resource: `${name} (${model})`,
          monthly_waste_usd: waste,
          summary: `Premium model '${model}' used for ${complexity} ($${currentCost.toFixed(2)}/mo vs $${newCost.toFixed(2)}/mo on '${fastModel}').`,
          recommendation: `Route ${complexity} turns to '${fastModel}' and enable prompt caching for system instructions.`,
          terraform_patch: `# Tiered model routing env var for ${name}\nLLM_ROUTER_FAST_MODEL="${fastModel}"\nLLM_PROMPT_CACHE_ENABLED="true"`,
          cli_command: `# Update agent config: set model=${fastModel} & enable prompt_caching=true (est. savings $${waste.toFixed(2)}/mo)`,
        });
      }
    } else if (!cached && inM >= 10.0) {
      const waste = round2(inM * pricing.input * 0.45);
      findings.push({
        rule_id: "FINOPS-LLM-002",
        severity: "MEDIUM",
        category: "AI / LLM FinOps",
        resource: `${name} (${model})`,
        monthly_waste_usd: waste,
        summary: `Prompt caching disabled on ${inM.toFixed(1)}M input tokens/mo (~$${waste.toFixed(2)}/mo avoidable input cost).`,
        recommendation: "Enable Bedrock / Anthropic / Gemini Context Caching for repeated system prompts & RAG headers.",
        terraform_patch: `# Enable context caching on ${name}\nLLM_PROMPT_CACHE_ENABLED="true"`,
        cli_command: `# Enable prompt caching on ${name} (est. savings $${waste.toFixed(2)}/mo)`,
      });
    }
  }

  const totalMonthly = round2(findings.reduce((acc, f) => acc + f.monthly_waste_usd, 0));
  const totalAnnual = round2(totalMonthly * 12.0);

  return {
    account_alias: String(data.account_alias || "unknown"),
    region,
    findings_count: findings.length,
    estimated_monthly_savings_usd: totalMonthly,
    estimated_annual_savings_usd: totalAnnual,
    findings,
  };
}

function renderMarkdownReport(result) {
  const lines = [
    `# AWS & AI FinOps Guard Report — \`${result.account_alias}\` (\`${result.region}\`)`,
    "",
    `- **Findings Detected:** \`${result.findings_count}\``,
    `- **Estimated Monthly Savings:** **\`$${formatUsd(result.estimated_monthly_savings_usd)} USD/mo\`**`,
    `- **Estimated Annual Savings:** **\`$${formatUsd(result.estimated_annual_savings_usd)} USD/yr\`**`,
    "",
    "## Findings Breakdown",
    "",
    "| Rule | Severity | Resource | Monthly Waste | Recommendation |",
    "|---|---|---|---:|---|",
  ];

  for (const f of result.findings) {
    lines.push(
      `| \`${f.rule_id}\` | **${f.severity}** | \`${f.resource}\` | \`$${formatUsd(f.monthly_waste_usd)}\` | ${f.recommendation} |`
    );
  }

  lines.push(
    "",
    "---",
    `> **Unlock Terraform HCL Auto-Fix & CI/CD SARIF Pro License ($7 One-Time · Reg. $49):** ${GUMROAD_PRO_URL} | **48h Async AWS & LLM FinOps Audit ($99):** https://gabrielnino.com/finops-audit/`,
    ""
  );
  return lines.join("\n");
}

function renderWebviewHtml(result, sourceLabel) {
  const sorted = [...result.findings].sort((a, b) => b.monthly_waste_usd - a.monthly_waste_usd);
  const rowsHtml = sorted.length
    ? sorted
        .map((f) => {
          const sevClass = `sev-${String(f.severity || "LOW").toLowerCase()}`;
          return `
            <tr>
              <td><code>${escapeHtml(f.rule_id)}</code></td>
              <td><span class="badge ${sevClass}">${escapeHtml(f.severity)}</span></td>
              <td>
                <div class="res-name">${escapeHtml(f.resource)}</div>
                <div class="res-cat">${escapeHtml(f.category)}</div>
              </td>
              <td class="money">$${formatUsd(f.monthly_waste_usd)}/mo</td>
              <td>
                <div class="summary">${escapeHtml(f.summary)}</div>
                <div class="rec"><strong>Fix:</strong> ${escapeHtml(f.recommendation)}</div>
              </td>
            </tr>`;
        })
        .join("\n")
    : `<tr><td colspan="5" class="empty">No FinOps waste detected in this snapshot.</td></tr>`;

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>AWS &amp; AI FinOps Guard Report</title>
  <style>
    :root {
      color-scheme: light dark;
    }
    body {
      font-family: var(--vscode-font-family, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif);
      color: var(--vscode-editor-foreground, #e5e7eb);
      background: var(--vscode-editor-background, #111827);
      margin: 0;
      padding: 24px;
      line-height: 1.5;
    }
    .header {
      display: flex;
      flex-wrap: wrap;
      justify-content: space-between;
      align-items: center;
      gap: 12px;
      border-bottom: 1px solid var(--vscode-panel-border, rgba(148, 163, 184, 0.25));
      padding-bottom: 16px;
      margin-bottom: 20px;
    }
    h1 {
      font-size: 1.35rem;
      margin: 0 0 4px 0;
    }
    .meta {
      font-size: 0.85rem;
      opacity: 0.8;
    }
    .actions {
      display: flex;
      gap: 10px;
      flex-wrap: wrap;
    }
    button {
      cursor: pointer;
      border: none;
      border-radius: 6px;
      padding: 9px 14px;
      font-size: 0.85rem;
      font-weight: 600;
    }
    .btn-primary {
      background: #059669;
      color: #ffffff;
    }
    .btn-primary:hover {
      background: #047857;
    }
    .btn-secondary {
      background: var(--vscode-button-secondaryBackground, #334155);
      color: var(--vscode-button-secondaryForeground, #f8fafc);
    }
    .kpi-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(190px, 1fr));
      gap: 14px;
      margin-bottom: 22px;
    }
    .kpi {
      border: 1px solid var(--vscode-panel-border, rgba(148, 163, 184, 0.25));
      border-radius: 8px;
      padding: 14px 16px;
      background: var(--vscode-sideBar-background, rgba(30, 41, 59, 0.45));
    }
    .kpi-label {
      font-size: 0.78rem;
      text-transform: uppercase;
      letter-spacing: 0.04em;
      opacity: 0.75;
    }
    .kpi-value {
      font-size: 1.55rem;
      font-weight: 700;
      margin-top: 4px;
    }
    .kpi-savings {
      color: #10b981;
    }
    table {
      width: 100%;
      border-collapse: collapse;
      margin-bottom: 22px;
      font-size: 0.88rem;
    }
    th, td {
      text-align: left;
      padding: 10px 12px;
      border-bottom: 1px solid var(--vscode-panel-border, rgba(148, 163, 184, 0.2));
      vertical-align: top;
    }
    th {
      font-size: 0.78rem;
      text-transform: uppercase;
      letter-spacing: 0.04em;
      opacity: 0.8;
    }
    .money {
      text-align: right;
      font-weight: 700;
      white-space: nowrap;
      color: #f59e0b;
    }
    .res-name {
      font-weight: 600;
    }
    .res-cat {
      font-size: 0.78rem;
      opacity: 0.72;
    }
    .summary {
      margin-bottom: 4px;
    }
    .rec {
      font-size: 0.82rem;
      opacity: 0.88;
    }
    .badge {
      display: inline-block;
      padding: 2px 8px;
      border-radius: 999px;
      font-size: 0.72rem;
      font-weight: 700;
    }
    .sev-critical { background: #dc2626; color: #fff; }
    .sev-high { background: #ea580c; color: #fff; }
    .sev-medium { background: #d97706; color: #fff; }
    .sev-low { background: #2563eb; color: #fff; }
    .pro-banner {
      border: 1px solid rgba(16, 185, 129, 0.45);
      border-radius: 10px;
      padding: 18px 20px;
      background: rgba(16, 185, 129, 0.08);
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 14px;
    }
    .pro-banner h2 {
      margin: 0 0 4px 0;
      font-size: 1.05rem;
    }
    .pro-banner p {
      margin: 0;
      font-size: 0.86rem;
      opacity: 0.9;
    }
    .empty {
      text-align: center;
      padding: 28px;
      opacity: 0.8;
    }
  </style>
</head>
<body>
  <div class="header">
    <div>
      <h1>AWS &amp; AI FinOps Guard</h1>
      <div class="meta">
        Account: <strong>${escapeHtml(result.account_alias)}</strong> &middot;
        Region: <strong>${escapeHtml(result.region)}</strong> &middot;
        Source: <code>${escapeHtml(sourceLabel)}</code>
      </div>
    </div>
    <div class="actions">
      <button class="btn-secondary" id="copyMdBtn">Copy Markdown Report</button>
      <button class="btn-primary" id="unlockProTopBtn">Unlock Pro ($7) &rarr;</button>
    </div>
  </div>

  <div class="kpi-grid">
    <div class="kpi">
      <div class="kpi-label">Waste Findings</div>
      <div class="kpi-value">${result.findings_count}</div>
    </div>
    <div class="kpi">
      <div class="kpi-label">Estimated Monthly Savings</div>
      <div class="kpi-value kpi-savings">$${formatUsd(result.estimated_monthly_savings_usd)}/mo</div>
    </div>
    <div class="kpi">
      <div class="kpi-label">Estimated Annual Savings</div>
      <div class="kpi-value kpi-savings">$${formatUsd(result.estimated_annual_savings_usd)}/yr</div>
    </div>
  </div>

  <table>
    <thead>
      <tr>
        <th>Rule</th>
        <th>Severity</th>
        <th>Resource</th>
        <th style="text-align:right">Monthly Waste</th>
        <th>Finding &amp; Recommendation</th>
      </tr>
    </thead>
    <tbody>
      ${rowsHtml}
    </tbody>
  </table>

  <div class="pro-banner">
    <div>
      <h2>Automate Fixes with Terraform HCL Patches &amp; CI/CD SARIF</h2>
      <p>
        Unlock ready-to-apply Terraform HCL auto-fix patches, copy-paste AWS CLI cleanup commands,
        and GitHub Code Scanning SARIF 2.1.0 export with a one-time $7 Pro License (Reg. $49) — or book a 48h Async AWS &amp; LLM FinOps Audit ($99) at gabrielnino.com/finops-audit.
      </p>
    </div>
    <button class="btn-primary" id="unlockProBtn">
      Unlock Terraform HCL Auto-Fix &amp; CI/CD SARIF Pro License ($7 One-Time · Reg. $49)
    </button>
  </div>

  <script>
    const vscode = acquireVsCodeApi();
    document.getElementById("copyMdBtn").addEventListener("click", () => {
      vscode.postMessage({ type: "copyMarkdown" });
    });
    document.getElementById("unlockProBtn").addEventListener("click", () => {
      vscode.postMessage({ type: "openPro" });
    });
    document.getElementById("unlockProTopBtn").addEventListener("click", () => {
      vscode.postMessage({ type: "openPro" });
    });
  </script>
</body>
</html>`;
}

module.exports = {
  GUMROAD_PRO_URL,
  LLM_PRICING_PER_1M,
  SAMPLE_SNAPSHOT,
  auditSnapshot,
  formatUsd,
  renderMarkdownReport,
  renderWebviewHtml,
};
