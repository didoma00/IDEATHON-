export type WorkbenchView = 'audit' | 'wizard' | 'resume' | 'arsenal';

export type TeamType = 'RED' | 'BLUE';

export type RiskTier = 'active-limited' | 'read-only' | 'dangerous';

export type GateStatus = 'paused' | 'redrafting' | 'replaying' | 'caught' | 'halted';

export interface StackStormPack {
  id: string;
  name: string;
  version: string;
  team: TeamType;
  riskTier: RiskTier;
  guardrail: string;
  active: boolean;
  inAuditSelector: boolean;
  cliCommand?: string;
}

export type OrquestaStepStatus = 'completed' | 'paused' | 'running' | 'pending' | 'halted';

export interface OrquestaStep {
  number: number;
  name: string;
  status: OrquestaStepStatus;
}

export interface LogEntry {
  id: string;
  text: string;
  tone: 'default' | 'outline' | 'primary' | 'secondary' | 'tertiary' | 'warning' | 'error';
  promptPrefix?: {
    userHost: string;
    path: string;
    command: string;
  };
}

export interface FindingRecord {
  id: string;
  mitreTechnique: string;
  proofStatus: string;
  proofTone: 'secondary' | 'warning' | 'error';
  recommendedAction: string;
  evidenceId?: string;
  severity: 'critical' | 'high' | 'medium';
  asset: string;
}

export interface CopilotMessage {
  id: string;
  role: 'user' | 'assistant' | 'error';
  authorLabel: string;
  badgeText?: string;
  badgeTone?: 'secondary' | 'warning' | 'error' | 'tertiary';
  body: string;
  callout?: string;
}

export interface GeneratedPackDraft {
  packName: string;
  toolCli: string;
  sampleFile: string;
  riskTier: RiskTier;
  team: TeamType;
  generationTime: string;
  adapterPy: string;
  actionYaml: string;
  testSamplePy: string;
  sampleJsonl: string;
  sandboxSummary: string;
  sandboxLogs: LogEntry[];
  approved: boolean;
}
