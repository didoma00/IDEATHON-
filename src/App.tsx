import React, { useEffect, useState } from 'react';
import {
  INITIAL_AUDIT_LOGS,
  INITIAL_COPILOT_MESSAGES,
  INITIAL_FINDINGS,
  INITIAL_ORQUESTA_STEPS,
  INITIAL_PACKS,
  INITIAL_SENSOR_LOGS,
  INITIAL_TERMINAL_LOGS,
  INITIAL_WIZARD_DRAFT,
} from './data/initialWorkspace';
import type {
  CopilotMessage,
  FindingRecord,
  GateStatus,
  GeneratedPackDraft,
  LogEntry,
  OrquestaStep,
  RiskTier,
  StackStormPack,
  TeamType,
  WorkbenchView,
} from './types/smartshield';
import {
  ActivityBar,
  CommandPaletteModal,
  CopilotDrawer,
  StatusBar,
  TopTitleBar,
} from './components/IdeShell';
import { AuditWorkbenchView } from './components/AuditWorkbenchView';
import { AddToolWizardView } from './components/AddToolWizardView';
import { ExecutiveResumeView } from './components/ExecutiveResumeView';
import { ToolsArsenalView } from './components/ToolsArsenalView';

function nowTimestamp() {
  const d = new Date();
  return d.toTimeString().slice(0, 8) + '.' + String(d.getMilliseconds()).padStart(3, '0');
}

export default function App() {
  const [activeView, setActiveView] = useState<WorkbenchView>('audit');
  const [commandPaletteOpen, setCommandPaletteOpen] = useState(false);
  const [killSwitchActive, setKillSwitchActive] = useState(false);

  const [packs, setPacks] = useState<StackStormPack[]>(INITIAL_PACKS);
  const [steps, setSteps] = useState<OrquestaStep[]>(INITIAL_ORQUESTA_STEPS);
  const [gateStatus, setGateStatus] = useState<GateStatus>('paused');
  const [ruleVersion, setRuleVersion] = useState<1 | 2>(1);

  const [terminalLogs, setTerminalLogs] = useState<LogEntry[]>(INITIAL_TERMINAL_LOGS);
  const [sensorLogs, setSensorLogs] = useState<LogEntry[]>(INITIAL_SENSOR_LOGS);
  const [auditLogs, setAuditLogs] = useState<LogEntry[]>(INITIAL_AUDIT_LOGS);
  const [findings, setFindings] = useState<FindingRecord[]>(INITIAL_FINDINGS);
  const [evidenceLogs, setEvidenceLogs] = useState<LogEntry[]>([
    {
      id: 'evd-1',
      tone: 'secondary',
      text: '[13:44:12.190] [CAUGHT] Wazuh Alert #99412 matched rule #100420 (level 12) on /api/v1/orders',
    },
    {
      id: 'evd-2',
      tone: 'default',
      text: '[13:44:12.405] [PROOF]  Evidence EVD-99412 attached to Finding FND-2026-014. Approved by operator=abdo.',
    },
  ]);

  const [wizardDraft, setWizardDraft] =
    useState<GeneratedPackDraft>(INITIAL_WIZARD_DRAFT);

  const [copilotByView, setCopilotByView] = useState<
    Record<WorkbenchView, CopilotMessage[]>
  >(INITIAL_COPILOT_MESSAGES);
  const [copilotSending, setCopilotSending] = useState(false);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setCommandPaletteOpen((prev) => !prev);
      } else if (e.key === 'Escape') {
        setCommandPaletteOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const appendAudit = (action: string, details: string) => {
    const ts = new Date().toTimeString().slice(0, 8);
    setAuditLogs((prev) => [
      ...prev,
      {
        id: `audit-${Date.now()}-${Math.random()}`,
        tone: 'default',
        text: `[AUDIT] ${ts} operator=abdo action=${action} ${details}`,
      },
    ]);
  };

  const handleTogglePack = (id: string) => {
    setPacks((prev) =>
      prev.map((p) => (p.id === id ? { ...p, active: !p.active } : p)),
    );
  };

  const handleAddTool = (name: string, team: TeamType) => {
    const slug = name
      .toLowerCase()
      .replace(/[^a-z0-9-]+/g, '-')
      .replace(/^-|-$/g, '');
    const id = slug || `tool-${Date.now()}`;
    setPacks((prev) => {
      if (prev.some((p) => p.id === id)) {
        return prev.map((p) =>
          p.id === id ? { ...p, active: true, inAuditSelector: true } : p,
        );
      }
      return [
        ...prev,
        {
          id,
          name,
          version: '1.0.0',
          team,
          riskTier: team === 'RED' ? 'active-limited' : 'read-only',
          guardrail: 'Added by operator · Staging allowlist enforced',
          active: true,
          inAuditSelector: true,
          cliCommand: name,
        },
      ];
    });
    appendAudit('add_tool', `pack=${name} team=${team}`);
  };

  const handleRunOrder = (orderText: string) => {
    if (killSwitchActive) return;
    const activeNames = packs.filter((p) => p.active).map((p) => p.name);
    const ts = nowTimestamp();

    setTerminalLogs((prev) => [
      ...prev,
      {
        id: `term-${Date.now()}-cmd`,
        tone: 'primary',
        text: `[${ts}] [ORDER] Dispatching to [${activeNames.join(', ') || 'none'}]: ${orderText}`,
      },
      {
        id: `term-${Date.now()}-ack`,
        tone: 'secondary',
        text: `[${ts}] [ST2]   Queued Orquesta execution on staging.el-bahdja-erp.dz (scope verified).`,
      },
    ]);
    appendAudit('execute_order', `tools=${activeNames.join(',')} order="${orderText}"`);
  };

  const handleApproveGate = () => {
    if (killSwitchActive || gateStatus === 'replaying') return;
    setGateStatus('replaying');

    const ts1 = nowTimestamp();
    setSteps((prev) =>
      prev.map((s) =>
        s.number <= 5
          ? { ...s, status: 'completed' }
          : s.number === 6
            ? { ...s, status: 'running' }
            : s,
      ),
    );
    setTerminalLogs((prev) => [
      ...prev,
      {
        id: `term-${Date.now()}-app`,
        tone: 'primary',
        text: `[${ts1}] [GATE]  operator=abdo approved Wazuh rule #100420 deployment`,
      },
      {
        id: `term-${Date.now()}-rep`,
        tone: 'warning',
        text: `[${ts1}] [RED]   step=6 replay_sqli_attack: replaying UNION payload against /api/v1/orders...`,
      },
    ]);
    appendAudit('approve_human_gate', 'rule_id=100420 finding=FND-2026-014');

    setTimeout(() => {
      const ts2 = nowTimestamp();
      setSteps((prev) => prev.map((s) => ({ ...s, status: 'completed' })));
      setGateStatus('caught');
      setTerminalLogs((prev) => [
        ...prev,
        {
          id: `term-${Date.now()}-caught`,
          tone: 'secondary',
          text: `[${ts2}] [CAUGHT] step=7 verify_wazuh_catch: Alert #99412 matched rule #100420 (MTTD 1.8s) · Proof EVD-99412`,
        },
      ]);
      setSensorLogs((prev) => [
        ...prev,
        {
          id: `sensor-${Date.now()}`,
          tone: 'secondary',
          text: `[${ts2}] [MATCH] wazuh.alert_stream rule=#100420 level=12 src=sqlmap-replay -> trigger smartshield.wazuh_match FIRED`,
        },
      ]);
      setEvidenceLogs([
        {
          id: `evd-${Date.now()}-1`,
          tone: 'secondary',
          text: `[${ts2}] [CAUGHT] Wazuh Alert #99412 matched rule #100420 (level 12) on /api/v1/orders`,
        },
        {
          id: `evd-${Date.now()}-2`,
          tone: 'default',
          text: `[${ts2}] [PROOF]  Evidence EVD-99412 attached to Finding FND-2026-014. Approved by operator=abdo.`,
        },
      ]);
      setFindings((prev) =>
        prev.map((f) =>
          f.id === 'FND-2026-014'
            ? {
                ...f,
                proofStatus: 'CAUGHT (Alert #99412)',
                proofTone: 'secondary',
              }
            : f,
        ),
      );
    }, 900);
  };

  const handleRejectAndRedraft = () => {
    if (killSwitchActive) return;
    const ts = nowTimestamp();
    const nextVersion = ruleVersion === 1 ? 2 : 1;
    setRuleVersion(nextVersion);
    setGateStatus('redrafting');
    setTerminalLogs((prev) => [
      ...prev,
      {
        id: `term-${Date.now()}-rej`,
        tone: 'warning',
        text: `[${ts}] [GATE]  operator=abdo rejected rule #100420 draft · requesting Copilot strict parameter redraft`,
      },
      {
        id: `term-${Date.now()}-redraft`,
        tone: 'tertiary',
        text: `[${ts}] [AI]    step=4 llm_draft_wazuh: regenerated rule #100420 (v${nextVersion}) anchored to order_id parameter`,
      },
    ]);
    appendAudit('reject_and_redraft', `rule_id=100420 revision=v${nextVersion}`);
  };

  const handleResetLoop = () => {
    const ts = nowTimestamp();
    setGateStatus('paused');
    setSteps(INITIAL_ORQUESTA_STEPS);
    setTerminalLogs((prev) => [
      ...prev,
      {
        id: `term-${Date.now()}-rst`,
        tone: 'outline',
        text: `[${ts}] [INFO]  Orquesta closed-loop reset to Step 5 human_gate_diff awaiting approval`,
      },
    ]);
    appendAudit('reset_loop', 'workflow=sqli_closed_loop');
  };

  const handleTriggerKillSwitch = () => {
    const ts = nowTimestamp();
    setKillSwitchActive(true);
    setGateStatus('halted');
    setSteps((prev) =>
      prev.map((s) =>
        s.status === 'paused' || s.status === 'running'
          ? { ...s, status: 'halted' }
          : s,
      ),
    );
    setTerminalLogs((prev) => [
      ...prev,
      {
        id: `term-${Date.now()}-kill`,
        tone: 'error',
        text: `[${ts}] [KILL-SWITCH] Emergency halt invoked by operator=abdo. All active probes & st2 runners aborted.`,
      },
    ]);
    appendAudit('kill_switch_engaged', 'all_runners=halted');
  };

  const handleResetKillSwitch = () => {
    const ts = nowTimestamp();
    setKillSwitchActive(false);
    setGateStatus('paused');
    setSteps(INITIAL_ORQUESTA_STEPS);
    setTerminalLogs((prev) => [
      ...prev,
      {
        id: `term-${Date.now()}-resume`,
        tone: 'secondary',
        text: `[${ts}] [ST2]   Session resumed by operator=abdo. Scope staging.el-bahdja-erp.dz re-verified.`,
      },
    ]);
    appendAudit('kill_switch_cleared', 'st2=connected');
  };

  const handleRegenerateWizardPack = ({
    toolCli,
    sampleFile,
    riskTier,
    team,
  }: {
    toolCli: string;
    sampleFile: string;
    riskTier: RiskTier;
    team: TeamType;
  }) => {
    const baseName = toolCli.trim().split(/\s+/)[0].toLowerCase().replace(/[^a-z0-9-]/g, '') || 'custom';
    const packName = baseName.endsWith('-pack') || baseName.endsWith('-scanner')
      ? baseName
      : `${baseName}-pack`;
    const classPrefix = baseName.charAt(0).toUpperCase() + baseName.slice(1).replace(/[^a-zA-Z0-9]/g, '');
    const cleanSample = sampleFile.split(' ')[0];

    setWizardDraft({
      packName,
      toolCli,
      sampleFile,
      riskTier,
      team,
      generationTime: '11.2s',
      approved: false,
      adapterPy: `from st2common.runners.base_action import Action
import json

class ${classPrefix}NormalizerAction(Action):
    def run(self, raw_output_path, asset_id):
        findings = []
        with open(raw_output_path, "r", encoding="utf-8") as f:
            for line in f:
                if not line.strip():
                    continue
                item = json.loads(line)
                findings.append({
                    "asset": asset_id,
                    "source_tool": "${baseName}",
                    "severity": item.get("severity", "medium"),
                    "mitre_technique": item.get("mitre_id", "T1190"),
                    "status": "confirmed"
                })
        return (True, {"findings": findings})`,
      actionYaml: `name: "${baseName}_scan"
pack: "${packName}"
runner_type: "python-script"
description: "Run ${baseName} (${riskTier}) on authorized staging scope and normalize findings"
enabled: true
entry_point: "adapter.py"
parameters:
  raw_output_path:
    type: "string"
    required: true
  asset_id:
    type: "string"
    required: true`,
      testSamplePy: `from adapter import ${classPrefix}NormalizerAction

def test_parse_${baseName}_output(tmp_path):
    sample = tmp_path / "${cleanSample}"
    sample.write_text('{"severity":"high","mitre_id":"T1190"}\\n')
    action = ${classPrefix}NormalizerAction(config={})
    ok, result = action.run(str(sample), "staging.el-bahdja-erp.dz")
    assert ok is True
    assert len(result["findings"]) == 1`,
      sampleJsonl: `{"tool":"${baseName}","severity":"high","mitre_id":"T1190","target":"staging.el-bahdja-erp.dz"}`,
      sandboxSummary: '4/4 assertions passed in 0.36s',
      sandboxLogs: [
        {
          id: `sbx-${Date.now()}-0`,
          tone: 'default',
          text: '',
          promptPrefix: {
            userHost: 'sandbox@smartshield',
            path: `~/packs/${packName}`,
            command: 'pytest test_sample_output.py -v',
          },
        },
        {
          id: `sbx-${Date.now()}-1`,
          tone: 'secondary',
          text: `test_sample_output.py::test_parse_${baseName}_output PASSED [100%]`,
        },
        {
          id: `sbx-${Date.now()}-2`,
          tone: 'default',
          text: '[SANDBOX] Untrusted input check: zero shell=True or eval() calls detected in adapter.py.',
        },
      ],
    });
    appendAudit('generate_pack', `pack=${packName} tier=${riskTier}`);
  };

  const handleApproveWizardPack = () => {
    setWizardDraft((prev) => ({ ...prev, approved: true }));
    setPacks((prev) => {
      if (prev.some((p) => p.id === wizardDraft.packName)) {
        return prev.map((p) =>
          p.id === wizardDraft.packName
            ? { ...p, active: true, inAuditSelector: true }
            : p,
        );
      }
      return [
        ...prev,
        {
          id: wizardDraft.packName,
          name: wizardDraft.packName,
          version: '0.1.0',
          team: wizardDraft.team,
          riskTier: wizardDraft.riskTier,
          guardrail: `Generated & sandboxed · ${wizardDraft.riskTier}`,
          active: true,
          inAuditSelector: true,
          cliCommand: wizardDraft.toolCli,
        },
      ];
    });
    appendAudit('approve_pack', `pack=${wizardDraft.packName}`);
  };

  const handleSendCopilot = async (prompt: string) => {
    const viewAtSend = activeView;
    const userMsg: CopilotMessage = {
      id: `user-${Date.now()}`,
      role: 'user',
      authorLabel: `Operator · ${new Date().toTimeString().slice(0, 5)}`,
      body: prompt,
    };

    setCopilotByView((prev) => ({
      ...prev,
      [viewAtSend]: [...prev[viewAtSend], userMsg],
    }));
    setCopilotSending(true);

    try {
      const response = await fetch('/api/copilot', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt,
          view: viewAtSend,
          context: {
            gateStatus,
            killSwitchActive,
            activeTools: packs.filter((p) => p.active).map((p) => p.name),
            wizardPack: wizardDraft.packName,
            findingsCount: findings.length,
          },
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data?.error || `Request failed (${response.status})`);
      }

      const assistantMsg: CopilotMessage = {
        id: `assistant-${Date.now()}`,
        role: 'assistant',
        authorLabel: 'Copilot · Gemini',
        badgeText: 'Verified',
        badgeTone: 'secondary',
        body: data.reply,
      };

      setCopilotByView((prev) => ({
        ...prev,
        [viewAtSend]: [...prev[viewAtSend], assistantMsg],
      }));
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : 'Unable to reach SmartShield Copilot.';
      const errorMsg: CopilotMessage = {
        id: `error-${Date.now()}`,
        role: 'error',
        authorLabel: 'Copilot · Service Error',
        body: message,
      };
      setCopilotByView((prev) => ({
        ...prev,
        [viewAtSend]: [...prev[viewAtSend], errorMsg],
      }));
    } finally {
      setCopilotSending(false);
    }
  };

  const pendingGateCount =
    !killSwitchActive && (gateStatus === 'paused' || gateStatus === 'redrafting')
      ? 1
      : 0;

  return (
    <div className="min-h-screen lg:h-screen flex flex-col bg-surface lg:overflow-hidden">
      <TopTitleBar
        activeView={activeView}
        gateStatus={gateStatus}
        killSwitchActive={killSwitchActive}
        approvedPackCount={packs.length}
        wizardPassed={true}
        onOpenCommandPalette={() => setCommandPaletteOpen(true)}
        onTriggerKillSwitch={handleTriggerKillSwitch}
        onResetKillSwitch={handleResetKillSwitch}
      />

      <div className="flex-1 flex flex-col lg:flex-row min-h-0">
        <ActivityBar
          activeView={activeView}
          pendingGateCount={pendingGateCount}
          onSelectView={setActiveView}
        />

        {activeView === 'audit' && (
          <AuditWorkbenchView
            packs={packs}
            steps={steps}
            gateStatus={gateStatus}
            killSwitchActive={killSwitchActive}
            ruleVersion={ruleVersion}
            terminalLogs={terminalLogs}
            sensorLogs={sensorLogs}
            auditLogs={auditLogs}
            onTogglePack={handleTogglePack}
            onAddTool={handleAddTool}
            onRunOrder={handleRunOrder}
            onApproveGate={handleApproveGate}
            onRejectAndRedraft={handleRejectAndRedraft}
            onResetLoop={handleResetLoop}
          />
        )}

        {activeView === 'wizard' && (
          <AddToolWizardView
            draft={wizardDraft}
            onRegeneratePack={handleRegenerateWizardPack}
            onApprovePack={handleApproveWizardPack}
          />
        )}

        {activeView === 'resume' && (
          <ExecutiveResumeView
            findings={findings}
            gateStatus={gateStatus}
            evidenceLogs={evidenceLogs}
            onInspectFindingInWorkbench={(finding) => {
              setActiveView('audit');
              handleRunOrder(
                `Inspect ${finding.id} (${finding.mitreTechnique}) on ${finding.asset}`,
              );
            }}
          />
        )}

        {activeView === 'arsenal' && (
          <ToolsArsenalView
            packs={packs}
            onLaunchClosedLoop={() => {
              setActiveView('audit');
              handleRunOrder(
                'Run sqlmap-pack + nmap-pack on /api/v1/orders and verify with wazuh-sensor',
              );
            }}
            onTogglePackActive={handleTogglePack}
            onOpenWizard={() => setActiveView('wizard')}
          />
        )}

        <CopilotDrawer
          activeView={activeView}
          messages={copilotByView[activeView]}
          isSending={copilotSending}
          onSendMessage={handleSendCopilot}
        />
      </div>

      <StatusBar
        activeView={activeView}
        gateStatus={gateStatus}
        killSwitchActive={killSwitchActive}
        totalPacks={packs.length}
      />

      <CommandPaletteModal
        open={commandPaletteOpen}
        onClose={() => setCommandPaletteOpen(false)}
        onSelectView={setActiveView}
        onExecutePreset={handleRunOrder}
        onApproveGate={handleApproveGate}
        gatePaused={pendingGateCount > 0}
      />
    </div>
  );
}
