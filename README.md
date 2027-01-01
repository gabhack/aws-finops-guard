# aws-finops-guard — AWS Cloud & LLM/Bedrock FinOps CLI + MCP Server

[![CI](https://github.com/gabhack/aws-finops-guard/actions/workflows/ci.yml/badge.svg)](https://github.com/gabhack/aws-finops-guard/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-15803d?style=for-the-badge)](./LICENSE)
[![MCP stdio](https://img.shields.io/badge/MCP-stdio%20Server-1c69d4?style=for-the-badge)](https://modelcontextprotocol.io/)
[![Zero Dependencies](https://img.shields.io/badge/Python-3.10%2B%20Zero%20Deps-059669?style=for-the-badge)](#quick-start)
[![Turing Agentes](https://img.shields.io/badge/Live%20Demo-Turing%20Agentes-4f46e5?style=for-the-badge)](https://turingagentes.com/)

Zero-dependency **Open-Core CLI & Model Context Protocol (MCP) Server** that audits AWS infrastructure snapshots and AI Agent / LLM token spend in seconds — locally, read-only, with **zero cloud credentials sent to any third party**.

[![AWS & AI FinOps Guard VS Code / Cursor Extension Demo — $510.75/mo ($6,129/yr) Detected Savings](./docs/demo-webview.png)](https://gabbler407.gumroad.com/l/aws-finops-guard-pro?utm_source=github&utm_medium=readme_hero&utm_campaign=aws-finops-guard)

> **1-Command VS Code / Cursor / Windsurf Install (`v0.1.2`):**
> ```bash
> curl -fsSLO https://github.com/gabhack/aws-finops-guard/releases/latest/download/aws-finops-guard.vsix && code --install-extension aws-finops-guard.vsix
> ```

> **Try Our Free Browser-Only AWS & AI FinOps Tools (Zero Install · Zero Signup):**
> - **30-Second AWS & LLM Waste Self-Diagnostic + 48h Async Audit (`$99` Flat · Card & PayPal):** https://gabrielnino.com/finops-audit/#self-diagnostic ([Direct Checkout →](https://gabbler407.gumroad.com/l/aws-finops-audit-99))
- **Claude Code + MCP + Terraform FinOps Starter Kit (`$3.99` One-Time · `.mcp.json` + `CLAUDE.md` + 5 Terraform Modules · Card & PayPal):** https://gabbler407.gumroad.com/l/claude-mcp-finops-kit
> - **100 Free AWS & LLM FinOps Calculators (Kafka/MSK/Redpanda, ClickHouse/Snowflake, H100/B200 GPU, Render/ECS, NAT GW, EBS gp3):** https://gabrielnino.com/aws-cloud-tools/
> - **Free 2027 PDF Playbook (48 Multi-Cloud Exam Hacks + 7 AWS/LLM FinOps Cost Fixes):** https://gabrielnino.com/free-kit/
> - **FinOps Certified Practitioner (FOCP) + FOCUS 1.2 Study Guide & AWS Scenarios (2027):** https://gabrielnino.com/cloudcert-lab/exams/finops-certified-practitioner-focus-1-2-guide-2027/
> - **Interactive Tool Comparison & Savings Calculator:** https://gabhack.github.io/turingtec-agent-studio/compare/aws-finops-open-source-tools/
> - **Open-Core AWS AI SaaS Terraform Starter (FastAPI + Bedrock + ECS Fargate Graviton):** https://github.com/gabhack/aws-ai-saas-terraform-starter

---

## Tier Comparison: Free Open-Core vs Pro License ($7 One-Time · Reg. $49) vs 48h Async FinOps Audit ($99)

| Capability | Free Open-Core (`$0`) | Pro License (`$7` One-Time · Reg. `$49`) | 48h Async AWS & LLM FinOps Audit (`$99`) |
|---|:---:|:---:|:---:|
| Read-only AWS & LLM/Bedrock waste audit (7 core rules) | ✅ | ✅ | ✅ |
| Local `stdio` MCP Server for Claude Desktop, Cursor & VS Code | ✅ | ✅ | ✅ |
| Zero external dependencies (`Python 3.10+` stdlib only) | ✅ | ✅ | ✅ |
| `--remediate` / `generate_terraform_remediation` HCL patches | — | ✅ | ✅ |
| Copy-paste AWS CLI cleanup commands & Executive Markdown Report | — | ✅ | ✅ |
| `--sarif` (SARIF 2.1.0) for GitHub Code Scanning & CI/CD gates | — | ✅ | ✅ |
| 14-day offline license grace cache + CI/CD env var support | — | ✅ | ✅ |
| Senior Architect manual review of your real AWS/LLM bill + PR-ready savings roadmap in 48h | — | — | ✅ |
| **Get Access** | `git clone` below | [Unlock Pro ($7 · Card & PayPal)](https://gabbler407.gumroad.com/l/aws-finops-guard-pro?utm_source=github&utm_medium=readme&utm_campaign=aws-finops-guard) | [Book 48h Async Audit ($99)](https://gabrielnino.com/finops-audit/) · [Checkout →](https://gabbler407.gumroad.com/l/aws-finops-audit-99) |

---

## Sample Terminal Output (`$510.75/mo` · `$6,129/yr` Detected Waste)

```text
$ python3 -m aws_finops_guard.cli demo

+-------------------------------------------------------------------------------------+
| AWS & AI FinOps Guard Report — demo-prod-us-east-1 (us-east-1)                      |
| Findings Detected: 7   |   Monthly Waste: $510.75/mo   |   Annual Waste: $6,129/yr  |
+-------------------------------------------------------------------------------------+
| Rule           | Severity | Resource                                  | Waste/mo    |
+----------------+----------+-------------------------------------------+-------------+
| FINOPS-LLM-001 | CRITICAL | support-triage-agent (claude-3-5-sonnet)  |   $231.00   |
| FINOPS-RDS-001 | HIGH     | db-staging-01                             |   $160.60   |
| FINOPS-NET-002 | HIGH     | nat-0123456789abcdef0 (missing S3 VPC EP) |    $52.65   |
| FINOPS-NET-001 | HIGH     | nat-0123456789abcdef1 (idle NAT GW)       |    $32.85   |
| FINOPS-EBS-001 | HIGH     | vol-0a1b2c3d4e5f002 (unattached EBS)      |    $20.00   |
| FINOPS-EBS-002 | MEDIUM   | vol-0a1b2c3d4e5f001 (legacy gp2 -> gp3)   |    $10.00   |
| FINOPS-NET-003 | LOW      | eipalloc-00112233 (unassociated EIP)      |     $3.65   |
+----------------+----------+-------------------------------------------+-------------+
| TOTAL ESTIMATED SAVINGS: $510.75 USD/mo ($6,129.00 USD/yr)                          |
+-------------------------------------------------------------------------------------+
[TIP] Unlock Terraform HCL auto-remediation & CI/CD SARIF export for $7 One-Time (Reg. $49) -> https://gabbler407.gumroad.com/l/aws-finops-guard-pro | 48h Async Audit ($99) -> https://gabrielnino.com/finops-audit/
```

---

## What It Detects Instantly (Free Read-Only Tier)

- **Unattached EBS Volumes (`FINOPS-EBS-001`)** & **Legacy `gp2` → `gp3` Savings (`FINOPS-EBS-002`)**
- **Idle NAT Gateways (`FINOPS-NET-001`)** & **Missing `$0` S3/DynamoDB VPC Gateway Endpoints (`FINOPS-NET-002`)**
- **Unassociated Elastic IPs (`FINOPS-NET-003`)**
- **Underutilized / Oversized Non-Prod RDS Instances (`FINOPS-RDS-001`)**
- **LLM / Bedrock / OpenAI / Gemini Token Waste (`FINOPS-LLM-001` & `FINOPS-LLM-002`):** catches classification/triage agents overpaying on premium models instead of fast-tier routing + prompt caching.

---

## GitHub Actions CI/CD Integration (Shift-Left PR Cost Gate)

Drop `aws-finops-guard` directly into any GitHub Actions workflow to post an automated cost summary and optionally block PRs above your monthly waste threshold:

```yaml
- name: AWS & LLM FinOps Guard
  uses: gabhack/aws-finops-guard@v1.1.3
  with:
    snapshot-file: ./infra/aws-snapshot.json # omit to run built-in demo
    fail-on-waste-usd: "250"                 # optional CI cost gate
    license-key: ${{ secrets.AWS_FINOPS_GUARD_LICENSE_KEY }} # Pro: unlocks --remediate + SARIF
    sarif-output: finops.sarif
```

---

## VS Code, Cursor & Windsurf Extension (1-Command `.vsix` Install)

Audit AWS JSON snapshots & LLM token waste directly inside **VS Code**, **Cursor**, or **Windsurf** — zero cloud credentials leave your machine (source in [`vscode-extension/`](./vscode-extension/)):

```bash
curl -fsSLO https://github.com/gabhack/aws-finops-guard/releases/latest/download/aws-finops-guard.vsix
code --install-extension aws-finops-guard.vsix   # or: cursor --install-extension aws-finops-guard.vsix
```

Then press `Cmd+Shift+P` (`Ctrl+Shift+P`) and run **`AWS FinOps Guard: Run Sample Cloud & LLM Waste Audit`** or **`AWS FinOps Guard: Audit Current JSON Snapshot`**.

---

## Zero-Install Remote MCP Server (Streamable HTTP)

Connect directly to our public, read-only **Streamable HTTP** remote MCP endpoint — **no install, no signup, and zero AWS keys** (pure deterministic math; credential strings are rejected):

- **Official MCP Registry Listing:** [`com.turingagentes/aws-finops-guard` (v1.1.3 · Active)](https://registry.modelcontextprotocol.io/v0.1/servers?search=aws-finops-guard)
- **Endpoint:** `https://turingagentes.com/api/mcp/finops`
- **4 Read-Only FinOps & ROI Tools:**
  - `estimate_aws_nat_gateway_savings` — NAT Gateway data-processing savings via `$0` S3/DynamoDB VPC Gateway Endpoints + Terraform HCL snippet
  - `estimate_bedrock_prompt_caching_savings` — AWS Bedrock Prompt Caching (up to 90% off Claude, 75% off Nova Pro) & 50% Batch API savings
  - `audit_aws_waste_checklist` — 6-signal AWS spend checklist with prioritized monthly/annual savings ranges
  - `estimate_b2b_quote_recovery_roi` — B2B quote follow-up recovery revenue & payback days

```bash
# Claude Code (1 command, zero local install):
claude mcp add --transport http aws-finops-guard https://turingagentes.com/api/mcp/finops
```

```json
{
  "mcpServers": {
    "aws-finops-guard-remote": {
      "type": "streamable-http",
      "url": "https://turingagentes.com/api/mcp/finops"
    }
  }
}
```

---

## Glama MCP Server Listing & Inspector

[![gabhack/aws-finops-guard MCP server](https://glama.ai/mcp/servers/gabhack/aws-finops-guard/badges/score.svg)](https://glama.ai/mcp/servers/gabhack/aws-finops-guard)

Try `aws-finops-guard` on its [Glama MCP server listing](https://glama.ai/mcp/servers/gabhack/aws-finops-guard) before installing it locally — you can browse the server's tools, check its quality score, and test it online using [MCP Inspector](https://glama.ai/mcp/inspector).

---

## Quick Start

### Zero-Clone Instant Run (`uvx` — 1 Command, Zero Local Pollution)

```bash
# Run the demo audit immediately (no git clone, no virtualenv, no AWS keys):
uvx --from git+https://github.com/gabhack/aws-finops-guard aws-finops-guard demo

# Or register directly as a Claude Code / Cursor MCP server:
claude mcp add aws-finops-guard -- uvx --from git+https://github.com/gabhack/aws-finops-guard aws-finops-guard mcp
```

```bash
git clone https://github.com/gabhack/aws-finops-guard.git
cd aws-finops-guard
python3 -m aws_finops_guard.cli demo
```

### Activate Pro License Key

```bash
python3 -m aws_finops_guard.cli auth YOUR-GUMROAD-LICENSE-KEY
python3 -m aws_finops_guard.cli demo --remediate -o finops-report.md
```

---

## MCP Client Configuration (Copy-Paste)

### Claude Desktop (`claude_desktop_config.json`)

```json
{
  "mcpServers": {
    "aws-finops-guard": {
      "command": "python3",
      "args": ["-m", "aws_finops_guard.cli", "mcp"],
      "cwd": "/absolute/path/to/aws-finops-guard",
      "env": {
        "AWS_FINOPS_GUARD_LICENSE_KEY": ""
      }
    }
  }
}
```

### Cursor (`.cursor/mcp.json`)

```json
{
  "mcpServers": {
    "aws-finops-guard": {
      "command": "python3",
      "args": ["-m", "aws_finops_guard.cli", "mcp"],
      "cwd": "${workspaceFolder}/aws-finops-guard"
    }
  }
}
```

### VS Code (`.vscode/mcp.json`)

```json
{
  "servers": {
    "aws-finops-guard": {
      "type": "stdio",
      "command": "python3",
      "args": ["-m", "aws_finops_guard.cli", "mcp"],
      "cwd": "${workspaceFolder}/aws-finops-guard"
    }
  }
}
```

### AI Setup Assistant Prompt (Paste into Claude or Cursor)

Paste this prompt into Claude Code, Cursor, or your coding assistant to install and configure `aws-finops-guard` automatically:

```text
Clone https://github.com/gabhack/aws-finops-guard.git into a local folder, verify Python 3.10+ is available, run `python3 -m aws_finops_guard.cli demo` to confirm it outputs the $510.75/mo ($6,129/yr) sample audit, and add the `aws-finops-guard` stdio MCP server entry to my MCP config file with the absolute `cwd` path. Do not send any AWS credentials to external services.
```

---

## Multi-Registry Metadata

This repository ships with complete MCP registry manifests:
- [`server.json`](./server.json) — Official MCP Registry manifest ([`com.turingagentes/aws-finops-guard`](https://registry.modelcontextprotocol.io/v0.1/servers?search=aws-finops-guard) — live · also see sibling [`com.turingagentes/cloudcert-exam-prep`](https://registry.modelcontextprotocol.io/v0.1/servers?search=cloudcert) for 16 cloud/AI certs)
- [`glama.json`](./glama.json) — Glama MCP Directory manifest
- [`smithery.yaml`](./smithery.yaml) — Smithery MCP Registry manifest

---

## Built by Gabriel Niño · Ecosystem & Engineering Services

- **Main Hub (43 KDP Books, Blog & Open-Source Tools):** https://gabrielnino.com/
- **48h Async AWS & LLM FinOps Audit (`$99` Flat):** https://gabrielnino.com/finops-audit/ ([Checkout →](https://gabbler407.gumroad.com/l/aws-finops-audit-99))
- **Live AI & MCP Engineering Workshops:** https://gabrielnino.com/taller-ia/
- **Custom MCP & Cloud Architecture Sprints:** https://gabrielnino.com/sprints/
- **100 Free Browser-Only AWS & LLM FinOps Calculators:** https://gabrielnino.com/aws-cloud-tools/
- **Free 2027 48-Hack Multi-Cloud & AWS FinOps PDF Kit:** https://gabrielnino.com/free-kit/
- **FinOps Certified Practitioner (FOCP) + FOCUS 1.2 Study Guide (2027):** https://gabrielnino.com/cloudcert-lab/exams/finops-certified-practitioner-focus-1-2-guide-2027/
- **Multi-Cloud & AI Certification Simulator (CloudCert Lab · 4,220 Qs · Pro `$3.99`):** https://gabrielnino.com/cloudcert-lab/
- **NEW 2027 2-in-1 Paperback Omnibus (*Production AI Agent Engineering: Claude Code + FastMCP & Self-Hosted n8n*):** https://www.amazon.com/dp/B0HYNP5Y5P
- **Building Production MCP Servers & AI Agents Handbook (Paperback / Kindle / KU `$0`):** https://www.amazon.com/dp/B0HVHRX4YP
- **AWS AI SaaS Terraform Starter (MIT Open-Core):** https://github.com/gabhack/aws-ai-saas-terraform-starter
- **Apify Dual-Mode MCP Server Suite:** https://github.com/gabhack/apify-cloud-mcp-suite
- **Live 24/7 B2B AI Employees:** https://turingagentes.com/
