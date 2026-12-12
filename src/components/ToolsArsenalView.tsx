import React, { useState } from 'react';
import type { RiskTier, StackStormPack, TeamType } from '../types/smartshield';

interface ToolsArsenalViewProps {
  packs: StackStormPack[];
  onLaunchClosedLoop: () => void;
  onTogglePackActive: (id: string) => void;
  onOpenWizard: () => void;
}

export function ToolsArsenalView({
  packs,
  onLaunchClosedLoop,
  onTogglePackActive,
  onOpenWizard,
}: ToolsArsenalViewProps) {
  const [teamFilter, setTeamFilter] = useState<'ALL' | TeamType>('ALL');
  const [selectedPackId, setSelectedPackId] = useState<string>('sqlmap-pack');

  const redPacks = packs.filter((p) => p.team === 'RED');
  const bluePacks = packs.filter((p) => p.team === 'BLUE');

  const visiblePacks =
    teamFilter === 'ALL' ? packs : packs.filter((p) => p.team === teamFilter);

  const selectedPack =
    packs.find((p) => p.id === selectedPackId) ?? packs[0];

  const getRiskTierColor = (tier: RiskTier) => {
    switch (tier) {
      case 'read-only':
        return 'text-secondary';
      case 'active-limited':
        return 'text-warning';
      case 'dangerous':
        return 'text-error';
    }
  };

  return (
    <div className="flex-1 flex flex-col lg:flex-row min-h-0">
      {/* Left Extensions / Arsenal Sidebar */}
      <aside className="w-full lg:w-64 bg-surface-container-low border-b lg:border-b-0 lg:border-r border-outline-variant flex flex-col shrink-0 overflow-y-auto">
        <div className="px-gutter-md py-gutter-sm border-b border-outline-variant flex items-center justify-between">
          <span className="font-label text-label-sm text-on-surface-variant uppercase tracking-wider">
            Packs: Starter &amp; 30+
          </span>
          <button
            type="button"
            onClick={() =>
              setTeamFilter((prev) =>
                prev === 'ALL' ? 'RED' : prev === 'RED' ? 'BLUE' : 'ALL',
              )
            }
            title={`Filter team (current: ${teamFilter})`}
            className="text-outline hover:text-primary transition-colors cursor-pointer"
          >
            <span className="material-symbols-outlined text-body-md" aria-hidden="true">
              filter_list
            </span>
          </button>
        </div>

        <div className="p-gutter-sm flex flex-col gap-gutter-md">
          <div className="flex flex-col gap-gutter-xs">
            <span className="px-gutter-xs font-label text-label-sm text-error uppercase tracking-wider">
              Red Team Packs
            </span>
            <ul className="flex flex-col gap-gutter-xs font-mono text-mono-sm">
              {redPacks.map((pack) => {
                const isSelected = pack.id === selectedPackId;
                const tierShort =
                  pack.riskTier === 'active-limited' ? 'active' : pack.riskTier;
                return (
                  <li key={pack.id}>
                    <button
                      type="button"
                      onClick={() => setSelectedPackId(pack.id)}
                      className={`w-full flex items-center justify-between px-gutter-sm py-gutter-xs rounded-sm text-left transition-colors cursor-pointer ${
                        isSelected
                          ? 'bg-surface-container text-on-surface'
                          : 'text-on-surface-variant hover:bg-surface-container'
                      }`}
                    >
                      <span className="truncate">{pack.name}</span>
                      <span className={getRiskTierColor(pack.riskTier)}>
                        {tierShort}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>

          <div className="flex flex-col gap-gutter-xs pt-gutter-sm border-t border-outline-variant">
            <span className="px-gutter-xs font-label text-label-sm text-secondary uppercase tracking-wider">
              Blue Team Packs
            </span>
            <ul className="flex flex-col gap-gutter-xs font-mono text-mono-sm">
              {bluePacks.map((pack) => {
                const isSelected = pack.id === selectedPackId;
                return (
                  <li key={pack.id}>
                    <button
                      type="button"
                      onClick={() => setSelectedPackId(pack.id)}
                      className={`w-full flex items-center justify-between px-gutter-sm py-gutter-xs rounded-sm text-left transition-colors cursor-pointer ${
                        isSelected
                          ? 'bg-surface-container text-on-surface'
                          : 'text-on-surface-variant hover:bg-surface-container'
                      }`}
                    >
                      <span className="truncate">{pack.name}</span>
                      <span className={getRiskTierColor(pack.riskTier)}>
                        {pack.riskTier}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>
      </aside>

      {/* Center Arsenal & Guardrails Editor */}
      <main className="flex-1 flex flex-col min-w-0 bg-surface">
        <div className="p-gutter-xl flex flex-col gap-gutter-xl overflow-y-auto flex-1">
          {/* Guardrails Summary Header */}
          <section className="flex flex-wrap items-center justify-between gap-gutter-md pb-gutter-lg border-b border-outline-variant">
            <div className="flex flex-col gap-gutter-xs">
              <h1 className="font-headline text-headline-lg text-on-surface">
                Red &amp; Blue Tools Arsenal
              </h1>
              <p className="font-body text-body-md text-on-surface-variant">
                Engine-enforced StackStorm Packs. Every tool is gated by authorized scope, risk tier, and rate limits.
              </p>
            </div>
            <div className="flex items-center gap-gutter-sm">
              <button
                type="button"
                onClick={onOpenWizard}
                className="inline-flex items-center justify-center gap-gutter-sm px-gutter-md py-gutter-sm rounded-sm bg-surface-container-high border border-outline-variant text-on-surface font-label text-label-lg hover:bg-surface-container-highest transition-colors duration-state-change cursor-pointer"
              >
                <span>Add Custom Pack</span>
              </button>
              <button
                type="button"
                onClick={onLaunchClosedLoop}
                className="inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-gutter-sm rounded-sm bg-primary-container text-on-primary-container font-label text-label-lg hover:bg-primary hover:text-on-primary transition-colors duration-state-change cursor-pointer"
              >
                <span>Launch Closed Loop</span>
              </button>
            </div>
          </section>

          {/* Installed Packs Table */}
          <section className="flex flex-col gap-gutter-md">
            <div className="flex flex-wrap items-center justify-between gap-gutter-sm">
              <h2 className="font-headline text-headline-md text-on-surface">
                Starter Pack &amp; Risk Tiers
              </h2>
              <div className="flex items-center gap-gutter-xs bg-surface-container-low p-gutter-xs rounded border border-outline-variant">
                {(['ALL', 'RED', 'BLUE'] as const).map((filterVal) => (
                  <button
                    key={filterVal}
                    type="button"
                    onClick={() => setTeamFilter(filterVal)}
                    className={`px-gutter-sm py-gutter-xs rounded-sm font-label text-label-sm transition-colors cursor-pointer ${
                      teamFilter === filterVal
                        ? 'bg-surface-container-high text-on-surface'
                        : 'text-outline hover:text-on-surface'
                    }`}
                  >
                    {filterVal === 'ALL' ? 'All Packs' : `${filterVal} Team`}
                  </button>
                ))}
              </div>
            </div>

            <div className="w-full bg-surface-container border border-outline-variant rounded-md overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead className="bg-surface-container-low border-b border-outline-variant">
                  <tr>
                    <th
                      scope="col"
                      className="px-gutter-lg py-gutter-sm font-label text-label-sm text-on-surface-variant uppercase tracking-wider"
                    >
                      StackStorm Pack
                    </th>
                    <th
                      scope="col"
                      className="px-gutter-lg py-gutter-sm font-label text-label-sm text-on-surface-variant uppercase tracking-wider"
                    >
                      Team
                    </th>
                    <th
                      scope="col"
                      className="px-gutter-lg py-gutter-sm font-label text-label-sm text-on-surface-variant uppercase tracking-wider"
                    >
                      Risk Tier
                    </th>
                    <th
                      scope="col"
                      className="px-gutter-lg py-gutter-sm font-label text-label-sm text-on-surface-variant uppercase tracking-wider"
                    >
                      Guardrail Policy
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-outline-variant">
                  {visiblePacks.map((pack) => {
                    const isSelected = pack.id === selectedPackId;
                    return (
                      <tr
                        key={pack.id}
                        onClick={() => setSelectedPackId(pack.id)}
                        className={`transition-colors duration-state-change cursor-pointer ${
                          isSelected
                            ? 'bg-surface-container-high'
                            : 'hover:bg-surface-container-high'
                        }`}
                      >
                        <td className="px-gutter-lg py-gutter-md font-mono text-mono-md text-on-surface whitespace-nowrap">
                          {pack.name} v{pack.version}
                        </td>
                        <td
                          className={`px-gutter-lg py-gutter-md font-label text-label-sm whitespace-nowrap ${
                            pack.team === 'RED' ? 'text-error' : 'text-secondary'
                          }`}
                        >
                          {pack.team} TEAM
                        </td>
                        <td
                          className={`px-gutter-lg py-gutter-md font-label text-label-sm uppercase whitespace-nowrap ${getRiskTierColor(
                            pack.riskTier,
                          )}`}
                        >
                          {pack.riskTier}
                        </td>
                        <td className="px-gutter-lg py-gutter-md font-body text-body-sm text-on-surface-variant">
                          <div className="flex items-center justify-between gap-gutter-md">
                            <span>{pack.guardrail}</span>
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                onTogglePackActive(pack.id);
                              }}
                              className={`px-gutter-sm py-gutter-xs rounded-sm font-mono text-mono-sm border transition-colors shrink-0 cursor-pointer ${
                                pack.active
                                  ? 'bg-secondary-container/20 border-secondary text-secondary'
                                  : 'bg-surface-container-low border-outline-variant text-outline hover:text-on-surface'
                              }`}
                            >
                              {pack.active ? 'Staged in Loop' : 'Stage Pack'}
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </section>
        </div>

        {/* Bottom Terminal */}
        <section className="bg-surface-container-lowest border-t border-outline-variant flex flex-col shrink-0">
          <div className="flex items-center justify-between px-gutter-md py-gutter-sm bg-surface-container-low border-b border-outline-variant">
            <span className="font-label text-label-sm text-on-surface uppercase tracking-wider">
              Terminal · st2 pack list
            </span>
            <span className="font-mono text-mono-sm text-outline">
              Vault Keystore: Sealed
            </span>
          </div>
          <div className="p-gutter-md font-mono text-mono-sm text-on-surface-variant leading-relaxed overflow-x-auto tabular-nums">
            <div>
              <span className="text-secondary">operator@smartshield</span>:
              <span className="text-primary">~/workspace</span>$ st2 pack list --attr ref version
            </div>
            <div className="text-on-surface">
              {packs.map((p) => `${p.name} (${p.version})`).join(' | ')}
            </div>
            {selectedPack && (
              <div className="text-primary">
                [SELECTED] {selectedPack.name} · cli=&quot;{selectedPack.cliCommand ?? selectedPack.name}&quot; · status={selectedPack.active ? 'staged' : 'standby'}
              </div>
            )}
          </div>
        </section>
      </main>
    </div>
  );
}
