"use strict";

const path = require("path");
const vscode = require("vscode");
const {
  GUMROAD_PRO_URL,
  SAMPLE_SNAPSHOT,
  auditSnapshot,
  formatUsd,
  renderMarkdownReport,
  renderWebviewHtml,
} = require("./auditor");

let outputChannel;

function getOutputChannel() {
  if (!outputChannel) {
    outputChannel = vscode.window.createOutputChannel("AWS FinOps Guard");
  }
  return outputChannel;
}

function openReportPanel(result, sourceLabel) {
  const markdown = renderMarkdownReport(result);
  const channel = getOutputChannel();
  channel.clear();
  channel.appendLine(markdown);

  const panel = vscode.window.createWebviewPanel(
    "awsFinopsGuardReport",
    `FinOps Audit: $${formatUsd(result.estimated_monthly_savings_usd)}/mo (${result.account_alias})`,
    vscode.ViewColumn.Beside,
    { enableScripts: true }
  );

  panel.webview.html = renderWebviewHtml(result, sourceLabel);

  panel.webview.onDidReceiveMessage(async (msg) => {
    if (!msg || typeof msg !== "object") return;
    if (msg.type === "openPro") {
      await vscode.env.openExternal(vscode.Uri.parse(GUMROAD_PRO_URL));
    } else if (msg.type === "copyMarkdown") {
      await vscode.env.clipboard.writeText(markdown);
      vscode.window.showInformationMessage("AWS FinOps Guard Markdown report copied to clipboard.");
    }
  });
}

function activate(context) {
  const runDemoCmd = vscode.commands.registerCommand("awsFinopsGuard.runDemoAudit", () => {
    const result = auditSnapshot(SAMPLE_SNAPSHOT);
    openReportPanel(result, "Built-in Sample Snapshot (demo-prod-us-east-1)");
    vscode.window.showInformationMessage(
      `AWS FinOps Guard detected ${result.findings_count} findings ($${formatUsd(
        result.estimated_monthly_savings_usd
      )}/mo · $${formatUsd(result.estimated_annual_savings_usd)}/yr).`
    );
  });

  const auditActiveJsonCmd = vscode.commands.registerCommand("awsFinopsGuard.auditActiveJson", () => {
    const editor = vscode.window.activeTextEditor;
    if (!editor) {
      vscode.window.showWarningMessage(
        "Open a JSON FinOps snapshot file first, or run 'AWS FinOps Guard: Run Sample Cloud & LLM Waste Audit'."
      );
      return;
    }

    const rawText = editor.document.getText();
    let parsed;
    try {
      parsed = JSON.parse(rawText);
    } catch (err) {
      vscode.window.showErrorMessage(`Invalid JSON in active editor: ${err.message}`);
      return;
    }

    const result = auditSnapshot(parsed);
    const label = path.basename(editor.document.fileName || "active-editor.json");
    openReportPanel(result, label);
    vscode.window.showInformationMessage(
      `FinOps Audit (${label}): ${result.findings_count} findings — $${formatUsd(
        result.estimated_monthly_savings_usd
      )}/mo savings detected.`
    );
  });

  context.subscriptions.push(runDemoCmd, auditActiveJsonCmd);
}

function deactivate() {
  if (outputChannel) {
    outputChannel.dispose();
    outputChannel = undefined;
  }
}

module.exports = {
  activate,
  deactivate,
};
