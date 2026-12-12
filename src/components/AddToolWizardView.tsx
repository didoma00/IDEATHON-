import React, { useState } from 'react';
import type {
  GeneratedPackDraft,
  RiskTier,
  TeamType,
} from '../types/smartshield';

interface AddToolWizardViewProps {
  draft: GeneratedPackDraft;
  onRegeneratePack: (params: {
    toolCli: string;
    sampleFile: string;
    riskTier: RiskTier;
    team: TeamType;
  }) => void;
  onApprovePack: () => void;
}

type PackFileTab = 'adapter' | 'action' | 'test' | 'sample';

export function AddToolWizardView({
  draft,
  onRegeneratePack,
  onApprovePack,
}: AddToolWizardViewProps) {
  const [activeFile, setActiveFile] = useState<PackFileTab>('adapter');
  const [isEditingInputs, setIsEditingInputs] = useState(false);
  const [toolCli, setToolCli] = useState(draft.toolCli);
  const [sampleFile, setSampleFile] = useState(draft.sampleFile);
  const [riskTier, setRiskTier] = useState<RiskTier>(draft.riskTier);
  const [team, setTeam] = useState<TeamType>(draft.team);

  const handleRegenerate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!toolCli.trim() || !sampleFile.trim()) return;
    onRegeneratePack({
      toolCli: toolCli.trim(),
      sampleFile: sampleFile.trim(),
      riskTier,
      team,
    });
    setIsEditingInputs(false);
  };

  const fileItems: Array<{
    id: PackFileTab;
    filename: string;
    icon: string;
    iconTone: string;
  }> = [
    { id: 'adapter', filename: 'adapter.py', icon: 'code', iconTone: 'text-primary' },
    { id: 'action', filename: 'action.yaml', icon: 'description', iconTone: 'text-warning' },
    {
      id: 'test',
      filename: 'test_sample_output.py',
      icon: 'science',
      iconTone: 'text-secondary',
    },
    {
      id: 'sample',
      filename: draft.sampleFile.split(' ')[0] || 'sample_output.jsonl',
      icon: 'data_object',
      iconTone: 'text-outline',
    },
  ];

  return (
    <div className="flex-1 flex flex-col lg:flex-row min-h-0">
      {/* Left Explorer Sidebar: Generated Pack Structure */}
      <aside className="w-full lg:w-64 bg-surface-container-low border-b lg:border-b-0 lg:border-r border-outline-variant flex flex-col shrink-0 overflow-y-auto">
        <div className="px-gutter-md py-gutter-sm border-b border-outline-variant flex items-center justify-between">
          <span className="font-label text-label-sm text-on-surface-variant uppercase tracking-wider">
            Pack Generator
          </span>
          <button
            type="button"
            onClick={() => setIsEditingInputs((v) => !v)}
            title="Configure new tool pack"
            className="text-outline hover:text-primary transition-colors cursor-pointer"
          >
            <span className="material-symbols-outlined text-body-md" aria-hidden="true">
              add_box
            </span>
          </button>
        </div>

        <div className="p-gutter-sm flex flex-col gap-gutter-md">
          <div className="p-gutter-sm rounded bg-surface-container border border-outline-variant flex flex-col gap-gutter-xs">
            <span className="font-label text-label-sm text-tertiary uppercase">
              Target Pack
            </span>
            <span className="font-mono text-mono-sm text-on-surface truncate">
              packs/{draft.packName}/
            </span>
            <span className="font-body text-body-sm text-outline">
              Generated in {draft.generationTime} · Sandboxed
            </span>
          </div>

          <div className="flex flex-col gap-gutter-xs">
            <span className="px-gutter-xs font-label text-label-sm text-outline uppercase tracking-wider">
              Generated Files
            </span>
            <ul className="flex flex-col gap-gutter-xs font-mono text-mono-sm">
              {fileItems.map((item) => {
                const selected = activeFile === item.id;
                return (
                  <li key={item.id}>
                    <button
                      type="button"
                      onClick={() => setActiveFile(item.id)}
                      className={`w-full flex items-center gap-gutter-sm px-gutter-sm py-gutter-xs rounded-sm text-left transition-colors cursor-pointer ${
                        selected
                          ? 'bg-surface-container text-on-surface'
                          : 'text-on-surface-variant hover:bg-surface-container'
                      }`}
                    >
                      <span
                        className={`material-symbols-outlined text-body-md ${item.iconTone}`}
                        aria-hidden="true"
                      >
                        {item.icon}
                      </span>
                      <span className="truncate">{item.filename}</span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>

          <div className="p-gutter-sm rounded bg-surface-container border border-outline-variant flex flex-col gap-gutter-xs">
            <span className="font-label text-label-sm text-on-surface-variant uppercase">
              Entity Mapping
            </span>
            <span className="font-mono text-mono-sm text-secondary">✓ Asset (URL/Host)</span>
            <span className="font-mono text-mono-sm text-secondary">✓ Finding (MITRE ID)</span>
            <span className="font-mono text-mono-sm text-secondary">✓ Evidence (JSONL Ref)</span>
          </div>
        </div>
      </aside>

      {/* Center Wizard & Generated Code Editor */}
      <main className="flex-1 flex flex-col min-w-0 bg-surface">
        {/* Top Input Bar for Adding Any Tool */}
        <section className="p-gutter-lg bg-surface-container-low border-b border-outline-variant flex flex-col gap-gutter-md shrink-0">
          <div className="flex flex-wrap items-center justify-between gap-gutter-md">
            <div>
              <h1 className="font-headline text-headline-md text-on-surface">
                Add Any Tool Wizard
              </h1>
              <p className="font-body text-body-sm text-on-surface-variant">
                Provide a tool name, CLI command, or sample output file. Copilot generates a StackStorm Pack and tests it in a sandbox.
              </p>
            </div>
            <div className="flex items-center gap-gutter-sm">
              <button
                type="button"
                onClick={() => setIsEditingInputs((v) => !v)}
                className="inline-flex items-center justify-center gap-gutter-xs px-gutter-md py-gutter-sm rounded-sm bg-surface-container-high border border-outline-variant text-on-surface font-label text-label-lg hover:bg-surface-container-highest transition-colors duration-state-change cursor-pointer"
              >
                <span className="material-symbols-outlined text-body-md" aria-hidden="true">
                  tune
                </span>
                <span>{isEditingInputs ? 'Cancel' : 'New Tool Input'}</span>
              </button>
              <button
                type="button"
                onClick={onApprovePack}
                disabled={draft.approved}
                className={`inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-gutter-sm rounded-sm font-label text-label-lg transition-colors duration-state-change cursor-pointer ${
                  draft.approved
                    ? 'bg-surface-container border border-secondary text-secondary cursor-default'
                    : 'bg-secondary-container text-on-secondary-container hover:bg-secondary hover:text-on-secondary'
                }`}
              >
                <span className="material-symbols-outlined text-headline-md" aria-hidden="true">
                  library_add_check
                </span>
                <span>
                  {draft.approved
                    ? 'Approved in Library'
                    : 'Approve Pack into Library'}
                </span>
              </button>
            </div>
          </div>

          {isEditingInputs ? (
            <form
              onSubmit={handleRegenerate}
              className="grid grid-cols-1 md:grid-cols-4 gap-gutter-md bg-surface-container p-gutter-md rounded border border-primary-container"
            >
              <div className="flex flex-col gap-gutter-xs">
                <label className="font-label text-label-sm text-outline uppercase">
                  Tool Name / CLI
                </label>
                <input
                  type="text"
                  value={toolCli}
                  onChange={(e) => setToolCli(e.target.value)}
                  placeholder="e.g. nikto -h $TARGET -Format json"
                  className="px-gutter-sm py-gutter-xs rounded-sm bg-surface-container-lowest border border-outline-variant font-mono text-mono-sm text-on-surface focus:border-primary focus:outline-none"
                />
              </div>
              <div className="flex flex-col gap-gutter-xs">
                <label className="font-label text-label-sm text-outline uppercase">
                  Sample Output File
                </label>
                <input
                  type="text"
                  value={sampleFile}
                  onChange={(e) => setSampleFile(e.target.value)}
                  placeholder="e.g. nikto_findings.json (12 KB)"
                  className="px-gutter-sm py-gutter-xs rounded-sm bg-surface-container-lowest border border-outline-variant font-mono text-mono-sm text-primary focus:border-primary focus:outline-none"
                />
              </div>
              <div className="flex flex-col gap-gutter-xs">
                <label className="font-label text-label-sm text-outline uppercase">
                  Team &amp; Risk Tier
                </label>
                <div className="flex gap-gutter-xs">
                  <select
                    value={team}
                    onChange={(e) => setTeam(e.target.value as TeamType)}
                    className="px-gutter-xs py-gutter-xs rounded-sm bg-surface-container-lowest border border-outline-variant font-mono text-mono-sm text-on-surface focus:border-primary focus:outline-none"
                  >
                    <option value="RED">RED</option>
                    <option value="BLUE">BLUE</option>
                  </select>
                  <select
                    value={riskTier}
                    onChange={(e) => setRiskTier(e.target.value as RiskTier)}
                    className="flex-1 px-gutter-xs py-gutter-xs rounded-sm bg-surface-container-lowest border border-outline-variant font-mono text-mono-sm text-warning focus:border-primary focus:outline-none"
                  >
                    <option value="read-only">read-only</option>
                    <option value="active-limited">active-limited</option>
                    <option value="dangerous">dangerous</option>
                  </select>
                </div>
              </div>
              <div className="flex items-end">
                <button
                  type="submit"
                  className="w-full px-gutter-md py-gutter-xs rounded-sm bg-primary-container text-on-primary-container font-label text-label-lg hover:bg-primary hover:text-on-primary transition-colors cursor-pointer"
                >
                  Generate &amp; Run Sandbox
                </button>
              </div>
            </form>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter-md">
              <div className="p-gutter-sm rounded bg-surface-container-lowest border border-outline-variant flex flex-col gap-gutter-xs">
                <span className="font-label text-label-sm text-outline uppercase">
                  Tool Name / CLI
                </span>
                <span className="font-mono text-mono-md text-on-surface truncate">
                  {draft.toolCli}
                </span>
              </div>
              <div className="p-gutter-sm rounded bg-surface-container-lowest border border-outline-variant flex flex-col gap-gutter-xs">
                <span className="font-label text-label-sm text-outline uppercase">
                  Sample Output File
                </span>
                <span className="font-mono text-mono-md text-primary truncate">
                  {draft.sampleFile}
                </span>
              </div>
              <div className="p-gutter-sm rounded bg-surface-container-lowest border border-outline-variant flex flex-col gap-gutter-xs">
                <span className="font-label text-label-sm text-outline uppercase">
                  Assigned Risk Tier
                </span>
                <span className="font-mono text-mono-md text-warning truncate">
                  {draft.riskTier} ({draft.riskTier === 'read-only' ? 'Allowlisted' : 'Staging Only'})
                </span>
              </div>
            </div>
          )}
        </section>

        {/* Editor Tabs: adapter.py & action.yaml */}
        <div className="flex flex-col flex-1 min-h-0">
          <div
            role="tablist"
            aria-label="Generated Pack Files"
            className="flex items-center bg-surface-container-lowest border-b border-outline-variant overflow-x-auto shrink-0"
          >
            {fileItems.slice(0, 2).map((item) => {
              const selected = activeFile === item.id;
              return (
                <button
                  key={item.id}
                  role="tab"
                  type="button"
                  aria-selected={selected}
                  onClick={() => setActiveFile(item.id)}
                  className={`inline-flex items-center gap-gutter-sm px-gutter-lg py-gutter-sm border-r border-outline-variant font-mono text-mono-sm shrink-0 cursor-pointer ${
                    selected
                      ? 'bg-surface text-on-surface border-t-2 border-t-primary-container'
                      : 'bg-surface-container-low text-on-surface-variant hover:text-on-surface'
                  }`}
                >
                  <span
                    className={`material-symbols-outlined text-body-md ${item.iconTone}`}
                    aria-hidden="true"
                  >
                    {item.icon}
                  </span>
                  <span>{item.filename}</span>
                </button>
              );
            })}
            {(activeFile === 'test' || activeFile === 'sample') && (
              <button
                role="tab"
                type="button"
                aria-selected="true"
                className="inline-flex items-center gap-gutter-sm px-gutter-lg py-gutter-sm bg-surface text-on-surface border-r border-outline-variant border-t-2 border-t-primary-container font-mono text-mono-sm shrink-0"
              >
                <span
                  className={`material-symbols-outlined text-body-md ${
                    activeFile === 'test' ? 'text-secondary' : 'text-outline'
                  }`}
                  aria-hidden="true"
                >
                  {activeFile === 'test' ? 'science' : 'data_object'}
                </span>
                <span>
                  {fileItems.find((f) => f.id === activeFile)?.filename}
                </span>
              </button>
            )}
          </div>

          <div
            role="tabpanel"
            className="flex-1 p-gutter-lg overflow-y-auto bg-surface-container-lowest"
          >
            {activeFile === 'adapter' && (
              <pre className="font-mono text-mono-md text-on-surface leading-relaxed overflow-x-auto">
                <code>
                  {draft.adapterPy.split('\n').map((line, idx) => (
                    <span key={idx} className="block">
                      <span className="text-outline select-none">
                        {String(idx + 1).padStart(2, ' ')} |{' '}
                      </span>
                      <span>{line}</span>
                    </span>
                  ))}
                </code>
              </pre>
            )}
            {activeFile === 'action' && (
              <pre className="font-mono text-mono-md text-on-surface leading-relaxed overflow-x-auto">
                <code>{draft.actionYaml}</code>
              </pre>
            )}
            {activeFile === 'test' && (
              <pre className="font-mono text-mono-md text-on-surface leading-relaxed overflow-x-auto">
                <code>{draft.testSamplePy}</code>
              </pre>
            )}
            {activeFile === 'sample' && (
              <pre className="font-mono text-mono-md text-on-surface leading-relaxed overflow-x-auto">
                <code>{draft.sampleJsonl}</code>
              </pre>
            )}
          </div>
        </div>

        {/* Bottom Sandbox Test Terminal */}
        <section className="bg-surface-container-lowest border-t border-outline-variant flex flex-col shrink-0">
          <div className="flex items-center justify-between px-gutter-md py-gutter-sm bg-surface-container-low border-b border-outline-variant">
            <span className="font-label text-label-sm text-on-surface uppercase tracking-wider">
              Sandbox Test Runner
            </span>
            <span className="font-mono text-mono-sm text-secondary tabular-nums">
              {draft.sandboxSummary}
            </span>
          </div>
          <div className="p-gutter-md font-mono text-mono-sm text-on-surface-variant leading-relaxed overflow-x-auto tabular-nums">
            {draft.sandboxLogs.map((log) =>
              log.promptPrefix ? (
                <div key={log.id}>
                  <span className="text-secondary">{log.promptPrefix.userHost}</span>:
                  <span className="text-primary">{log.promptPrefix.path}</span>${' '}
                  {log.promptPrefix.command}
                </div>
              ) : (
                <div
                  key={log.id}
                  className={log.tone === 'secondary' ? 'text-secondary' : 'text-on-surface'}
                >
                  {log.text}
                </div>
              ),
            )}
          </div>
        </section>
      </main>
    </div>
  );
}
