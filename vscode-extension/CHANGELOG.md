# Changelog

All notable changes to the **AWS & AI FinOps Guard** VS Code extension will be documented in this file.

## [0.1.0] - 2026-11-26

### Added
- Zero-dependency JavaScript AWS & LLM/Bedrock FinOps audit engine (`FINOPS-EBS-001/002`, `FINOPS-NET-001/002/003`, `FINOPS-RDS-001`, `FINOPS-LLM-001/002`).
- Command `awsFinopsGuard.runDemoAudit` ("AWS FinOps Guard: Run Sample Cloud & LLM Waste Audit") showing `$510.75/mo` (`$6,129.00/yr`) sample savings.
- Command `awsFinopsGuard.auditActiveJson` ("AWS FinOps Guard: Audit Current JSON Snapshot") to audit any open JSON snapshot file in VS Code.
- Interactive Webview report with severity badges, KPI cards, 1-click Markdown copy, and 1-click Pro License upgrade CTA (`$49`).
- Node.js unit test suite (`test/test_auditor.js`).
