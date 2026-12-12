import React, { useState } from 'react';
import type {
  CopilotMessage,
  GateStatus,
  WorkbenchView,
} from '../types/smartshield';

interface TopTitleBarProps {
  activeView: WorkbenchView;
  gateStatus: GateStatus;
  killSwitchActive: boolean;
  approvedPackCount: number;
  wizardPassed: boolean;
  onOpenCommandPalette: () => void;
  onTriggerKillSwitch: () => void;
  onResetKillSwitch: () => void;
}

export function TopTitleBar({
  activeView,
  gateStatus,
  killSwitchActive,
  approvedPackCount,
  wizardPassed,
  onOpenCommandPalette,
  onTriggerKillSwitch,
  onResetKillSwitch,
}: TopTitleBarProps) {
  const commandTextMap: Record<WorkbenchView, string> = {
    audit: 'st2 run smartshield.sqli_closed_loop target=staging.el-bahdja-erp.dz',
    wizard: 'smartshield pack generate --tool nuclei --sample nuclei_sqli.jsonl',
    resume: 'Preview: executive_resume_2026-12-12.md',
    arsenal: '@category:red-blue @tier:active-limited',
  };

  let badgeLabel = 'Human Gate: Paused';
  let badgeClass = 'bg-warning-container text-on-warning-container';

  if (killSwitchActive) {
    badgeLabel = 'Kill Switch: Halted';
    badgeClass = 'bg-error-container text-on-error-container';
  } else if (activeView === 'audit') {
    if (gateStatus === 'caught') {
      badgeLabel = 'Loop Verified: Caught';
      badgeClass = 'bg-secondary-container text-on-secondary-container';
    } else if (gateStatus === 'replaying') {
      badgeLabel = 'Replaying Payload...';
      badgeClass = 'bg-warning-container text-on-warning-container';
    } else if (gateStatus === 'redrafting') {
      badgeLabel = 'Rule Redrafted · Gate';
      badgeClass = 'bg-warning-container text-on-warning-container';
    } else {
      badgeLabel = 'Human Gate: Paused';
      badgeClass = 'bg-warning-container text-on-warning-container';
    }
  } else if (activeView === 'wizard') {
    badgeLabel = wizardPassed ? 'Sandbox Passed' : 'Sandbox Running...';
    badgeClass = wizardPassed
      ? 'bg-secondary-container text-on-secondary-container'
      : 'bg-warning-container text-on-warning-container';
  } else if (activeView === 'resume') {
    badgeLabel = 'Loop Verified: Caught';
    badgeClass = 'bg-secondary-container text-on-secondary-container';
  } else if (activeView === 'arsenal') {
    badgeLabel = `${approvedPackCount} Core Packs Ready`;
    badgeClass = 'bg-secondary-container text-on-secondary-container';
  }

  return (
    <header className="flex items-center justify-between px-gutter-md py-gutter-xs bg-surface-container-lowest border-b border-outline-variant shrink-0">
      <div className="flex items-center gap-gutter-md min-w-0">
        <div className="flex items-center gap-gutter-sm shrink-0">
          <span className="material-symbols-outlined text-primary text-headline-md" aria-hidden="true">
            shield_lock
          </span>
          <span className="font-title text-title-sm text-on-surface whitespace-nowrap">
            SmartShield IDE
          </span>
        </div>
        <span className="font-mono text-mono-sm text-outline hidden md:inline truncate">
          el-bahdja-erp.dz (Staging)
        </span>
      </div>

      <button
        type="button"
        onClick={onOpenCommandPalette}
        title="Open Command Palette (Ctrl+K)"
        className="hidden lg:flex items-center gap-gutter-sm px-gutter-lg py-gutter-xs rounded-sm bg-surface-container border border-outline-variant text-on-surface-variant hover:border-primary transition-colors duration-state-change cursor-pointer max-w-xl"
      >
        <span className="material-symbols-outlined text-body-md text-outline" aria-hidden="true">
          search
        </span>
        <span className="font-mono text-mono-sm text-on-surface-variant truncate">
          {commandTextMap[activeView]}
        </span>
        <span className="font-mono text-mono-sm text-outline ml-gutter-md shrink-0">Ctrl+K</span>
      </button>

      <div className="flex items-center gap-gutter-sm shrink-0">
        <span
          role="status"
          className={`inline-flex items-center gap-gutter-xs px-gutter-sm py-gutter-xs rounded-full font-label text-label-sm uppercase tracking-wider tabular-nums whitespace-nowrap ${badgeClass}`}
        >
          <span>{badgeLabel}</span>
        </span>
        {killSwitchActive ? (
          <button
            type="button"
            onClick={onResetKillSwitch}
            className="inline-flex items-center justify-center gap-gutter-xs px-gutter-md py-gutter-xs rounded-sm bg-secondary-container text-on-secondary-container border border-secondary font-label text-label-sm hover:bg-secondary hover:text-on-secondary transition-colors duration-state-change ease-state-change whitespace-nowrap cursor-pointer"
          >
            <span className="material-symbols-outlined text-body-md" aria-hidden="true">
              restart_alt
            </span>
            <span>Resume st2</span>
          </button>
        ) : (
          <button
            type="button"
            onClick={onTriggerKillSwitch}
            className="inline-flex items-center justify-center gap-gutter-xs px-gutter-md py-gutter-xs rounded-sm bg-error-container text-on-error-container border border-error font-label text-label-sm hover:bg-error hover:text-on-error transition-colors duration-state-change ease-state-change whitespace-nowrap cursor-pointer"
          >
            <span className="material-symbols-outlined text-body-md" aria-hidden="true">
              emergency_home
            </span>
            <span>Kill Switch</span>
          </button>
        )}
      </div>
    </header>
  );
}

interface ActivityBarProps {
  activeView: WorkbenchView;
  pendingGateCount: number;
  onSelectView: (view: WorkbenchView) => void;
}

export function ActivityBar({
  activeView,
  pendingGateCount,
  onSelectView,
}: ActivityBarProps) {
  const navItems: Array<{
    id: WorkbenchView;
    label: string;
    icon: string;
    badge?: number;
  }> = [
    {
      id: 'audit',
      label: 'Audit and Approval Workbench',
      icon: 'terminal',
      badge: pendingGateCount > 0 ? pendingGateCount : undefined,
    },
    {
      id: 'wizard',
      label: 'Add Any Tool Wizard',
      icon: 'auto_fix_high',
    },
    {
      id: 'resume',
      label: 'Executive Resume and Proof',
      icon: 'verified_user',
    },
    {
      id: 'arsenal',
      label: 'Red and Blue Tools Arsenal',
      icon: 'extension',
    },
  ];

  return (
    <nav
      aria-label="Workbench views"
      className="flex lg:flex-col items-center justify-between lg:justify-start gap-gutter-sm p-gutter-xs bg-surface-container-lowest border-b lg:border-b-0 lg:border-r border-outline-variant lg:w-12 shrink-0"
    >
      <div className="flex lg:flex-col items-center gap-gutter-xs">
        {navItems.map((item) => {
          const isActive = activeView === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectView(item.id)}
              aria-label={item.label}
              title={item.label}
              aria-current={isActive ? 'page' : undefined}
              className={`relative flex items-center justify-center w-10 h-10 rounded-sm transition-colors duration-state-change cursor-pointer ${
                isActive
                  ? 'text-on-surface bg-surface-container border-b-2 lg:border-b-0 lg:border-l-2 border-primary-container'
                  : 'text-outline hover:text-on-surface hover:bg-surface-container'
              }`}
            >
              <span className="material-symbols-outlined text-headline-md" aria-hidden="true">
                {item.icon}
              </span>
              {item.badge !== undefined && (
                <span
                  role="status"
                  className="absolute -top-1 -right-1 inline-flex items-center justify-center min-w-4 h-4 px-gutter-xs rounded-full bg-warning-container text-on-warning-container font-label text-label-sm tabular-nums"
                >
                  <span>{item.badge}</span>
                </span>
              )}
            </button>
          );
        })}
      </div>
    </nav>
  );
}

interface CopilotDrawerProps {
  activeView: WorkbenchView;
  messages: CopilotMessage[];
  isSending: boolean;
  onSendMessage: (prompt: string) => void;
}

export function CopilotDrawer({
  activeView,
  messages,
  isSending,
  onSendMessage,
}: CopilotDrawerProps) {
  const [input, setInput] = useState('');

  const subtitleMap: Record<WorkbenchView, string> = {
    audit: 'Build-Time LLM',
    wizard: 'Pack Builder',
    resume: 'Executive Brief',
    arsenal: 'Pack Advisor',
  };

  const placeholderMap: Record<WorkbenchView, string> = {
    audit: 'Ask Copilot to refine rule #100420...',
    wizard: 'Ask Copilot to adjust field mapping...',
    resume: 'Ask Copilot to translate to FR / AR...',
    arsenal: 'Ask Copilot which packs fit this scope...',
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = input.trim();
    if (!trimmed || isSending) return;
    onSendMessage(trimmed);
    setInput('');
  };

  return (
    <aside className="w-full lg:w-80 bg-surface-container-low border-t lg:border-t-0 lg:border-l border-outline-variant flex flex-col justify-between shrink-0">
      <div className="flex flex-col min-h-0 flex-1">
        <div className="px-gutter-md py-gutter-sm border-b border-outline-variant flex items-center justify-between shrink-0">
          <div className="flex items-center gap-gutter-sm">
            <span className="material-symbols-outlined text-tertiary text-headline-md" aria-hidden="true">
              smart_toy
            </span>
            <span className="font-title text-title-sm text-on-surface">
              SmartShield Copilot
            </span>
          </div>
          <span className="font-mono text-mono-sm text-outline">
            {subtitleMap[activeView]}
          </span>
        </div>

        <div className="p-gutter-md flex flex-col gap-gutter-md overflow-y-auto flex-1">
          {messages.map((msg) => {
            if (msg.role === 'user') {
              return (
                <div
                  key={msg.id}
                  className="p-gutter-md rounded bg-surface-container border border-outline-variant flex flex-col gap-gutter-xs"
                >
                  <span className="font-label text-label-sm text-primary">
                    {msg.authorLabel}
                  </span>
                  <p className="font-body text-body-sm text-on-surface text-pretty whitespace-pre-wrap">
                    {msg.body}
                  </p>
                </div>
              );
            }

            if (msg.role === 'error') {
              return (
                <div
                  key={msg.id}
                  className="p-gutter-md rounded bg-error-container/30 border border-error flex flex-col gap-gutter-xs"
                >
                  <span className="font-label text-label-sm text-error">
                    {msg.authorLabel}
                  </span>
                  <p className="font-body text-body-sm text-on-error-container text-pretty">
                    {msg.body}
                  </p>
                </div>
              );
            }

            return (
              <div
                key={msg.id}
                className="p-gutter-md rounded bg-surface-container-high border border-outline-variant flex flex-col gap-gutter-sm"
              >
                <div className="flex items-center justify-between gap-gutter-sm">
                  <span className="font-label text-label-sm text-tertiary">
                    {msg.authorLabel}
                  </span>
                  {msg.badgeText && (
                    <span className="font-mono text-mono-sm text-secondary">
                      {msg.badgeText}
                    </span>
                  )}
                </div>
                <p className="font-body text-body-sm text-on-surface-variant text-pretty whitespace-pre-wrap">
                  {msg.body}
                </p>
                {msg.callout && (
                  <div className="p-gutter-sm rounded-sm bg-surface-container-lowest border border-outline-variant font-mono text-mono-sm text-secondary">
                    {msg.callout}
                  </div>
                )}
              </div>
            );
          })}

          {isSending && (
            <div className="p-gutter-md rounded bg-surface-container-high border border-outline-variant flex items-center gap-gutter-sm">
              <span className="material-symbols-outlined text-tertiary text-body-md animate-spin" aria-hidden="true">
                progress_activity
              </span>
              <span className="font-mono text-mono-sm text-on-surface-variant">
                Copilot analyzing context...
              </span>
            </div>
          )}
        </div>
      </div>

      <form
        onSubmit={handleSubmit}
        className="p-gutter-md border-t border-outline-variant bg-surface-container shrink-0"
      >
        <div className="flex items-center gap-gutter-sm px-gutter-md py-gutter-sm rounded bg-surface-container-lowest border border-outline-variant focus-within:border-primary">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={placeholderMap[activeView]}
            aria-label="Ask Copilot"
            disabled={isSending}
            className="w-full bg-transparent border-0 p-0 font-body text-body-sm text-on-surface placeholder:text-outline focus:outline-none focus:ring-0"
          />
          <button
            type="submit"
            disabled={isSending || !input.trim()}
            aria-label="Send prompt to Copilot"
            className="text-primary hover:text-on-surface disabled:text-outline transition-colors cursor-pointer disabled:cursor-not-allowed"
          >
            <span className="material-symbols-outlined text-headline-md" aria-hidden="true">
              send
            </span>
          </button>
        </div>
      </form>
    </aside>
  );
}

interface StatusBarProps {
  activeView: WorkbenchView;
  gateStatus: GateStatus;
  killSwitchActive: boolean;
  totalPacks: number;
}

export function StatusBar({
  activeView,
  gateStatus,
  killSwitchActive,
  totalPacks,
}: StatusBarProps) {
  let midStatus = 'Gate: 1 Inquiry Pending';
  let midTone = 'text-warning';
  let rightItems = ['Tier: Active-Limited', 'Orquesta v1.0'];

  if (killSwitchActive) {
    midStatus = 'Session Halted by Kill Switch';
    midTone = 'text-error';
  } else if (activeView === 'audit') {
    if (gateStatus === 'caught') {
      midStatus = 'Gate: Approved · Loop Verified';
      midTone = 'text-secondary';
    } else if (gateStatus === 'replaying') {
      midStatus = 'Step 6: Replaying SQLi Payload';
      midTone = 'text-warning';
    } else {
      midStatus = 'Gate: 1 Inquiry Pending';
      midTone = 'text-warning';
    }
    rightItems = ['Tier: Active-Limited', 'Orquesta v1.0'];
  } else if (activeView === 'wizard') {
    midStatus = 'Sandbox: Isolated';
    midTone = 'text-secondary';
    rightItems = ['Python 3.11', 'Pack v0.1.0'];
  } else if (activeView === 'resume') {
    midStatus = 'Status: Caught';
    midTone = 'text-secondary';
    rightItems = ['Evidence: 100%', 'Markdown Preview'];
  } else if (activeView === 'arsenal') {
    midStatus = 'RBAC: Enforced';
    midTone = 'text-secondary';
    rightItems = [`${totalPacks} Packs Active`, 'Apache-2.0'];
  }

  return (
    <footer className="flex flex-wrap items-center justify-between px-gutter-md py-gutter-xs bg-surface-container border-t border-outline-variant font-mono text-mono-sm text-on-surface-variant tabular-nums shrink-0">
      <div className="flex flex-wrap items-center gap-gutter-lg">
        <span
          className={`inline-flex items-center gap-gutter-xs ${
            killSwitchActive ? 'text-error' : 'text-secondary'
          }`}
        >
          <span className="material-symbols-outlined text-body-sm" aria-hidden="true">
            {killSwitchActive ? 'power_off' : 'bolt'}
          </span>
          {killSwitchActive ? 'st2: halted' : 'st2: connected'}
        </span>
        <span>Scope: staging.el-bahdja-erp.dz</span>
        <span className={midTone}>{midStatus}</span>
      </div>
      <div className="flex items-center gap-gutter-lg">
        {rightItems.map((item) => (
          <span key={item}>{item}</span>
        ))}
      </div>
    </footer>
  );
}

interface CommandPaletteModalProps {
  open: boolean;
  onClose: () => void;
  onSelectView: (view: WorkbenchView) => void;
  onExecutePreset: (order: string) => void;
  onApproveGate: () => void;
  gatePaused: boolean;
}

export function CommandPaletteModal({
  open,
  onClose,
  onSelectView,
  onExecutePreset,
  onApproveGate,
  gatePaused,
}: CommandPaletteModalProps) {
  const [query, setQuery] = useState('');

  if (!open) return null;

  const commands = [
    {
      id: 'nav-audit',
      label: 'View: Audit & Approval Workbench',
      shortcut: 'st2 workbench',
      icon: 'terminal',
      action: () => onSelectView('audit'),
    },
    {
      id: 'nav-wizard',
      label: 'View: Add Any Tool Wizard',
      shortcut: 'pack generate',
      icon: 'auto_fix_high',
      action: () => onSelectView('wizard'),
    },
    {
      id: 'nav-resume',
      label: 'View: Executive Resume & Proof',
      shortcut: 'executive_resume.md',
      icon: 'verified_user',
      action: () => onSelectView('resume'),
    },
    {
      id: 'nav-arsenal',
      label: 'View: Red & Blue Tools Arsenal',
      shortcut: 'st2 pack list',
      icon: 'extension',
      action: () => onSelectView('arsenal'),
    },
    ...(gatePaused
      ? [
          {
            id: 'act-approve',
            label: 'Action: Approve Wazuh Rule #100420 & Replay Attack',
            shortcut: 'Human Gate',
            icon: 'check_circle',
            action: () => {
              onSelectView('audit');
              onApproveGate();
            },
          },
        ]
      : []),
    {
      id: 'act-sqli',
      label: 'Run: SQLi Full Loop on /api/v1/orders',
      shortcut: 'sqlmap + wazuh',
      icon: 'play_arrow',
      action: () => {
        onSelectView('audit');
        onExecutePreset('Run sqlmap-pack + nmap-pack on /api/v1/orders and verify with wazuh-sensor');
      },
    },
    {
      id: 'act-nmap',
      label: 'Run: Nmap Port Discovery on staging.el-bahdja-erp.dz',
      shortcut: 'nmap-pack',
      icon: 'radar',
      action: () => {
        onSelectView('audit');
        onExecutePreset('Run nmap-pack port discovery on staging.el-bahdja-erp.dz');
      },
    },
  ];

  const filtered = commands.filter(
    (c) =>
      c.label.toLowerCase().includes(query.toLowerCase()) ||
      c.shortcut.toLowerCase().includes(query.toLowerCase()),
  );

  return (
    <div
      className="fixed inset-0 z-50 bg-black/70 flex items-start justify-center pt-20 px-gutter-lg"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Command Palette"
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-xl bg-surface-container border border-outline-variant rounded-md overflow-hidden shadow-2xl"
      >
        <div className="flex items-center gap-gutter-sm px-gutter-md py-gutter-sm bg-surface-container-lowest border-b border-outline-variant">
          <span className="material-symbols-outlined text-primary text-headline-md" aria-hidden="true">
            search
          </span>
          <input
            type="text"
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Type a SmartShield command or view name..."
            className="w-full bg-transparent border-0 p-0 font-mono text-mono-md text-on-surface placeholder:text-outline focus:outline-none focus:ring-0"
          />
          <button
            type="button"
            onClick={onClose}
            className="font-mono text-mono-sm text-outline hover:text-on-surface px-gutter-xs py-gutter-xs cursor-pointer"
          >
            ESC
          </button>
        </div>

        <ul className="max-h-80 overflow-y-auto divide-y divide-outline-variant">
          {filtered.length === 0 ? (
            <li className="px-gutter-md py-gutter-lg font-mono text-mono-sm text-outline text-center">
              No matching commands found.
            </li>
          ) : (
            filtered.map((cmd) => (
              <li key={cmd.id}>
                <button
                  type="button"
                  onClick={() => {
                    cmd.action();
                    onClose();
                  }}
                  className="w-full flex items-center justify-between gap-gutter-md px-gutter-md py-gutter-sm text-left hover:bg-surface-container-high transition-colors cursor-pointer"
                >
                  <span className="flex items-center gap-gutter-sm font-body text-body-md text-on-surface">
                    <span className="material-symbols-outlined text-primary text-body-md" aria-hidden="true">
                      {cmd.icon}
                    </span>
                    <span>{cmd.label}</span>
                  </span>
                  <span className="font-mono text-mono-sm text-outline shrink-0">
                    {cmd.shortcut}
                  </span>
                </button>
              </li>
            ))
          )}
        </ul>
      </div>
    </div>
  );
}
