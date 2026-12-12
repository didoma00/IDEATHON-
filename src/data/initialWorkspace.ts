import type {
  CopilotMessage,
  FindingRecord,
  GeneratedPackDraft,
  LogEntry,
  OrquestaStep,
  StackStormPack,
  WorkbenchView,
} from '../types/smartshield';

export const INITIAL_PACKS: StackStormPack[] = [
  {
    id: 'sqlmap-pack',
    name: 'sqlmap-pack',
    version: '1.4.2',
    team: 'RED',
    riskTier: 'active-limited',
    guardrail: 'Staging only · 10 req/s rate limit',
    active: true,
    inAuditSelector: true,
    cliCommand: 'sqlmap -u $TARGET/api/v1/orders --batch --level=2',
  },
  {
    id: 'nmap-pack',
    name: 'nmap-pack',
    version: '2.1.0',
    team: 'RED',
    riskTier: 'read-only',
    guardrail: 'Allowlist check enforced before SYN scan',
    active: true,
    inAuditSelector: true,
    cliCommand: 'nmap -sS -Pn $TARGET',
  },
  {
    id: 'nuclei-scanner',
    name: 'nuclei-scanner',
    version: '0.1.0',
    team: 'RED',
    riskTier: 'active-limited',
    guardrail: 'Staging only · Curated T1190 template set',
    active: false,
    inAuditSelector: true,
    cliCommand: 'nuclei -u $TARGET -jsonl',
  },
  {
    id: 'owasp-zap',
    name: 'owasp-zap',
    version: '2.15.0',
    team: 'RED',
    riskTier: 'dangerous',
    guardrail: 'Explicit operator sign-off + Vault secrets',
    active: false,
    inAuditSelector: false,
    cliCommand: 'zap-cli active-scan $TARGET',
  },
  {
    id: 'wazuh-sensor',
    name: 'wazuh-sensor',
    version: '4.9.0',
    team: 'BLUE',
    riskTier: 'read-only',
    guardrail: 'Rule deployment requires Human Gate approval',
    active: true,
    inAuditSelector: true,
    cliCommand: 'wazuh-control status && ossec-logtest',
  },
  {
    id: 'suricata-ids',
    name: 'suricata-ids',
    version: '7.0.2',
    team: 'BLUE',
    riskTier: 'read-only',
    guardrail: 'Passive packet inspection · Alert stream only',
    active: false,
    inAuditSelector: true,
    cliCommand: 'suricata -T -c /etc/suricata/suricata.yaml',
  },
  {
    id: 'osquery-host',
    name: 'osquery-host',
    version: '5.12.1',
    team: 'BLUE',
    riskTier: 'read-only',
    guardrail: 'Read-only host telemetry & open socket audit',
    active: false,
    inAuditSelector: false,
    cliCommand: 'osqueryi --json "SELECT * FROM listening_ports;"',
  },
];

export const INITIAL_ORQUESTA_STEPS: OrquestaStep[] = [
  { number: 1, name: 'scope_allowlist', status: 'completed' },
  { number: 2, name: 'sqlmap_red_probe', status: 'completed' },
  { number: 3, name: 'normalize_finding', status: 'completed' },
  { number: 4, name: 'llm_draft_wazuh', status: 'completed' },
  { number: 5, name: 'human_gate_diff', status: 'paused' },
  { number: 6, name: 'replay_sqli_attack', status: 'pending' },
  { number: 7, name: 'verify_wazuh_catch', status: 'pending' },
];

export const INITIAL_TERMINAL_LOGS: LogEntry[] = [
  {
    id: 'term-0',
    tone: 'default',
    text: '',
    promptPrefix: {
      userHost: 'operator@smartshield',
      path: '~/workspace',
      command: 'st2 execution get 675af2c1e91 --tail',
    },
  },
  {
    id: 'term-1',
    tone: 'outline',
    text: '[13:41:58.104] [INFO]  step=1 scope_allowlist: target=staging.el-bahdja-erp.dz matched allowlist #DZ-2026-089',
  },
  {
    id: 'term-2',
    tone: 'error',
    text: '[13:42:03.882] [RED]   step=2 sqlmap_red_probe: CONFIRMED union-based SQLi on parameter "order_id" (T1190)',
  },
  {
    id: 'term-3',
    tone: 'default',
    text: '[13:42:04.210] [DATA]  step=3 normalize_finding: saved Finding FND-2026-014 (severity=critical, status=confirmed)',
  },
  {
    id: 'term-4',
    tone: 'tertiary',
    text: '[13:42:07.619] [AI]    step=4 llm_draft_wazuh: generated rule #100420 (status=draft)',
  },
  {
    id: 'term-5',
    tone: 'warning',
    text: '[13:42:08.002] [GATE]  step=5 human_gate_diff: workflow PAUSED awaiting operator inquiry approval...',
  },
];

export const INITIAL_SENSOR_LOGS: LogEntry[] = [
  {
    id: 'sensor-1',
    tone: 'default',
    text: '[SENSOR] wazuh.alert_stream connected to StackStorm trigger smartshield.wazuh_match (0 alerts matched yet — waiting for replay)',
  },
];

export const INITIAL_AUDIT_LOGS: LogEntry[] = [
  {
    id: 'audit-1',
    tone: 'default',
    text: '[AUDIT] 13:41:58 operator=abdo action=launch_loop scope=staging.el-bahdja-erp.dz tier=active-limited',
  },
];

export const INITIAL_FINDINGS: FindingRecord[] = [
  {
    id: 'FND-2026-014',
    mitreTechnique: 'T1190 · SQL Injection (/api/v1/orders)',
    proofStatus: 'CAUGHT (Alert #99412)',
    proofTone: 'secondary',
    recommendedAction: 'Parameterize order_id query in ERP backend',
    evidenceId: 'EVD-99412',
    severity: 'critical',
    asset: 'staging.el-bahdja-erp.dz/api/v1/orders',
  },
  {
    id: 'FND-2026-015',
    mitreTechnique: 'T1046 · Open Port 5432 (PostgreSQL)',
    proofStatus: 'RULE DRAFTED',
    proofTone: 'warning',
    recommendedAction: 'Restrict port 5432 to internal VPC subnet',
    severity: 'high',
    asset: 'staging.el-bahdja-erp.dz:5432',
  },
  {
    id: 'FND-2026-016',
    mitreTechnique: 'T1110 · SSH Password Brute Force',
    proofStatus: 'EXPOSED',
    proofTone: 'error',
    recommendedAction: 'Enable Suricata SSH threshold rule',
    severity: 'high',
    asset: 'staging.el-bahdja-erp.dz:22',
  },
];

export const INITIAL_WIZARD_DRAFT: GeneratedPackDraft = {
  packName: 'nuclei-scanner',
  toolCli: 'nuclei -u $TARGET -jsonl',
  sampleFile: 'nuclei_sqli.jsonl (18 KB)',
  riskTier: 'active-limited',
  team: 'RED',
  generationTime: '18.4s',
  approved: false,
  adapterPy: `from st2common.runners.base_action import Action
import json

class NucleiNormalizerAction(Action):
    def run(self, raw_jsonl_path, asset_id):
        findings = []
        with open(raw_jsonl_path, "r", encoding="utf-8") as f:
            for line in f:
                item = json.loads(line)
                findings.append({
                    "asset": asset_id,
                    "source_tool": "nuclei",
                    "severity": item.get("info", {}).get("severity", "medium"),
                    "mitre_technique": "T1190",
                    "status": "confirmed"
                })
        return (True, {"findings": findings})`,
  actionYaml: `name: "nuclei_scan"
pack: "nuclei-scanner"
runner_type: "python-script"
description: "Run Nuclei probe on authorized staging scope and normalize findings"
enabled: true
entry_point: "adapter.py"
parameters:
  raw_jsonl_path:
    type: "string"
    required: true
  asset_id:
    type: "string"
    required: true`,
  testSamplePy: `import json
from adapter import NucleiNormalizerAction

def test_parse_nuclei_jsonl(tmp_path):
    sample = tmp_path / "nuclei_sqli.jsonl"
    sample.write_text('{"template-id":"sqli-error","info":{"severity":"critical"}}\\n')
    action = NucleiNormalizerAction(config={})
    ok, result = action.run(str(sample), "staging.el-bahdja-erp.dz")
    assert ok is True
    assert len(result["findings"]) == 1

def test_mitre_entity_schema():
    expected_keys = {"asset", "source_tool", "severity", "mitre_technique", "status"}
    assert "mitre_technique" in expected_keys`,
  sampleJsonl: `{"template-id":"sqli-union-orders","info":{"name":"SQLi in order_id","severity":"critical","tags":["sqli","t1190"]},"matched-at":"https://staging.el-bahdja-erp.dz/api/v1/orders?order_id=1"}
{"template-id":"exposed-postgres-banner","info":{"name":"PostgreSQL 5432 Exposed","severity":"high","tags":["network","t1046"]},"matched-at":"staging.el-bahdja-erp.dz:5432"}`,
  sandboxSummary: '4/4 assertions passed in 0.42s',
  sandboxLogs: [
    {
      id: 'sbx-0',
      tone: 'default',
      text: '',
      promptPrefix: {
        userHost: 'sandbox@smartshield',
        path: '~/packs/nuclei-scanner',
        command: 'pytest test_sample_output.py -v',
      },
    },
    {
      id: 'sbx-1',
      tone: 'secondary',
      text: 'test_sample_output.py::test_parse_nuclei_jsonl PASSED [ 50%]',
    },
    {
      id: 'sbx-2',
      tone: 'secondary',
      text: 'test_sample_output.py::test_mitre_entity_schema PASSED [100%]',
    },
    {
      id: 'sbx-3',
      tone: 'default',
      text: '[SANDBOX] Untrusted input check: zero shell=True or eval() calls detected in adapter.py.',
    },
  ],
};

export const INITIAL_COPILOT_MESSAGES: Record<WorkbenchView, CopilotMessage[]> = {
  audit: [
    {
      id: 'audit-u1',
      role: 'user',
      authorLabel: 'Operator · 13:42',
      body: 'Draft a Wazuh rule for the SQLMap UNION finding on /api/v1/orders without triggering false positives on normal order IDs.',
    },
    {
      id: 'audit-a1',
      role: 'assistant',
      authorLabel: 'Copilot · Rule #100420',
      badgeText: 'Syntax Valid',
      badgeTone: 'secondary',
      body: 'I scoped rule #100420 to parent SID 31100 (web access logs) and anchored it to /api/v1/orders with case-insensitive PCRE2 matching for UNION SELECT and SLEEP payloads.',
      callout: 'Next: Click Approve & Replay Attack to deploy this rule and verify Step 7 catch.',
    },
  ],
  wizard: [
    {
      id: 'wizard-a1',
      role: 'assistant',
      authorLabel: 'Copilot · Security Review',
      body: 'Generated NucleiNormalizerAction using strict json.loads() parsing. Untrusted sample strings are never passed to a shell.',
      callout: 'Ready for human sign-off. Click Approve Pack into Library to register with StackStorm.',
    },
  ],
  resume: [
    {
      id: 'resume-a1',
      role: 'assistant',
      authorLabel: 'Plain-Language CEO Takeaway',
      body: 'Your staging ERP now detects SQL injection attacks in under 2 seconds with cryptographic replay proof. Next priority: close public access to database port 5432.',
    },
  ],
  arsenal: [
    {
      id: 'arsenal-a1',
      role: 'assistant',
      authorLabel: 'Recommended MVP Starter',
      body: 'For the SQL injection closed loop on el-bahdja-erp.dz, pair sqlmap-pack (Red) with wazuh-sensor (Blue). Need another scanner? Open the Add Any Tool Wizard.',
    },
  ],
};

export const WAZUH_RULE_V1 = [
  { line: 12, text: '  <group name="smartshield,sqli,t1190,">', added: false },
  { line: 13, text: '+   <rule id="100420" level="12">', added: true },
  { line: 14, text: '+     <if_sid>31100</if_sid>', added: true },
  { line: 15, text: '+     <url>/api/v1/orders</url>', added: true },
  { line: 16, text: '+     <pcre2>(?i)(union\\s+select|information_schema|sleep\\(\\d+\\))</pcre2>', added: true },
  { line: 17, text: '+     <description>SmartShield: SQLi UNION probe detected (T1190)</description>', added: true },
  { line: 18, text: '+     <mitre><id>T1190</id></mitre>', added: true },
  { line: 19, text: '+   </rule>', added: true },
  { line: 20, text: '  </group>', added: false },
];

export const WAZUH_RULE_V2 = [
  { line: 12, text: '  <group name="smartshield,sqli,t1190,">', added: false },
  { line: 13, text: '+   <rule id="100420" level="12">', added: true },
  { line: 14, text: '+     <if_sid>31100</if_sid>', added: true },
  { line: 15, text: '+     <url>^/api/v1/orders\\b</url>', added: true },
  { line: 16, text: '+     <pcre2>(?i)(?:\\border_id=[^&]*?(?:union(?:\\s+all)?\\s+select|information_schema|sleep\\(\\d+\\)|benchmark\\())</pcre2>', added: true },
  { line: 17, text: '+     <description>SmartShield: Strict SQLi parameter probe on order_id (T1190)</description>', added: true },
  { line: 18, text: '+     <mitre><id>T1190</id></mitre>', added: true },
  { line: 19, text: '+   </rule>', added: true },
  { line: 20, text: '  </group>', added: false },
];

export const ORQUESTA_YAML_CONTENT = `version: 1.0
description: SmartShield 7-step closed-loop SQLi verification
input:
  - target_url
  - auth_token
tasks:
  check_scope:
    action: smartshield.verify_allowlist target=<% ctx().target_url %>
    next:
      - when: <% succeeded() %>
        do: run_sqlmap_probe
  run_sqlmap_probe:
    action: sqlmap.scan url=<% ctx().target_url %> risk_tier=active-limited
    next:
      - when: <% succeeded() %>
        do: normalize_finding
  normalize_finding:
    action: smartshield.normalize_finding source=sqlmap
    next:
      - when: <% succeeded() %>
        do: llm_draft_wazuh
  llm_draft_wazuh:
    action: smartshield.draft_wazuh_rule finding_id=<% result().id %>
    next:
      - when: <% succeeded() %>
        do: human_gate_approval
  human_gate_approval:
    action: core.ask
    input:
      schema:
        type: object
        properties:
          approved: { type: boolean }
    next:
      - when: <% succeeded() and result().result.approved %>
        do: replay_sqli_attack
  replay_sqli_attack:
    action: sqlmap.replay finding_id=FND-2026-014
    next:
      - when: <% succeeded() %>
        do: verify_wazuh_catch
  verify_wazuh_catch:
    action: wazuh.assert_alert rule_id=100420 timeout=10s`;

export const FINDING_JSON_CONTENT = `{
  "finding_id": "FND-2026-014",
  "scope": "staging.el-bahdja-erp.dz",
  "authorization_ref": "Auth #DZ-2026-089",
  "source_tool": "sqlmap-pack v1.4.2",
  "mitre_attack": {
    "tactic": "Initial Access",
    "technique_id": "T1190",
    "technique_name": "Exploit Public-Facing Application"
  },
  "target": {
    "endpoint": "/api/v1/orders",
    "parameter": "order_id",
    "payload_type": "UNION-based SQL Injection"
  },
  "severity": "critical",
  "status": "confirmed",
  "draft_rule_id": "100420"
}`;
