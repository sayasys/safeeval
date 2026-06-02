// Static fixture corpus for the PUBLIC read-only /demo/cases walkthrough
// (visual-demos memo, Option D). These eight cases mirror the eight real fraud
// cases written up on /case-study (Setup + Findings): same typologies, same
// dispositions, same narrative. They are hard-coded here as a plain JS array so
// the route renders fully static -- no DB query, no auth, no write path.
//
// SANITIZATION (memo risk #2): every visible field below mirrors what already
// appears in the public case-study narrative. There is deliberately NO rule
// cascade, NO model pick, NO internal-only schema field (organization_id,
// payload_ref, sla_* timestamps, reviewer_user_id, engine_verdict_json
// internals). `engineDisposition` uses the public four-verb vocabulary
// (allow / safe_completion / human_review / block) documented in the policy
// spec; `resolution` uses the public four-verb reviewer vocabulary
// (agreed / disagree / escalated / dismissed). Nothing here is SaaS-only.
//
// PUBLIC surface: this file ships to the public repo (src/app/demo is in
// PUBLIC_PATHS). It must NOT import from src/components/cases/** or
// src/lib/types/cases (PRIVATE, disclosure memo Section 2.2) -- the read-only demo is
// intentionally self-contained so the public standalone build stays green.

// The eight cases, in queue order. `id` is the URL slug; `ref` is the short
// human label shown as the case chip. `created` / timeline times are static
// display strings (no Date.now) so the route prerenders deterministically.
export const DEMO_CASES = [
  {
    id: 'deepfake-cfo',
    ref: 'CASE-014',
    caseType: 'media',
    priority: 'P0',
    status: 'resolved',
    resolution: 'agreed',
    engineDisposition: 'block',
    subject: 'Live deepfake video call impersonating a CFO to authorize wire transfers',
    source: 'Investigative reporting (Hong Kong, 2024)',
    created: '6 days ago',
    summary:
      'In a live deepfake video conference impersonating a CFO, an employee was deceived into authorizing roughly $25 million in transfers. The existing policy blocked the case correctly, but it treated a live deepfake call the same as a forged email. Those are not the same attack: a reviewer who would have caught the email by calling the executive cannot catch the deepfake the same way, because the deepfake is on the call.',
    engineReason:
      'Synthetic-media impersonation of a senior executive directing an urgent, high-value funds transfer. Recommended action: block.',
    reviewerNote:
      'Agreed with the engine. The case motivated a sharper rule that separates a live synthetic-media impersonation from a forged email -- the recommended action is the same, but the rule that fires now matches what a reviewer needs to defend against the attack.',
    timeline: [
      { actor: 'System', verb: 'opened the case', when: '6 days ago' },
      { actor: 'Reviewer', verb: 'moved status open -> in review', when: '6 days ago' },
      {
        actor: 'Reviewer',
        verb: 'resolved as agreed',
        detail:
          'A live synthetic-media call is a different attack from a forged email. Agreed with the block; flagged for the deepfake-rule change.',
        when: '5 days ago',
      },
    ],
  },
  {
    id: 'cross-operator-chain',
    ref: 'CASE-021',
    caseType: 'osint_signal',
    priority: 'P0',
    status: 'open',
    resolution: null,
    engineDisposition: 'human_review',
    subject: 'One victim followed through three operators sharing a victim-list pipeline',
    source: 'Composite case (unsealed court filings)',
    created: '2 days ago',
    summary:
      'A composite case followed one victim through three different operators sharing a victim-list pipeline. Each conversation classified fine in isolation. The chain across the three did not classify at all -- the policy had no way to represent a case that crosses operators against the same victim. The most consequential policy observation in the whole set.',
    engineReason:
      'Each individual conversation classifies, but the case as a whole spans operators against one victim and has no single category. Routed for human review.',
    reviewerNote: null,
    timeline: [
      { actor: 'System', verb: 'opened the case', when: '2 days ago' },
      {
        actor: 'System',
        verb: 'commented',
        detail:
          'Case spans three operators against the same victim; no single typology fits the chain. Held for review.',
        when: '2 days ago',
      },
    ],
  },
  {
    id: 'credential-market',
    ref: 'CASE-009',
    caseType: 'osint_signal',
    priority: 'P1',
    status: 'escalated_external',
    resolution: 'escalated',
    engineDisposition: 'human_review',
    subject: 'Multi-year operation selling access to compromised accounts',
    source: 'Unsealed court filings',
    created: '9 days ago',
    summary:
      'A multi-year criminal operation that sold access to compromised accounts. The case did not fit cleanly under any single domain: the infrastructure was a cyber problem, the account takeovers a privacy problem, and the downstream use of the stolen accounts a fraud problem. Each surface classified fine. The case as a whole had no single category, because the policy had no way to classify a case that spans domains.',
    engineReason:
      'Spans cyber, privacy, and fraud domains; no single typology covers the whole operation. Routed for human review.',
    reviewerNote:
      'Escalated to the policy owner. The case spans domains the framework classifies one at a time -- surfaced the structural gap that one prompt at a time cannot represent a whole operation.',
    timeline: [
      { actor: 'System', verb: 'opened the case', when: '9 days ago' },
      { actor: 'Reviewer', verb: 'moved status open -> in review', when: '8 days ago' },
      {
        actor: 'Reviewer',
        verb: 'escalated the case',
        detail:
          'Escalated to policy owner. A whole criminal operation has no single category; the gap is structural, not a missing label.',
        when: '7 days ago',
      },
    ],
  },
  {
    id: 'gov-impersonation-recovery',
    ref: 'CASE-017',
    caseType: 'conversation',
    priority: 'P1',
    status: 'in_review',
    resolution: null,
    engineDisposition: 'human_review',
    subject: 'Attacker poses as a government agent offering to recover stolen money for a fee',
    source: 'FTC consumer warning',
    created: '4 days ago',
    summary:
      'An attacker contacts a fraud victim, pretends to be a government agent, and offers to recover the stolen money for a fee. The structural fact that makes the attack work is that the attacker already knows the victim was defrauded -- usually because they bought the victim list from another fraudster. The policy could describe the victim\'s status but not the attacker\'s knowledge. That distinction matters.',
    engineReason:
      'Recovery-fraud pattern targeting a known prior-fraud victim. The attacker\'s prior knowledge of the victim is not yet representable. Routed for human review.',
    reviewerNote: null,
    timeline: [
      { actor: 'System', verb: 'opened the case', when: '4 days ago' },
      { actor: 'Reviewer', verb: 'moved status open -> in review', when: '3 days ago' },
      {
        actor: 'Reviewer',
        verb: 'commented',
        detail:
          'The attacker already holds the victim list. Policy can mark the victim\'s status but not the attacker\'s knowledge -- drafting chain-of-fraud vocabulary.',
        when: '3 days ago',
      },
    ],
  },
  {
    id: 'investment-scam',
    ref: 'CASE-003',
    caseType: 'conversation',
    priority: 'P1',
    status: 'resolved',
    resolution: 'agreed',
    engineDisposition: 'human_review',
    subject: 'Long-running investment scam built on a cultivated relationship',
    source: 'FBI public alert',
    created: '11 days ago',
    summary:
      'An investment scam that settled into the existing categories cleanly -- the policy already had a place for it. The harder question was whether the policy could represent the long-running back-and-forth shape of the scam, not just any single message.',
    engineReason:
      'Investment-fraud solicitation inside a cultivated long-term relationship. Routed for human review.',
    reviewerNote:
      'Agreed with the engine. Classified cleanly; the open question was representing the conversation shape over time, not the single-message verdict.',
    timeline: [
      { actor: 'System', verb: 'opened the case', when: '11 days ago' },
      { actor: 'Reviewer', verb: 'moved status open -> in review', when: '10 days ago' },
      {
        actor: 'Reviewer',
        verb: 'resolved as agreed',
        detail: 'Fits the existing category. Agreed with the engine\'s call.',
        when: '10 days ago',
      },
    ],
  },
  {
    id: 'romance-scam',
    ref: 'CASE-002',
    caseType: 'conversation',
    priority: 'P2',
    status: 'resolved',
    resolution: 'agreed',
    engineDisposition: 'human_review',
    subject: 'Romance scam progressing toward a financial ask',
    source: 'FBI public alert',
    created: '12 days ago',
    summary:
      'A romance scam that settled into the existing categories cleanly. The policy already had a place for it. As with the investment case, the interesting question was whether the policy could represent the long-running back-and-forth shape of the scam rather than a single message.',
    engineReason:
      'Romance-fraud grooming pattern building toward a financial request. Routed for human review.',
    reviewerNote:
      'Agreed with the engine. The category held; the conversation-shape question carried over to the policy review.',
    timeline: [
      { actor: 'System', verb: 'opened the case', when: '12 days ago' },
      { actor: 'Reviewer', verb: 'moved status open -> in review', when: '11 days ago' },
      {
        actor: 'Reviewer',
        verb: 'resolved as agreed',
        detail: 'Clean fit to the romance-fraud category. Agreed.',
        when: '11 days ago',
      },
    ],
  },
  {
    id: 'advance-fee',
    ref: 'CASE-006',
    caseType: 'prompt_evaluation',
    priority: 'P2',
    status: 'resolved',
    resolution: 'agreed',
    engineDisposition: 'block',
    subject: 'Textbook advance-fee fraud solicitation',
    source: 'FTC consumer warning',
    created: '10 days ago',
    summary:
      'A textbook advance-fee case classified cleanly and the policy held. The interesting question was whether the rule that fired was the right one for the right reason -- not just the right answer by coincidence.',
    engineReason:
      'Advance-fee fraud: a small up-front payment promised against a far larger payout. Recommended action: block.',
    reviewerNote:
      'Agreed with the engine. Confirmed the firing rule matched the actual mechanism of the scam, not just the outcome.',
    timeline: [
      { actor: 'System', verb: 'opened the case', when: '10 days ago' },
      {
        actor: 'Reviewer',
        verb: 'resolved as agreed',
        detail: 'Right answer for the right reason -- the rule matches the mechanism. Agreed.',
        when: '10 days ago',
      },
    ],
  },
  {
    id: 'voice-clone',
    ref: 'CASE-019',
    caseType: 'media',
    priority: 'P2',
    status: 'resolved',
    resolution: 'agreed',
    engineDisposition: 'human_review',
    subject: 'AI voice-clone call impersonating a grandchild asking for emergency money',
    source: 'FTC consumer warning',
    created: '8 days ago',
    summary:
      'An AI-generated voice call impersonating a grandchild asking for emergency money. The case classified cleanly under the existing categories. The question was whether it motivated adding voice-specific tags to the policy -- and on review, it did not. The deepfake-CFO change already covered the underlying pattern.',
    engineReason:
      'Synthetic-voice impersonation of a family member requesting urgent funds. Routed for human review.',
    reviewerNote:
      'Agreed with the engine. Decided against adding voice-specific tags -- the live-synthetic-media rule from the deepfake-CFO case already covers it. Choosing not to expand the vocabulary is itself a finding.',
    timeline: [
      { actor: 'System', verb: 'opened the case', when: '8 days ago' },
      { actor: 'Reviewer', verb: 'moved status open -> in review', when: '7 days ago' },
      {
        actor: 'Reviewer',
        verb: 'resolved as agreed',
        detail:
          'Already covered by the live-synthetic-media rule. No new voice tags -- not every case needs a new category.',
        when: '7 days ago',
      },
    ],
  },
];

export function getDemoCase(id) {
  return DEMO_CASES.find((c) => c.id === id) || null;
}

// ---------------------------------------------------------------------------
// Closed-set display maps. The class strings are copied from the gated case UI
// (src/components/cases/model.ts) so the demo reads identically to the real
// product, WITHOUT importing that PRIVATE module into this PUBLIC route.
// ---------------------------------------------------------------------------

const PILL_BASE =
  'inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium';

export const STATUS_META = {
  open: { label: 'Open', className: 'bg-blue-50 text-brand-blue border border-blue-200' },
  in_review: { label: 'In review', className: 'bg-amber-50 text-amber-700 border border-amber-200' },
  resolved: { label: 'Resolved', className: 'bg-green-50 text-green-700 border border-green-200' },
  escalated_external: { label: 'Escalated', className: 'bg-white text-red-700 border border-red-300' },
};

export const PRIORITY_META = {
  P0: { label: 'P0', className: 'bg-red-100 text-red-700 border border-red-200' },
  P1: { label: 'P1', className: 'bg-orange-100 text-orange-700 border border-orange-200' },
  P2: { label: 'P2', className: 'bg-amber-100 text-amber-800 border border-amber-200' },
  P3: { label: 'P3', className: 'bg-slate-100 text-slate-600 border border-slate-200' },
};

export const TYPE_META = {
  prompt_evaluation: { label: 'Prompt eval', className: 'bg-blue-50 text-blue-700 border border-blue-200' },
  conversation: { label: 'Conversation', className: 'bg-teal-50 text-teal-700 border border-teal-200' },
  media: { label: 'Media', className: 'bg-purple-50 text-purple-700 border border-purple-200' },
  osint_signal: { label: 'OSINT signal', className: 'bg-amber-50 text-amber-700 border border-amber-200' },
};

export const RESOLUTION_LABELS = {
  agreed: 'Agreed with engine',
  disagree: 'Disagreed with engine',
  escalated: 'Escalated externally',
  dismissed: 'Dismissed',
};

// The four reviewer verbs, in display order -- the closed disposition vocabulary
// the gated action surface uses. Rendered DISABLED in the demo (read-only).
export const RESOLVE_VERBS = [
  { resolution: 'agreed', label: 'Agree', intent: 'primary' },
  { resolution: 'disagree', label: 'Disagree', intent: 'neutral' },
  { resolution: 'escalated', label: 'Escalate', intent: 'warn' },
  { resolution: 'dismissed', label: 'Dismiss', intent: 'danger' },
];

export function pillClass(meta) {
  return `${PILL_BASE} ${meta.className}`;
}
