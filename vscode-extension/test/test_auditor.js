"use strict";

const assert = require("assert");
const {
  GUMROAD_PRO_URL,
  SAMPLE_SNAPSHOT,
  auditSnapshot,
  renderMarkdownReport,
  renderWebviewHtml,
} = require("../auditor");

function testSampleSnapshot() {
  const result = auditSnapshot(SAMPLE_SNAPSHOT);
  assert.strictEqual(result.account_alias, "demo-prod-us-east-1");
  assert.strictEqual(result.region, "us-east-1");
  assert.strictEqual(result.findings_count, 7, `Expected 7 findings, got ${result.findings_count}`);
  assert.strictEqual(
    result.estimated_monthly_savings_usd,
    510.75,
    `Expected $510.75/mo, got ${result.estimated_monthly_savings_usd}`
  );
  assert.strictEqual(
    result.estimated_annual_savings_usd,
    6129.0,
    `Expected $6129.00/yr, got ${result.estimated_annual_savings_usd}`
  );

  const ruleMap = new Map(result.findings.map((f) => [f.rule_id, f.monthly_waste_usd]));
  assert.strictEqual(ruleMap.get("FINOPS-EBS-001"), 20.0);
  assert.strictEqual(ruleMap.get("FINOPS-EBS-002"), 10.0);
  assert.strictEqual(ruleMap.get("FINOPS-NET-001"), 32.85);
  assert.strictEqual(ruleMap.get("FINOPS-NET-002"), 52.65);
  assert.strictEqual(ruleMap.get("FINOPS-NET-003"), 3.65);
  assert.strictEqual(ruleMap.get("FINOPS-RDS-001"), 160.6);
  assert.strictEqual(ruleMap.get("FINOPS-LLM-001"), 231.0);
}

function testPromptCachingRule() {
  const result = auditSnapshot({
    account_alias: "ai-prod",
    region: "us-west-2",
    llm_workloads: [
      {
        name: "rag-assistant",
        model: "gpt-4o",
        monthly_input_millions: 20.0,
        monthly_output_millions: 2.0,
        prompt_cache_enabled: false,
        task_complexity: "general",
      },
    ],
  });

  assert.strictEqual(result.findings_count, 1);
  assert.strictEqual(result.findings[0].rule_id, "FINOPS-LLM-002");
  // 20 * 2.50 * 0.45 = 22.50
  assert.strictEqual(result.findings[0].monthly_waste_usd, 22.5);
  assert.strictEqual(result.estimated_monthly_savings_usd, 22.5);
}

function testCleanSnapshot() {
  const result = auditSnapshot({
    account_alias: "clean-account",
    region: "us-east-1",
    ebs_volumes: [{ id: "vol-ok", type: "gp3", size_gb: 100, state: "in-use" }],
    nat_gateways: [{ id: "nat-ok", avg_gb_per_month: 50, has_s3_gateway_endpoint: true }],
    elastic_ips: [{ allocation_id: "eip-ok", associated: true }],
    rds_instances: [{ id: "db-ok", instance_class: "db.t4g.medium", avg_cpu_pct: 42.0, monthly_cost_usd: 100 }],
    llm_workloads: [
      {
        name: "fast-router",
        model: "claude-3-5-haiku",
        monthly_input_millions: 8.0,
        monthly_output_millions: 2.0,
        prompt_cache_enabled: true,
        task_complexity: "classification",
      },
    ],
  });

  assert.strictEqual(result.findings_count, 0);
  assert.strictEqual(result.estimated_monthly_savings_usd, 0);
  assert.strictEqual(result.estimated_annual_savings_usd, 0);
}

function testReportsAndEscaping() {
  const result = auditSnapshot(SAMPLE_SNAPSHOT);
  const md = renderMarkdownReport(result);
  assert.ok(md.includes("$510.75 USD/mo"), "Markdown missing monthly savings");
  assert.ok(md.includes("$6,129.00 USD/yr"), "Markdown missing annual savings");
  assert.ok(md.includes(GUMROAD_PRO_URL), "Markdown missing Gumroad Pro URL");
  assert.ok(md.includes("$7 One-Time"), "Markdown missing $7 Pro price");
  assert.ok(!md.includes("$19"), "Markdown still contains outdated $19 price");

  const html = renderWebviewHtml(
    { ...result, account_alias: "<script>alert(1)</script>" },
    "sample.json"
  );
  assert.ok(!html.includes("<script>alert(1)</script>"), "HTML did not escape account_alias");
  assert.ok(html.includes("&lt;script&gt;alert(1)&lt;/script&gt;"), "HTML missing escaped string");
  assert.ok(html.includes("Unlock Terraform HCL Auto-Fix"), "Webview missing Pro CTA");
  assert.ok(html.includes("Unlock Pro ($7)"), "Webview missing $7 top Pro CTA");
  assert.ok(!html.includes("$19"), "Webview still contains outdated $19 price");
}

testSampleSnapshot();
testPromptCachingRule();
testCleanSnapshot();
testReportsAndEscaping();
console.log("PASS: all 4 AWS FinOps Guard VS Code auditor unit tests passed ($510.75/mo verified).");
