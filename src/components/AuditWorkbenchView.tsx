import React, { useState } from 'react';
import {
  FINDING_JSON_CONTENT,
  ORQUESTA_YAML_CONTENT,
  WAZUH_RULE_V1,
  WAZUH_RULE_V2,
} from '../data/initialWorkspace';
import type {
  GateStatus,
  LogEntry,
  OrquestaStep,
  StackStormPack,
  TeamType,
} from '../types/smartshield';

interface AuditWorkbenchViewProps {
  packs: StackStormPack[];
  steps: OrquestaStep[];
  gateStatus: GateStatus;
  killSwitchActive: boolean;
  ruleVersion: 1 | 2;
  terminalLogs: LogEntry[];
  sensorLogs: LogEntry[];
  auditLogs: LogEntry[];
  onTogglePack: (id: string) => void;
  onAddTool: (name: string, team: TeamType) => void;
  onRunOrder: (orderText: string) => void;
  onApproveGate: () => void;
  onRejectAndRedraft: () => void;
  onResetLoop: () => void;
}

type EditorTab = 'diff' | 'yaml' | 'finding';
type TermTab = 'terminal' | 'sensors' | 'audit';

export function AuditWorkbenchView({
  packs,
  steps,
  gateStatus,
  killSwitchActive,
  ruleVersion,
  terminalLogs,
  sensorLogs,
  auditLogs,
  onTogglePack,
  onAddTool,
  onRunOrder,
  onApproveGate,
  onRejectAndRedraft,
  onResetLoop,
}: AuditWorkbenchViewProps) {
  const [editorTab, setEditorTab] = useState<EditorTab>('diff');
  const [termTab, setTermTab] = useState<TermTab>('terminal');
  const [showAddForm, setShowAddForm] = useState(false);
  const [newToolName, setNewToolName] = useState('');
  const [newToolTeam, setNewToolTeam] = useState<TeamType>('RED');
  const [orderInput, setOrderInput] = useState(
    'Run sqlmap-pack + nmap-pack on /api/v1/orders and verify with wazuh-sensor',
  );

  const selectorPacks = packs.filter((p) => p.inAuditSelector);
  const activeCount = selectorPacks.filter((p) => p.active).length;

  const ruleLines = ruleVersion === 1 ? WAZUH_RULE_V1 : WAZUH_RULE_V2;

  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newToolName.trim();
    if (!trimmed) return;
    onAddTool(trimmed, newToolTeam);
    setNewToolName('');
    setShowAddForm(false);
  };

  const handleOrderSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = orderInput.trim();
    if (!trimmed) return;
    setTermTab('terminal');
    onRunOrder(trimmed);
  };

  const renderLogTone = (tone: LogEntry['tone']) => {
    switch (tone) {
      case 'outline':
        return 'text-outline';
      case 'primary':
        return 'text-primary';
      case 'secondary':
        return 'text-secondary';
      case 'tertiary':
        return 'text-tertiary';
      case 'warning':
        return 'text-warning';
      case 'error':
        return 'text-error';
      default:
        return 'text-on-surface';
    }
  };

  const activeLogs =
    termTab === 'terminal'
      ? terminalLogs
      : termTab === 'sensors'
        ? sensorLogs
        : auditLogs;

  return (
    <div className="flex-1 flex flex-col lg:flex-row min-h-0">
      {/* Left Explorer Sidebar: 7-Step Closed Loop & Files */}
      <aside className="w-full lg:w-64 bg-surface-container-low border-b lg:border-b-0 lg:border-r border-outline-variant flex flex-col shrink-0 overflow-y-auto">
        <div className="px-gutter-md py-gutter-sm border-b border-outline-variant flex items-center justify-between">
          <span className="font-label text-label-sm text-on-surface-variant uppercase tracking-wider">
            Explorer: Closed Loop
          </span>
          <span className="material-symbols-outlined text-body-md text-outline" aria-hidden="true">
            more_horiz
          </span>
        </div>

        <div className="p-gutter-sm flex flex-col gap-gutter-md">
          {/* Authorized Scope */}
          <div className="p-gutter-sm rounded bg-surface-container border border-outline-variant flex flex-col gap-gutter-xs">
            <div className="flex items-center justify-between">
              <span className="font-label text-label-sm text-secondary uppercase">
                Scope Verified
              </span>
              <span
                role="status"
                aria-label="Scope allowlisted"
                className="inline-block w-2 h-2 rounded-full bg-secondary"
              />
            </div>
            <span className="font-mono text-mono-sm text-on-surface tabular-nums">
              staging.el-bahdja-erp.dz
            </span>
            <span className="font-body text-body-sm text-outline">
              Auth #DZ-2026-089 · Active-Limited
            </span>
          </div>

          {/* Active Tools Selector & Quick Add */}
          <div className="flex flex-col gap-gutter-xs">
            <div className="flex items-center justify-between px-gutter-xs">
              <span className="font-label text-label-sm text-outline uppercase tracking-wider">
                Active Tools (<span className="tabular-nums">{activeCount}</span>)
              </span>
              <button
                type="button"
                onClick={() => setShowAddForm((prev) => !prev)}
                className="inline-flex items-center gap-gutter-xs px-gutter-xs py-gutter-xs rounded-sm text-primary hover:bg-surface-container font-label text-label-sm transition-colors duration-state-change cursor-pointer"
              >
                <span className="material-symbols-outlined text-body-sm" aria-hidden="true">
                  add
                </span>
                <span>Add Tool</span>
              </button>
            </div>

            {showAddForm && (
              <form
                onSubmit={handleAddSubmit}
                className="p-gutter-sm rounded bg-surface-container border border-primary-container flex flex-col gap-gutter-xs"
              >
                <input
                  type="text"
                  required
                  autoFocus
                  value={newToolName}
                  onChange={(e) => setNewToolName(e.target.value)}
                  placeholder="Tool name or CLI (e.g. nikto)"
                  aria-label="New tool name or CLI"
                  className="w-full px-gutter-sm py-gutter-xs rounded-sm bg-surface-container-lowest border border-outline-variant font-mono text-mono-sm text-on-surface placeholder:text-outline focus:border-primary focus:outline-none"
                />
                <div className="flex items-center gap-gutter-xs">
                  <select
                    value={newToolTeam}
                    onChange={(e) => setNewToolTeam(e.target.value as TeamType)}
                    aria-label="Tool team"
                    className="flex-1 px-gutter-xs py-gutter-xs rounded-sm bg-surface-container-lowest border border-outline-variant font-mono text-mono-sm text-on-surface focus:border-primary focus:outline-none"
                  >
                    <option value="RED">RED</option>
                    <option value="BLUE">BLUE</option>
                  </select>
                  <button
                    type="submit"
                    className="px-gutter-sm py-gutter-xs rounded-sm bg-primary-container text-on-primary-container font-label text-label-sm hover:bg-primary hover:text-on-primary transition-colors duration-state-change cursor-pointer"
                  >
                    Add
                  </button>
                </div>
              </form>
            )}

            <ul className="flex flex-col gap-gutter-xs font-mono text-mono-sm">
              {selectorPacks.map((pack) => (
                <li
                  key={pack.id}
                  className={`flex items-center justify-between px-gutter-sm py-gutter-xs rounded-sm border transition-colors ${
                    pack.active
                      ? 'bg-surface-container border-outline-variant'
                      : 'hover:bg-surface-container border-transparent'
                  }`}
                >
                  <label
                    className={`flex items-center gap-gutter-sm cursor-pointer min-w-0 ${
                      pack.active ? 'text-on-surface' : 'text-on-surface-variant'
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={pack.active}
                      onChange={() => onTogglePack(pack.id)}
                      className="rounded-sm bg-surface-container-lowest border-outline-variant text-primary-container focus:ring-0 cursor-pointer"
                    />
                    <span className="truncate">{pack.name}</span>
                  </label>
                  <span className={pack.team === 'RED' ? 'text-error' : 'text-secondary'}>
                    {pack.team}
                  </span>
                </li>
              ))}
            </ul>
          </div>

          {/* 7-Step StackStorm Orquesta Tree */}
          <div className="flex flex-col gap-gutter-xs">
            <span className="px-gutter-xs font-label text-label-sm text-outline uppercase tracking-wider">
              7-Step Orquesta Run
            </span>
            <ul className="flex flex-col gap-gutter-xs font-mono text-mono-sm">
              {steps.map((step) => {
                let icon = 'radio_button_unchecked';
                let rowClass = 'text-outline';
                if (step.status === 'completed') {
                  icon = 'check_circle';
                  rowClass = 'text-secondary';
                } else if (step.status === 'paused') {
                  icon = 'pause_circle';
                  rowClass = 'bg-warning-container text-on-warning-container font-semibold';
                } else if (step.status === 'running') {
                  icon = 'sync';
                  rowClass = 'bg-primary-container/25 text-primary font-semibold';
                } else if (step.status === 'halted') {
                  icon = 'cancel';
                  rowClass = 'bg-error-container text-on-error-container font-semibold';
                }

                return (
                  <li
                    key={step.number}
                    className={`flex items-center gap-gutter-sm px-gutter-sm py-gutter-xs rounded-sm ${rowClass}`}
                  >
                    <span
                      className={`material-symbols-outlined text-body-md ${
                        step.status === 'running' ? 'animate-spin' : ''
                      }`}
                      aria-hidden="true"
                    >
                      {icon}
                    </span>
                    <span className="tabular-nums truncate">
                      {step.number}. {step.name}
                    </span>
                  </li>
                );
              })}
            </ul>
          </div>

          {/* Open Workspace Files */}
          <div className="flex flex-col gap-gutter-xs pt-gutter-sm border-t border-outline-variant">
            <span className="px-gutter-xs font-label text-label-sm text-outline uppercase tracking-wider">
              Open Artifacts
            </span>
            <button
              type="button"
              onClick={() => setEditorTab('diff')}
              className={`flex items-center gap-gutter-sm px-gutter-sm py-gutter-xs rounded-sm font-mono text-mono-sm text-left transition-colors cursor-pointer ${
                editorTab === 'diff'
                  ? 'bg-surface-container text-on-surface'
                  : 'text-on-surface-variant hover:bg-surface-container'
              }`}
            >
              <span className="material-symbols-outlined text-body-md text-warning" aria-hidden="true">
                difference
              </span>
              <span>wazuh_100420.diff</span>
            </button>
            <button
              type="button"
              onClick={() => setEditorTab('yaml')}
              className={`flex items-center gap-gutter-sm px-gutter-sm py-gutter-xs rounded-sm font-mono text-mono-sm text-left transition-colors cursor-pointer ${
                editorTab === 'yaml'
                  ? 'bg-surface-container text-on-surface'
                  : 'text-on-surface-variant hover:bg-surface-container'
              }`}
            >
              <span className="material-symbols-outlined text-body-md text-primary" aria-hidden="true">
                schema
              </span>
              <span>sqli_loop.orquesta.yaml</span>
            </button>
            <button
              type="button"
              onClick={() => setEditorTab('finding')}
              className={`flex items-center gap-gutter-sm px-gutter-sm py-gutter-xs rounded-sm font-mono text-mono-sm text-left transition-colors cursor-pointer ${
                editorTab === 'finding'
                  ? 'bg-surface-container text-on-surface'
                  : 'text-on-surface-variant hover:bg-surface-container'
              }`}
            >
              <span className="material-symbols-outlined text-body-md text-error" aria-hidden="true">
                bug_report
              </span>
              <span>FND-2026-014.json</span>
            </button>
          </div>
        </div>
      </aside>

      {/* Center Editor + Integrated Terminal */}
      <main className="flex-1 flex flex-col min-w-0 bg-surface">
        {/* Editor Tabs */}
        <div className="flex flex-col flex-1 min-h-0">
          <div
            role="tablist"
            aria-label="Open files"
            className="flex items-center bg-surface-container-lowest border-b border-outline-variant overflow-x-auto shrink-0"
          >
            <button
              role="tab"
              type="button"
              aria-selected={editorTab === 'diff'}
              onClick={() => setEditorTab('diff')}
              className={`inline-flex items-center gap-gutter-sm px-gutter-lg py-gutter-sm border-r border-outline-variant font-mono text-mono-sm shrink-0 cursor-pointer ${
                editorTab === 'diff'
                  ? 'bg-surface text-on-surface border-t-2 border-t-primary-container'
                  : 'bg-surface-container-low text-on-surface-variant hover:text-on-surface'
              }`}
            >
              <span className="material-symbols-outlined text-body-md text-warning" aria-hidden="true">
                difference
              </span>
              <span>wazuh_100420.diff</span>
            </button>
            <button
              role="tab"
              type="button"
              aria-selected={editorTab === 'yaml'}
              onClick={() => setEditorTab('yaml')}
              className={`inline-flex items-center gap-gutter-sm px-gutter-lg py-gutter-sm border-r border-outline-variant font-mono text-mono-sm shrink-0 cursor-pointer ${
                editorTab === 'yaml'
                  ? 'bg-surface text-on-surface border-t-2 border-t-primary-container'
                  : 'bg-surface-container-low text-on-surface-variant hover:text-on-surface'
              }`}
            >
              <span className="material-symbols-outlined text-body-md text-primary" aria-hidden="true">
                schema
              </span>
              <span>sqli_loop.orquesta.yaml</span>
            </button>
            <button
              role="tab"
              type="button"
              aria-selected={editorTab === 'finding'}
              onClick={() => setEditorTab('finding')}
              className={`inline-flex items-center gap-gutter-sm px-gutter-lg py-gutter-sm border-r border-outline-variant font-mono text-mono-sm shrink-0 cursor-pointer ${
                editorTab === 'finding'
                  ? 'bg-surface text-on-surface border-t-2 border-t-primary-container'
                  : 'bg-surface-container-low text-on-surface-variant hover:text-on-surface'
              }`}
            >
              <span className="material-symbols-outlined text-body-md text-error" aria-hidden="true">
                bug_report
              </span>
              <span>FND-2026-014.json</span>
            </button>
          </div>

          {/* Editor Panel 1: Wazuh Rule Diff & Human Gate */}
          {editorTab === 'diff' && (
            <div role="tabpanel" className="flex-1 p-gutter-lg flex flex-col gap-gutter-lg overflow-y-auto">
              {/* Operator Orders Command Bar */}
              <form
                onSubmit={handleOrderSubmit}
                className="bg-surface-container-low border border-outline-variant rounded-md p-gutter-md flex flex-col gap-gutter-sm"
              >
                <div className="flex flex-wrap items-center justify-between gap-gutter-sm">
                  <span className="font-label text-label-sm text-primary uppercase tracking-wider">
                    Give Order to Active Tools
                  </span>
                  <div className="flex flex-wrap items-center gap-gutter-xs">
                    <button
                      type="button"
                      onClick={() =>
                        setOrderInput(
                          'Run sqlmap-pack + nmap-pack on /api/v1/orders and verify with wazuh-sensor',
                        )
                      }
                      className="px-gutter-sm py-gutter-xs rounded-sm bg-surface-container border border-outline-variant font-mono text-mono-sm text-on-surface-variant hover:text-on-surface hover:border-primary transition-colors duration-state-change cursor-pointer"
                    >
                      SQLi Full Loop
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setOrderInput('Replay attack payload against Wazuh rule #100420')
                      }
                      className="px-gutter-sm py-gutter-xs rounded-sm bg-surface-container border border-outline-variant font-mono text-mono-sm text-on-surface-variant hover:text-on-surface hover:border-primary transition-colors duration-state-change cursor-pointer"
                    >
                      Replay Only
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setOrderInput('Run nmap-pack port discovery on staging.el-bahdja-erp.dz')
                      }
                      className="px-gutter-sm py-gutter-xs rounded-sm bg-surface-container border border-outline-variant font-mono text-mono-sm text-on-surface-variant hover:text-on-surface hover:border-primary transition-colors duration-state-change cursor-pointer"
                    >
                      Port Scan
                    </button>
                  </div>
                </div>
                <div className="flex flex-wrap sm:flex-nowrap items-center gap-gutter-sm">
                  <div className="flex-1 flex items-center gap-gutter-sm px-gutter-md py-gutter-sm rounded-sm bg-surface-container-lowest border border-outline-variant focus-within:border-primary">
                    <span className="font-mono text-mono-md text-secondary">&gt;</span>
                    <input
                      type="text"
                      value={orderInput}
                      onChange={(e) => setOrderInput(e.target.value)}
                      placeholder="Give an order to selected tools (e.g. scan /api/v1/orders with sqlmap)..."
                      aria-label="Give order to active tools"
                      className="w-full bg-transparent border-0 p-0 font-mono text-mono-md text-on-surface placeholder:text-outline focus:outline-none focus:ring-0"
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={killSwitchActive}
                    className="inline-flex items-center justify-center gap-gutter-xs px-gutter-lg py-gutter-sm rounded-sm bg-primary-container text-on-primary-container font-label text-label-lg hover:bg-primary hover:text-on-primary disabled:opacity-50 transition-colors duration-state-change shrink-0 cursor-pointer disabled:cursor-not-allowed"
                  >
                    <span className="material-symbols-outlined text-body-md" aria-hidden="true">
                      play_arrow
                    </span>
                    <span>Run Order</span>
                  </button>
                </div>
              </form>

              {/* Human Approval Gate Action Card */}
              <article
                className={`bg-surface-container rounded-md p-gutter-lg flex flex-col gap-gutter-md border ${
                  killSwitchActive
                    ? 'border-error'
                    : gateStatus === 'caught'
                      ? 'border-secondary'
                      : 'border-warning'
                }`}
              >
                <header className="flex flex-wrap items-center justify-between gap-gutter-md">
                  <div className="flex flex-col gap-gutter-xs">
                    <h1 className="font-headline text-headline-md text-on-surface">
                      {killSwitchActive
                        ? 'Workflow Halted: Emergency Kill Switch Active'
                        : gateStatus === 'caught'
                          ? 'Loop Verified: Wazuh Rule #100420 Caught Replay'
                          : gateStatus === 'replaying'
                            ? 'Replaying SQLi Payload & Listening on Wazuh...'
                            : `Human Gate: Approve Wazuh Rule #100420${
                                ruleVersion === 2 ? ' (Strict v2)' : ''
                              }`}
                    </h1>
                    <p
                      className={`font-body text-body-sm ${
                        killSwitchActive
                          ? 'text-error'
                          : gateStatus === 'caught'
                            ? 'text-secondary'
                            : 'text-warning'
                      }`}
                    >
                      {killSwitchActive
                        ? 'All StackStorm Red & Blue actions suspended. Click Resume st2 in header to recover.'
                        : gateStatus === 'caught'
                          ? 'Step 7 verified · Alert #99412 matched rule #100420 · Proof EVD-99412 attached to FND-2026-014'
                          : gateStatus === 'replaying'
                            ? 'Deploying rule #100420 to Wazuh manager and replaying T1190 payload against /api/v1/orders...'
                            : 'StackStorm paused at inquiry step · Finding FND-2026-014 (T1190 SQLi on /api/v1/orders)'}
                    </p>
                  </div>

                  <div className="flex items-center gap-gutter-sm">
                    {gateStatus === 'caught' ? (
                      <button
                        type="button"
                        onClick={onResetLoop}
                        className="inline-flex items-center justify-center gap-gutter-sm px-gutter-md py-gutter-sm rounded-sm bg-surface-container-high border border-outline-variant text-on-surface font-label text-label-lg hover:bg-surface-container-highest transition-colors duration-state-change cursor-pointer"
                      >
                        <span className="material-symbols-outlined text-body-md" aria-hidden="true">
                          replay
                        </span>
                        <span>Re-run Loop</span>
                      </button>
                    ) : (
                      <>
                        <button
                          type="button"
                          disabled={killSwitchActive || gateStatus === 'replaying'}
                          onClick={onRejectAndRedraft}
                          className="inline-flex items-center justify-center gap-gutter-sm px-gutter-md py-gutter-sm rounded-sm bg-surface-container-high border border-outline-variant text-on-surface font-label text-label-lg hover:bg-surface-container-highest disabled:opacity-50 transition-colors duration-state-change cursor-pointer disabled:cursor-not-allowed"
                        >
                          <span>Reject &amp; Redraft</span>
                        </button>
                        <button
                          type="button"
                          disabled={killSwitchActive || gateStatus === 'replaying'}
                          onClick={onApproveGate}
                          className="inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-gutter-sm rounded-sm bg-primary-container text-on-primary-container font-label text-label-lg hover:bg-primary hover:text-on-primary disabled:opacity-50 transition-colors duration-state-change cursor-pointer disabled:cursor-not-allowed"
                        >
                          <span className="material-symbols-outlined text-body-md" aria-hidden="true">
                            {gateStatus === 'replaying' ? 'sync' : 'check'}
                          </span>
                          <span>
                            {gateStatus === 'replaying'
                              ? 'Replaying...'
                              : 'Approve & Replay Attack'}
                          </span>
                        </button>
                      </>
                    )}
                  </div>
                </header>

                {/* Inline Diff Code Block */}
                <div className="rounded bg-surface-container-lowest border border-outline-variant overflow-hidden">
                  <div className="px-gutter-md py-gutter-xs bg-surface-container-low border-b border-outline-variant flex items-center justify-between">
                    <span className="font-mono text-mono-sm text-on-surface-variant">
                      /var/ossec/etc/rules/smartshield_sqli.xml
                    </span>
                    <span className="font-mono text-mono-sm text-tertiary">
                      {ruleVersion === 2
                        ? 'Redrafted Strict Parameter Match (v2)'
                        : 'Drafted by Build-Time LLM (Ollama)'}
                    </span>
                  </div>
                  <pre className="p-gutter-md font-mono text-mono-md text-on-surface overflow-x-auto leading-relaxed">
                    <code>
                      {ruleLines.map((row) => (
                        <span
                          key={row.line}
                          className={
                            row.added
                              ? 'text-secondary bg-secondary-container/20 block px-gutter-xs'
                              : 'text-outline block'
                          }
                        >
                          {row.line} | {row.text}
                        </span>
                      ))}
                    </code>
                  </pre>
                </div>
              </article>
            </div>
          )}

          {/* Editor Panel 2: Orquesta YAML */}
          {editorTab === 'yaml' && (
            <div role="tabpanel" className="flex-1 p-gutter-lg overflow-y-auto">
              <div className="rounded bg-surface-container-lowest border border-outline-variant p-gutter-md font-mono text-mono-md text-on-surface overflow-x-auto">
                <pre>
                  <code>{ORQUESTA_YAML_CONTENT}</code>
                </pre>
              </div>
            </div>
          )}

          {/* Editor Panel 3: Finding JSON */}
          {editorTab === 'finding' && (
            <div role="tabpanel" className="flex-1 p-gutter-lg overflow-y-auto">
              <div className="rounded bg-surface-container-lowest border border-outline-variant p-gutter-md font-mono text-mono-md text-on-surface overflow-x-auto">
                <pre>
                  <code>{FINDING_JSON_CONTENT}</code>
                </pre>
              </div>
            </div>
          )}
        </div>

        {/* Bottom Integrated Terminal */}
        <section className="bg-surface-container-lowest border-t border-outline-variant flex flex-col shrink-0">
          <div className="flex items-center justify-between px-gutter-md bg-surface-container-low border-b border-outline-variant">
            <div role="tablist" aria-label="Terminal panels" className="flex items-center gap-gutter-xs">
              <button
                role="tab"
                type="button"
                aria-selected={termTab === 'terminal'}
                onClick={() => setTermTab('terminal')}
                className={`px-gutter-md py-gutter-sm border-b-2 font-label text-label-sm uppercase tracking-wider cursor-pointer ${
                  termTab === 'terminal'
                    ? 'border-primary-container text-on-surface'
                    : 'border-transparent text-on-surface-variant hover:text-on-surface'
                }`}
              >
                Terminal
              </button>
              <button
                role="tab"
                type="button"
                aria-selected={termTab === 'sensors'}
                onClick={() => setTermTab('sensors')}
                className={`px-gutter-md py-gutter-sm border-b-2 font-label text-label-sm uppercase tracking-wider cursor-pointer ${
                  termTab === 'sensors'
                    ? 'border-primary-container text-on-surface'
                    : 'border-transparent text-on-surface-variant hover:text-on-surface'
                }`}
              >
                Wazuh Sensors
              </button>
              <button
                role="tab"
                type="button"
                aria-selected={termTab === 'audit'}
                onClick={() => setTermTab('audit')}
                className={`px-gutter-md py-gutter-sm border-b-2 font-label text-label-sm uppercase tracking-wider cursor-pointer ${
                  termTab === 'audit'
                    ? 'border-primary-container text-on-surface'
                    : 'border-transparent text-on-surface-variant hover:text-on-surface'
                }`}
              >
                Audit Trail
              </button>
            </div>
            <div className="flex items-center gap-gutter-xs">
              <span className="font-mono text-mono-sm text-outline">bash · st2</span>
            </div>
          </div>

          <div
            role="tabpanel"
            className="p-gutter-md font-mono text-mono-sm text-on-surface-variant leading-relaxed overflow-x-auto max-h-40 overflow-y-auto tabular-nums"
          >
            {activeLogs.map((entry) =>
              entry.promptPrefix ? (
                <div key={entry.id}>
                  <span className="text-secondary">{entry.promptPrefix.userHost}</span>:
                  <span className="text-primary">{entry.promptPrefix.path}</span>${' '}
                  {entry.promptPrefix.command}
                </div>
              ) : (
                <div key={entry.id} className={renderLogTone(entry.tone)}>
                  {entry.text}
                </div>
              ),
            )}
          </div>
        </section>
      </main>
    </div>
  );
}
