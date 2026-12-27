# AWS & AI FinOps Guard (VS Code Extension)

**Zero-dependency, 100% local AWS Cloud & LLM/Bedrock FinOps waste auditor inside VS Code.**

Detect idle AWS resources and overpaying AI/LLM agents in seconds — with **no Python installation required**, **no external telemetry**, and **zero cloud credentials ever leaving your machine**.

---

## Features (Free Open-Core)

Run directly from the VS Code Command Palette (`Cmd+Shift+P` / `Ctrl+Shift+P`):

1. **`AWS FinOps Guard: Run Sample Cloud & LLM Waste Audit`**
   - Runs the built-in multi-service sample snapshot (`demo-prod-us-east-1`) and opens an interactive Webview report showing **`$510.75/mo` (`$6,129.00/yr`)** in actionable savings across 7 rules.
2. **`AWS FinOps Guard: Audit Current JSON Snapshot`**
   - Audits the active JSON snapshot file in your editor and flags every waste item by severity (`CRITICAL`, `HIGH`, `MEDIUM`, `LOW`) in a live Webview report + `AWS FinOps Guard` Output channel.

### 8 Built-In Deterministic FinOps Rules

| Rule ID | Severity | Category | What It Catches |
|---|:---:|---|---|
| `FINOPS-EBS-001` | **HIGH** | AWS Storage | Unattached (`available`) EBS volumes still billed monthly |
| `FINOPS-EBS-002` | **MEDIUM** | AWS Storage | Legacy `gp2` volumes (>= 50 GB) that cost 20% more than `gp3` |
| `FINOPS-NET-001` | **HIGH** | AWS Networking | Idle NAT Gateways (< 5 GB/mo) burning `$32.85/mo` base fee |
| `FINOPS-NET-002` | **HIGH** | AWS Networking | High-traffic NAT Gateways (>= 100 GB/mo) missing `$0` S3 VPC Gateway Endpoint |
| `FINOPS-NET-003` | **LOW** | AWS Networking | Unassociated Elastic IPs billed `$3.65/mo` |
| `FINOPS-RDS-001` | **HIGH** | AWS Databases | Underutilized RDS instances (< 15% CPU, >= `$80/mo`) |
| `FINOPS-LLM-001` | **CRITICAL** | AI / LLM FinOps | Premium models (`claude-3-5-sonnet`, `gpt-4o`, `gemini-2.5-pro`) used for simple classification/triage/routing/extraction |
| `FINOPS-LLM-002` | **MEDIUM** | AI / LLM FinOps | Prompt/Context caching disabled on workloads >= 10M input tokens/mo |

---

## Sample Snapshot JSON Format

Open any `.json` file matching this schema and run **`AWS FinOps Guard: Audit Current JSON Snapshot`**:

```json
{
  "account_alias": "prod-us-east-1",
  "region": "us-east-1",
  "ebs_volumes": [
    { "id": "vol-0a1b2c3d4e5f001", "type": "gp2", "size_gb": 500, "state": "in-use" },
    { "id": "vol-0a1b2c3d4e5f002", "type": "gp3", "size_gb": 250, "state": "available" }
  ],
  "nat_gateways": [
    { "id": "nat-0123456789abcdef0", "avg_gb_per_month": 1800, "has_s3_gateway_endpoint": false }
  ],
  "elastic_ips": [
    { "allocation_id": "eipalloc-00112233", "associated": false }
  ],
  "rds_instances": [
    { "id": "db-staging-01", "instance_class": "db.m5.xlarge", "avg_cpu_pct": 6.5, "monthly_cost_usd": 292.0, "env": "staging" }
  ],
  "llm_workloads": [
    {
      "name": "support-triage-agent",
      "model": "claude-3-5-sonnet",
      "monthly_input_millions": 45.0,
      "monthly_output_millions": 12.0,
      "prompt_cache_enabled": false,
      "task_complexity": "classification"
    }
  ]
}
```

---

## Real-Time AWS Cost Optimization & LLM Token FinOps Governance

Stop cloud bill shock before your infrastructure or AI agents hit production. **AWS & AI FinOps Guard** runs deterministic **AWS cost management**, **cloud billing waste detection**, and **LLM token cost optimization** checks directly inside VS Code — ideal for DevOps engineers, FinOps teams, and AWS/AI architects preparing Terraform or AWS CLI cleanups.

### Related Free Tools & Open-Source Ecosystem
- **Free 2027 48-Hack Multi-Cloud & AWS FinOps PDF Kit:** [Download Instant PDF ($0)](https://gabrielnino.com/free-kit/)
- **100 Free AWS & LLM FinOps Calculators (No Signup):** [gabrielnino.com/aws-cloud-tools](https://gabrielnino.com/aws-cloud-tools/)
- **48h Async AWS & LLM FinOps Audit ($99 Flat):** [gabrielnino.com/finops-audit](https://gabrielnino.com/finops-audit/) ([Direct Gumroad Checkout →](https://gabbler407.gumroad.com/l/aws-finops-audit-99))
- **CLI & Python Open-Core Engine + GitHub Action:** [github.com/gabhack/aws-finops-guard](https://github.com/gabhack/aws-finops-guard)
- **Preparing for AWS / Azure / GCP / CompTIA Certifications?** [CloudCert Lab — 4,220 Scenarios (Pro $3.99)](https://gabrielnino.com/cloudcert-lab/)
- **Workshops, MCP Sprints & Live Ecosystem:** [gabrielnino.com](https://gabrielnino.com/) · [Taller IA](https://gabrielnino.com/taller-ia/) · [MCP Sprints](https://gabrielnino.com/sprints/) · [Turing Agentes](https://turingagentes.com/)

---

## Unlock Pro — $7 One-Time (Reg. $49) · 48h Async Audit ($99)

Need automated remediation and CI/CD enforcement?

- **Pro License (`$7` One-Time · Reg. `$49`):** Instant Gumroad license key with 14-day offline grace cache
- **Terraform HCL Auto-Fix Patches** for every finding
- **Copy-paste AWS CLI Cleanup Commands**
- **SARIF 2.1.0 Export** for GitHub Code Scanning & PR FinOps gates
- **CLI + MCP Server** for Claude Desktop, Cursor & VS Code
- **Done-For-You 48h Async AWS & LLM FinOps Audit (`$99`):** Hand-reviewed cost reduction blueprint with copy-paste Terraform PRs ([Details](https://gabrielnino.com/finops-audit/) · [Book Now →](https://gabbler407.gumroad.com/l/aws-finops-audit-99))

[Unlock Terraform HCL Auto-Fix & CI/CD SARIF Pro License ($7 One-Time · Reg. $49)](https://gabbler407.gumroad.com/l/aws-finops-guard-pro?utm_source=vscode&utm_medium=readme)

---

## Packaging, Cursor / Windsurf & Open VSX

Works in **VS Code**, **Cursor**, and **Windsurf**:

```bash
npm test
npm run syntax-check
# Package .vsix locally:
npx @vscode/vsce package
# Publish to Open VSX (Cursor / Windsurf marketplace):
npx ovsx publish -p "$OVSX_PAT"
```

## License

MIT — Copyright (c) 2026 Gabriel N. (TuringTec)
