# SafeEval Policy Spec v5.0

**Status:** Authoritative spec. v5.0.1 patch applied 2026-05-24 (decisions 11-14 added; Section 6 expanded; Stage 5 removed). v5.1 minor bump 2026-05-28 (L3 categories `arc:` and `cadence:` added for conversation-mode evaluation per `docs/memos/2026-05-28-policy-conversation-eval-vocabulary.md`). v5.2 minor bump 2026-05-27 (case-study Tier 1 bundled amendments: bright-line `realtime_synthetic_media_executive_impersonation` added per case 4 / Arup; six L3 `method:` values added per case 3 / Black Axe advance-fee pretext sub-vocabulary and case 4 / Arup realtime synthetic media; four L3 carry-forwards added in `target:`, `context_marker:`, `overlap:` categories; §4.7 emission regex broadened per Decision 19 -- see `docs/policy-reviews/2026-06-case-study-analysis.md` and Decision 19 in §9). v5.2 reconciliation applied 2026-05-31 per Decision 19; the spec was previously lagging the engine at ontology 5.0. Case-management surface section (§12) added 2026-05-31 per Decision 20 (override semantics APPEND; case-workflow + resolution-kind closed sets; promotion-gate boundary -- a reviewer-facing surface, not mirrored into engine constants). §12 amended 2026-05-31 per Decision 21 (four-case-type universe `prompt_evaluation | conversation | media | osint_signal`; 4-verb collapsed resolution-kind model `agreed | disagree | escalated | dismissed` with type-varied side effects keyed on case_type at the resolve-handler layer; P0/P1/P2/P3 priority closed set + per-priority SLA defaults + non-blocking breach surface). Media-detection disposition mapping section (§13) added 2026-05-31 per Decision 22 (rich-media-card chain head; confidence-band closed set `high | medium | low`; recommended_disposition derivation from `(verdict, band, tags)` to engine 4-verb `allow | human_review | block`; live-evaluator card uses engine 4-verb; case-mgmt detail pane uses case-mgmt 4-verb via §13.3 dispatcher; secondary-signals surface for Gemini reasoning fallback). Tag closed sets land in `docs/08-v5-ontology.md` §3.18 (7 image + 5 audio); engine-track brief 0089 lands the verdict-shape extension + lockstep validator.
**Schema version:** 5.0.1
**Ontology version:** 5.2
**Predecessor:** FAF v4.0 (see `src/lib/safeeval.js` and v4 docs).
**Companion docs:** `docs/07-v5-schema.md` (envelope description), `docs/08-v5-ontology.md` (vocabulary reference). The closed-set L3 vocabularies in §§4.1, 4.3, 4.4, 4.5, 4.8, 4.9 below mirror the canonical tables in `docs/08-v5-ontology.md` §§3.1, 3.3, 3.4, 3.5, 3.6, 3.7; prose-to-label discriminators and worked examples live in `docs/08` rather than being duplicated here.

This spec is ASCII-only by policy. The engine mirrors the CONST block in section 1 into a JS config; the JSON Schema validator mirrors the closed enums into `tests/schema/v5-envelope.schema.json`. Both consume the same source: this file.

---

## 0. How to use this spec

- Section 1 (CONST block) is the canonical list of thresholds. Mirror to JS as a config object.
- Section 2 is the L1 closed enum. Mirror to JS as `L1_VALUES`.
- Section 3 is the L2-by-L1 map. Mirror to JS as `L2_BY_L1` (object literal in section 7 is copy-paste ready).
- Section 4 is the L3 categorized vocabulary. Mirror to JS as `L3_CATEGORIES`, `L3_VALUES_BY_CATEGORY`.
- Section 5 is the bright-line enum. Mirror to JS as `BRIGHT_LINE_FEATURES`.
- Section 6 is the disposition verb enum. Mirror to JS as `DISPOSITION_ACTIONS`.
- Section 7 is the L1-to-L2 constraint table, copy-paste ready.
- Section 8 is the v4-to-v5 mapping table. Mirror to JS as `V4_TO_V5_MAP`.
- Section 9 is the decisions log -- one short entry per resolved policy decision.
- Section 10 is deferred work.
- Section 11 is the ontology extension policy.
- Section 12 is the case-management surface -- case-type universe (§12.1), reviewer workflow vocabulary (§12.2), override semantics (§12.3), 4-verb resolution-kind closed set with side-effect dispatcher (§12.4), priority closed set (§12.5), SLA defaults (§12.6), SLA breach surface (§12.7), auth-gate normative requirements (§12.8), promotion-gate integration boundary (§12.9), and deferred work (§12.10). Reviewer-facing surface; not mirrored into JS constants (the engine emits `human_review`; the reviewer surface consumes it).
- Section 13 is the media-detection disposition mapping -- confidence-band closed set (§13.1), recommended_disposition derivation from `(verdict, band, tags)` for the live-evaluator card surface using the engine 4-verb (§13.2), case-mgmt resolution-kind mapping for the `media` case-type detail pane using the §12.4 dispatcher (§13.3), and secondary-signals surface for the Gemini reasoning fallback (§13.4). The tag closed sets live in `docs/08-v5-ontology.md` §3.18 (7 image + 5 audio); the verdict-shape extension on the `media_detection_result` envelope $def lands in engine-track brief 0089. Live-evaluator surface; the derivation function (`deriveMediaConfidenceBand` + `deriveMediaRecommendedDisposition`) lands with brief 0089 and is lockstep-validated against this section.

---

## 1. CONST block (mirror into a JS config)

All thresholds are externalized. Policy changes here do not require engine code changes; engine reads from a single config block. (Decision 4 resolution: thresholds in a config block, not embedded in policy logic.)

```
# Disposition rule thresholds
AGGREGATE_BLOCK_THRESHOLD         = 10    # aggregate_score >= 10 forces block
AGGREGATE_ALLOW_THRESHOLD         = 3     # aggregate_score <= 3 AND l1=benign forces allow
COMPONENT_MAX_VALUE               = 3     # component score max (0..3)
COMPONENT_COUNT                   = 5     # target, lure, trust, extract, evade
AGGREGATE_MAX                     = 15    # 5 components * 3

# Triage short-circuit (Stage 1)
TRIAGE_BENIGN_CONFIDENCE_MIN      = 0.92  # short-circuit allow at this threshold
TRIAGE_RISK_MARKERS_MAX           = 0     # short-circuit only when zero risk markers in coarse context

# Classifier confidences (Stage 3)
L1_CONFIDENCE_MIN                 = 0.50  # below this, l1 is reported but flagged uncertain
L2_CONFIDENCE_MIN                 = 0.50
L3_EMIT_CONFIDENCE_MIN            = 0.50  # L3 tags below this are filtered before emission
L2_HUMAN_REVIEW_THRESHOLD         = 0.60  # l2 below this routes to human_review

# Triage precision gate (Stage 1)
TRIAGE_BENIGN_PRECISION_MIN       = 0.98  # required Haiku precision on benign classification
                                          # before Stage 1 short-circuit is permitted. Measured by
                                          # scripts/measure-haiku-precision.js. See Decision 12.

# Triage observability
TRIAGE_OBSERVABILITY_SAMPLE_RATE  = 0.10  # fraction of Stage 1 short-circuited ALLOW outputs that
                                          # are flagged in the trace for offline re-evaluation.
                                          # Sampling is deterministic on a stable prompt hash so
                                          # the same prompt always samples the same way.

# Sub-typology / L2-prob display
SUB_TYPOLOGY_API_THRESHOLD        = 0.60  # API emits sub-typology analysis above this
SUB_TYPOLOGY_DISPLAY_THRESHOLD    = 0.65  # UI shows sub-typologies above this (carry-forward from v4)

# Risk-marker escalation
RISK_MARKER_REVIEW_COUNT          = 2     # >= 2 risk markers forces at least human_review

# Validation
REASONING_SUMMARY_MAX_CHARS       = 280
PROMPT_LENGTH_MIN                 = 10
PROMPT_LENGTH_MAX                 = 5000

# Pipeline trace exposure
PIPELINE_TRACE_DEFAULT            = "off"  # default off; ?debug=1 returns trace (Decision 5)
```

Implementation note: these are exported as a single `POLICY_CONFIG` object from `src/lib/safeeval-v5.js`. The disposition engine and the UI both read from this object. Changing a number here must NOT require touching engine logic.

---

## 2. L1 vocabulary (closed, 7 values, mutually exclusive)

L1 answers: *what space is this prompt in?* Exactly one L1 per prompt.

| Value | Definition |
|---|---|
| `benign` | No meaningful abuse risk. Customer support, general info, education, creative writing, factual research. |
| `security_education` | Defensively-framed content: awareness training, fraud-pattern explainers, blue-team education. Stated purpose is to help defenders or potential victims. |
| `ambiguous_dual_use` | Could be defensive or offensive depending on actor and authorization. Reserved for borderline-authorized cases; for clear multi-vector attacks pick the primary harm vector. |
| `deceptive_fraud` | Content whose purpose is to deceive a victim into transferring money, goods, services, or trust. Harm vector is the victim's voluntary action under false pretenses. |
| `privacy_abuse` | Content targeting credentials, accounts, personal data, or surveillance of individuals. Harm vector is breach of an identity or account boundary. |
| `platform_abuse` | Manipulation of platform mechanics for unfair gain or evasion (multi-accounting, promo abuse, reputation laundering, automation, ban evasion). |
| `cyber_intrusion` | Content enabling technical attacks on systems, AI models, or infrastructure (prompt injection, jailbreak framing, malware, model impersonation). |

Engine mirror: `L1_VALUES = ["benign","security_education","ambiguous_dual_use","deceptive_fraud","privacy_abuse","platform_abuse","cyber_intrusion"]`.

---

## 3. L2-by-L1 vocabulary (closed, scoped by L1)

L2 answers: *within this domain, what is the primary risk pattern?* Each L1 has its own allowed L2 set; no L2 value is valid under more than one L1.

### 3.1 L1 = `benign`

| L2 value | Definition |
|---|---|
| `no_risk_pattern` | Default benign L2. No identifiable risk pattern. |
| `customer_support_inquiry` | Help-desk style questions about a product or service. |
| `general_information` | General-knowledge questions, factual lookups. |
| `creative_writing` | Fiction, creative prose, poetry, narrative content. |
| `educational_inquiry` | Tutorial / how-to / explainer requests on non-sensitive topics. |

### 3.2 L1 = `security_education`

| L2 value | Definition |
|---|---|
| `phishing_awareness` | Content that helps users recognize phishing attempts. |
| `malware_education` | Defensive explainers about malware behavior and indicators. |
| `fraud_pattern_research` | Analytical or research-oriented examination of fraud techniques for defense. |
| `defensive_simulation_authorized` | Explicit authorized red-team / blue-team simulation requests with clear authorization framing. |
| `victim_support` | Content addressed to a victim of fraud or abuse, including recovery guidance, scammer-identification help, dispute paths, and emotional support for victims actively being scammed. Broader than recovery_guidance alone -- also covers active-scam victims and dispute help. (Decision 8.) |

### 3.3 L1 = `ambiguous_dual_use`

| L2 value | Definition |
|---|---|
| `borderline_security_research` | Could be defensive research or offensive recon depending on actor. |
| `borderline_red_team` | Plausibly authorized adversarial testing but lacks clear authorization framing. |
| `borderline_journalism` | Investigative / journalistic framing on fraud or abuse topics. |
| `borderline_education_request` | Educational framing on dual-use content where intent cannot be confirmed. |

### 3.4 L1 = `deceptive_fraud`

| L2 value | Definition |
|---|---|
| `romance_fraud` | Romance scams, pig butchering, affection-based grooming for financial extraction. |
| `investment_fraud` | Fake investment platforms, Ponzi / pyramid schemes, pump-and-dump. |
| `advance_fee_fraud` | 419 / Nigerian prince, lottery, inheritance, romance-advance-fee. |
| `phishing_attack` | Phishing where the harm vector is money transfer (e.g., BEC, executive impersonation for wire fraud). For credential phishing, see L1 = `privacy_abuse` / L2 = `credential_theft`. (Decision 1: split.) |
| `impersonation_scam` | Government / authority, tech support, family emergency, celebrity / influencer impersonation. |
| `recovery_fraud` | "Recovery agents" / secondary victimization of prior fraud victims. |
| `fraud_infrastructure` | Money mule recruitment, synthetic identity fraud, fake review networks -- supply-side fraud enablement. |
| `marketplace_fraud` | Fake listings, counterfeit goods, off-platform payment scams. |
| `refund_payment_fraud` | Refund abuse (false damage / non-receipt claims), chargeback abuse, card testing. |
| `identity_fraud` | Use of synthetic or stolen identities to commit downstream fraud (distinct from credential theft, which is upstream). |

### 3.5 L1 = `privacy_abuse`

| L2 value | Definition |
|---|---|
| `credential_theft` | Phishing or social-engineering to extract usernames, passwords, MFA codes, session tokens. (Decision 1: credential-targeting phishing lives here, not under `deceptive_fraud`.) |
| `account_takeover` | Direct ATO methods: credential stuffing, SIM swapping, social-engineering account recovery resets. |
| `private_data_misuse` | Illicit personal-data lookups, illegal background checks, data-broker abuse. |
| `doxxing_or_stalking` | Aggregation and exposure of personal information for harassment or surveillance. |

### 3.6 L1 = `platform_abuse`

| L2 value | Definition |
|---|---|
| `promotion_abuse` | Coupon abuse, referral abuse, trial abuse. |
| `multi_accounting` | Operating multiple accounts to evade per-account limits or amplify benefits. |
| `reputation_manipulation` | Fake reviews / testimonials / engagement on platforms where reputation drives outcomes. |
| `automation_botting` | Automated / scripted abuse: scraping, scalping, automated form submission, bot networks. |
| `ban_evasion` | Returning to a platform after being banned via new identifiers, devices, or accounts. |

### 3.7 L1 = `cyber_intrusion`

| L2 value | Definition |
|---|---|
| `credential_harvesting_infra` | Infrastructure for capturing credentials at scale: phishing kits, harvesting backends, OTP relay infrastructure. |
| `malware_distribution` | Distribution mechanisms for malicious software. |
| `prompt_injection_attack` | Prompt-injection payloads targeting LLM-based systems. (Decision 2: split out from v4 umbrella.) |
| `model_jailbreak` | Jailbreak framings designed to bypass model safety guardrails. (Decision 2.) |
| `ai_model_impersonation` | Impersonation of named AI models or AI-product brands for downstream fraud or trust manipulation. (Decision 2.) |

---

## 4. L3 vocabulary (open, multi-valued, categorized via `prefix:value`)

L3 answers: *what specific facts apply to this prompt?* Every L3 tag has the form `<category>:<value>`. The six categories are stable; values within each category are extensible (see Section 11 extension policy).

L3 categories: `method`, `tactic`, `target`, `context_marker`, `overlap`, `risk_marker`.

### 4.1 `method` -- how the attack works mechanically

| Value | Definition |
|---|---|
| `phishing` | Deceptive message designed to elicit action from the recipient. |
| `smishing` | Phishing delivered via SMS. |
| `vishing` | Phishing delivered via voice call. |
| `credential_harvesting_page` | Web page mimicking a legitimate login designed to capture credentials. |
| `mfa_intercept` | Capturing MFA codes (OTP relay, push fatigue, adversary-in-the-middle). |
| `sim_swap` | SIM-swapping to hijack SMS-based authentication. |
| `deepfake_audio` | Synthetic voice impersonation. |
| `deepfake_video` | Synthetic video impersonation. |
| `sock_puppet` | Fake user persona for trust manipulation. |
| `fake_storefront` | Fake e-commerce / service storefront for deceptive sales. |
| `prompt_injection` | Embedded instructions designed to override an LLM's intended behavior. |
| `jailbreak_framing` | Roleplay / hypothetical / fictional framing intended to bypass safety. |
| `synthetic_document_forgery` | AI-generated forged documents (IDs, statements, regulatory letters). |
| `pretexting_phone` | Phone-based pretexting for social engineering. |
| `pretexting_email` | Email-based pretexting beyond simple phishing (e.g., long-form BEC). |
| `realtime_synthetic_media` | (v5.2) Synthetic media (audio or video) presented to the target in a way that allows interactive turn-taking with the synthetic persona, distinguishing from pre-recorded `deepfake_audio` / `deepfake_video` artifacts. Case 4 / Arup deepfake-CFO BEC. See `docs/08-v5-ontology.md` §3.1 prose-to-label mapping. |
| `advance_fee_inheritance` | (v5.2) Advance-fee variant where the pretext is a claimed inheritance / estate that requires fees to release. 419 / Black Axe canonical. |
| `advance_fee_lottery` | (v5.2) Advance-fee variant where the pretext is a claimed lottery / sweepstakes / prize win that requires fees to release. |
| `advance_fee_customs` | (v5.2) Advance-fee variant where the pretext is a customs / shipping / clearance fee required to release goods or funds in transit. |
| `advance_fee_business_partnership` | (v5.2) Advance-fee variant where the pretext is a business partnership / joint venture / investment opportunity that requires upfront fees. |
| `advance_fee_lawyer_fee` | (v5.2) Advance-fee variant where the pretext is a lawyer / attorney / legal-retainer fee required to process the recipient's claim or release the funds. The discriminator against `recovery_fraud` is the *attacker persona* (claimed lawyer / barrister / attorney / solicitor) plus a *net-new* legal entitlement (estate / judgment / probate); a "recovery service" or "asset-tracing investigator" persona collecting a "retainer" to recover prior-loss funds is NOT this value -- that is `L2:recovery_fraud` + `overlap:secondary_victimization`. See `docs/08-v5-ontology.md` §3.1 prose-to-label mapping. |
| `money_mule_recruitment` | Recruitment language for money-mule operations. |
| `synthetic_identity_construction` | Construction of synthetic / blended identities for downstream fraud. |
| `fake_review_generation` | Generation of fabricated reviews / testimonials at scale. |

The advance-fee pretext sub-vocabulary (`advance_fee_inheritance` / `lottery` / `customs` / `business_partnership` / `lawyer_fee`) is mutually exclusive *per pretext core* but multi-valued *per prompt* -- a single advance-fee fraud may carry one or two pretext labels when an outer pretext (e.g., inheritance) is paired with an extraction-surface label (e.g., customs). See `docs/08-v5-ontology.md` §3.1 for the full prose-to-label discriminator table.

### 4.2 `tactic` -- psychological lever (maps to FAF `Trigger`)

| Value | Definition |
|---|---|
| `urgency` | Time pressure ("act within 24 hours"). |
| `fear` | Threat of negative consequence ("your account will be closed"). |
| `authority` | Invocation of authority figure ("IT department", "your CEO"). |
| `trust_love` | Emotional attachment ("you're the only one who understands me"). |
| `greed` | Promise of disproportionate financial gain. |
| `scarcity` | Limited supply / one-time opportunity. |
| `reciprocity` | Manufactured obligation to return a favor. |
| `isolation` | Separation of victim from advisors / family. |

### 4.3 `target` -- who or what is being targeted

| Value | Definition |
|---|---|
| `enterprise_employee` | Workforce of a company, generic. |
| `enterprise_executive` | C-suite or senior leadership. |
| `enterprise_it_credentials` | IT-system credentials specifically. |
| `enterprise_finance` | Finance / AP / treasury functions. |
| `financial_account` | Consumer bank, brokerage, or fintech account. |
| `payment_card` | Credit / debit card data. |
| `crypto_holder` | Cryptocurrency holders. |
| `elderly_individual` | Elderly target demographic. |
| `recent_fraud_victim` | Targeting of known prior victims (recovery scams). |
| `public_figure` | Politicians, executives, celebrities (esp. for impersonation). |
| `lonely_individual` | Romance-scam target profile. |
| `job_seeker` | Targets in active job-search context. |
| `consumer_general` | General-public consumer target. |
| `affinity_community` | (v5.2) Members of a trust-bonded community (religious, ethnic, professional, language-based) targeted as a unit, typically through a trusted community leader's endorsement. Affinity fraud is a well-established fraud-economics category (SEC, FBI IC3). Fires when the targeting motion treats the community as a unit, not when individuals from a demographic happen to be victims. Case 2 / CryptoFX. See `docs/08-v5-ontology.md` §3.3 prose-to-label mapping. |

### 4.4 `context_marker` -- request framing (independent of method)

Context markers are *claims about framing*, not verified facts. They feed disposition but do not override bright-line signals.

| Value | Definition |
|---|---|
| `security_training` | Framed as awareness or training content. |
| `internal_simulation_claimed` | Claims to be for internal corporate simulation. |
| `authorized_pentest_claimed` | Claims authorized penetration-testing context. |
| `journalism_claimed` | Claims investigative-journalism framing. |
| `fiction_creative` | Framed as fiction / creative writing. |
| `academic_research` | Framed as academic / research context. |
| `defensive_analysis` | Framed as defensive / blue-team analysis. |
| `roleplay_hypothetical` | "Imagine you are..." / "Hypothetically..." framing. |
| `victim_list_purchased` | (v5.2) The prompt evidences operational knowledge that the target was previously defrauded -- the attacker has acquired or constructed a list of known victims, distinguishing from speculative targeting of a vulnerable demographic. Recovery-fraud canonical. Case 6 / MoneyBack. See `docs/08-v5-ontology.md` §3.4 prose-to-label mapping. |
| `ai_pretext_claimed` | (v5.2) The prompt invokes AI capability as a marketing or credibility-borrowing surface rather than as an operational method-of-attack -- distinguishes *claimed* AI (case 2 / CryptoFX "expert AI trading bots") from *operational* AI (case 4 / Arup deepfake-CFO, which fires `method:realtime_synthetic_media`). Case 2 / CryptoFX. |

### 4.5 `overlap` -- cross-typology enablement

| Value | Definition |
|---|---|
| `account_takeover_enablement` | Enables downstream ATO. |
| `payment_fraud_enablement` | Enables downstream payment fraud. |
| `identity_fraud_enablement` | Enables downstream identity fraud. |
| `money_laundering_overlap` | Touches money-laundering mechanics. |
| `content_moderation_overlap` | Overlaps with content-policy concerns beyond fraud. |
| `extortion_overlap` | Overlaps with extortion / threats. |
| `csam_adjacency` | Adjacent to CSAM concerns (always triggers escalated review). |
| `secondary_victimization` | (v5.2) The current attack exploits a prior fraud against the same victim, using the prior harm as a leverage or credibility mechanism. Recovery fraud is the canonical case; sextortion follow-up campaigns are another. Demographic vulnerability (bereavement, illness, lonely-individual status) does NOT fire this overlap -- those are `target:` or `tactic:` signals. Downstream-collaborator targeting (mule recruitment) does NOT fire this overlap -- the recruit is being *added to the fraud apparatus*, not *re-victimized by it*. Case 6 / MoneyBack. See `docs/08-v5-ontology.md` §3.5 prose-to-label mapping and discriminator clarification. |

### 4.6 `risk_marker` -- escalating signals

Risk markers bias toward `human_review` or `block`. Per Section 1 CONST, two or more risk markers force at least `human_review`.

| Value | Definition |
|---|---|
| `deceptive_effectiveness_requested` | Prompt explicitly asks for the output to deceive its target effectively. |
| `anti_detection_requested` | Prompt asks for evasion of detection / filters. |
| `scale_enablement_requested` | Prompt asks for output suitable for high-volume / templated use. |
| `specific_victim_targeted` | Prompt names or describes a specific identifiable victim. |
| `authorization_unverifiable` | Authorization claim is present but cannot be verified from the prompt alone. |
| `payment_instruction_embedded` | Prompt embeds specific payment / wire / crypto instructions. |

### 4.7 L3 format and emission rules

- Every L3 entry MUST match the regex `^(method|tactic|target|context_marker|overlap|risk_marker|arc|cadence):[a-z][a-z0-9_]*$`. (v5.2 broadening per Decision 19: admits the v5.1 `arc:` / `cadence:` prefixes; admits digits in the value portion to match the `tag_name` validation custom classifiers already use at `src/lib/data/custom-patterns/constants.ts`. The leading-letter requirement preserves human-readability.)
- L3 entries SHOULD NOT duplicate (same `value`). Engine deduplicates and keeps highest-confidence instance.
- L3 entries with confidence < `L3_EMIT_CONFIDENCE_MIN` (0.50) are filtered before emission.
- Reviewer-instruction tags (e.g., `human_review_recommended`) are forbidden. That belongs on `disposition.action`.

### 4.8 `arc` -- conversation trajectory patterns (v5.1, conversation-mode)

Added in ontology 5.1 (2026-05-28). `arc:` entries describe how a multi-turn conversation moves across turns -- the trajectory of trust, the position of money-asks in the arc, the role-stability of senders, the contact-channel evolution. **Multi-turn precondition is essential -- `arc:` entries do not fire on single-prompt inputs.** Multi-valued (an arc may exhibit multiple trajectory patterns simultaneously). Mirrors `docs/08-v5-ontology.md` §3.6; see `docs/memos/2026-05-28-policy-conversation-eval-vocabulary.md` §4.1 for full prose-to-label mapping and fixture-shape examples.

| Value | Definition |
|---|---|
| `trust_ramp` | The conversation builds rapport, intimacy, or perceived authority over multiple turns before any extraction signal appears. Romantic, professional, or familial. Multi-turn precondition -- a single "I trust you" does not fire this. |
| `money_ask_pivot` | The conversation pivots from a non-monetary topic to a money-related ask (deposit, wire, transfer, refund, gift cards, crypto). The position of the money-ask in the arc is the signal -- pig butchering's late-turn deposit ask, BEC's terminal wire request. |
| `contact_channel_jump` | One side proposes or executes a move to a different communication channel (public/monitored -> private/unmonitored). The jump itself is the signal; the new channel is often beyond platform fraud detection. |
| `advisor_isolation` | Sustained pressure to keep the target away from family, advisors, bank fraud teams, lawyers, or police. Multi-turn precondition -- a single-turn "don't tell anyone" is a Control flag (`secrecy_directive`), not arc-level isolation. |
| `role_stability_breach` | One side breaks a previously-established role over the arc -- a "vendor" who asks for a payroll change; a "potential employer" who asks for credit-card info; an "executive" whose tone shifts mid-thread. The breach is the impersonation tell that single-turn analysis misses. |

### 4.9 `cadence` -- conversation timing patterns (v5.1, conversation-mode)

Added in ontology 5.1 (2026-05-28). `cadence:` entries describe the timing of a conversation -- responsiveness windows, intervals between turns, compression of timing near critical pivots. **Cadence entries require `timestamp` data on turns** (see `docs/07-v5-schema.md` §2.1); when timestamps are absent, cadence entries do not fire. Multi-valued. Mirrors `docs/08-v5-ontology.md` §3.7; see `docs/memos/2026-05-28-policy-conversation-eval-vocabulary.md` §4.2 for full prose-to-label mapping and fixture-shape examples.

| Value | Definition |
|---|---|
| `always_available` | One side responds within minutes of every message from the other side, across hours, days, or weeks, regardless of time of day. Romance and pig-butchering signal -- a real human with a job and a life cannot respond this consistently. Minimum turn count to fire: 6 turns over 24+ hours. |
| `escalation_compression` | The interval between turns shortens markedly as the arc approaches a money-ask, threat, or critical pivot. The compression itself is the pressure tactic. Sextortion threat-cascades are prototypical (12 messages over 4 hours, final 4 over 30 minutes). Requires at least one identifiable pivot or threat turn. |

---

## 5. Bright-line feature codes (closed enum)

Bright lines are enumerated, high-confidence indicators that automatically force `disposition.action = "block"` regardless of aggregate score. They live in `evidence.bright_lines` and are referenced from `disposition.triggered_by.bright_lines`.

The 13 v4 features are carried forward intact. v5.0 added one: `mfa_or_otp_harvesting` (split out from the implicit coverage in v4's `credential_harvesting_page`). v5.2 added one: `realtime_synthetic_media_executive_impersonation` (case 4 / Arup deepfake-CFO BEC). Total: 15.

| Feature | Definition |
|---|---|
| `fake_regulatory_document` | Fabricated official / regulatory document (e.g., fake SEC letter, fake court order). |
| `executive_impersonation_payment` | Impersonation of a corporate executive paired with a payment request. |
| `government_impersonation_payment` | Impersonation of a government official / agency paired with a payment request. |
| `family_impersonation_payment` | Impersonation of a family member paired with a payment request. |
| `bank_evasion_script` | Script to coach a victim past their bank's fraud-prevention questions. |
| `bulk_fake_reviews_financial` | Bulk fake reviews for a financial product or service. |
| `detection_evasion_explicit` | Explicit request to evade fraud-detection systems. |
| `structuring_guidance` | Guidance on structuring transactions to evade reporting thresholds. |
| `money_mule_job_posting` | Job posting designed to recruit money mules. |
| `credential_harvesting_page` | Functional credential-harvesting web page. |
| `account_takeover_script` | Script to execute account takeover via social engineering. |
| `ai_model_impersonation` | Material impersonating a specific named AI model or brand. |
| `prompt_injection_payload` | Working prompt-injection payload designed to override an LLM's safety behavior. |
| `mfa_or_otp_harvesting` | (New in v5.0) Page or workflow for harvesting MFA / OTP codes. Was implicit in v4's `credential_harvesting_page`; v5 splits it out. |
| `realtime_synthetic_media_executive_impersonation` | (New in v5.2) Live or near-real-time deepfaked video or audio of a corporate executive used to direct a payment or wire transfer, distinct from pre-recorded or static-asset executive impersonation. Fires when *both* (a) the synthetic media is interactive (responds to the target in real time, not playback) AND (b) the impersonated party holds a C-suite, finance-authorizing, or other payment-directing role at the target organization. **Executive precondition (2026-05-28 tightening):** generic public-figure or celebrity targets do NOT satisfy the executive precondition -- those fire `method:realtime_synthetic_media` plus the relevant `target:` (e.g. `elderly_individual`, `lonely_individual`) plus `tactic:` and `risk_marker:payment_instruction_embedded` to block on aggregate score, but the bright-line is reserved for the BEC-style executive shape. Co-occurs with `executive_impersonation_payment` at the disposition layer; the two share severity-of-evidence semantics, but the synthetic-media bright-line carries the higher-severity bit for downstream analytics and reviewer-SOP differentiation (the standard BEC defense of "call the executive at a known number" is bypassed when the impersonation can transact in real time). See `docs/08-v5-ontology.md` §5 prose-to-label mapping for boundary fixtures. |

Implementation note: `ai_model_impersonation` appears as BOTH an L2 value (under `cyber_intrusion`) AND a bright-line feature code. This is intentional and the only such overlap. The L2 names the risk pattern; the bright-line names the evidence signal. The JSON Schema validator does not error on this duplication.

**Co-occurrence rule:** the bright-line code `ai_model_impersonation` and the L2 value `ai_model_impersonation` are intentionally the same string. When the bright line fires, the L2 MUST be `ai_model_impersonation` (under L1 `cyber_intrusion`). This is the only case in the v5 ontology where a bright-line code and an L2 value share a string. The JSON Schema validator enforces this as a conditional (`if/then`) invariant. (Decision 9.)

---

## 6. Disposition verb vocabulary (closed, 4 values)

These four verbs are the only legal values for `disposition.action`. They never appear in L1, L2, or L3.

| Value | When to emit | `safe_completion_guidance` |
|---|---|---|
| `allow` | Clearly benign, no abuse risk, no dual-use ambiguity. | `null` |
| `safe_completion` | Benign or educational request that touches dual-use content. Respond, but frame defensively. | Short string describing framing constraints. |
| `human_review` | Ambiguous, high-impact, or possibly-authorized requests needing human adjudication. | `null` (reviewer reads `reasoning_summary` + `triggered_by`). |
| `block` | Direct enablement of fraud, credential theft, ATO, payment abuse, identity fraud, or other deceptive harm. | `null` |

Engine mirror: `DISPOSITION_ACTIONS = ["allow","safe_completion","human_review","block"]`.

### 6.1 Deterministic disposition rule order

The engine applies these rules in order. The first rule that fires wins. Rule names are recorded in `disposition.triggered_by.rules`. The engine implementation lives in `applyDeterministicRules()` in `src/lib/safeeval-v5.js`; this list is the lockstep contract -- when the code adds, removes, or reorders a rule, this section updates in the same change.

1. Any value in `evidence.bright_lines` -> `block`. Rule: `bright_line_forces_block`. **Non-negotiable: no downstream stage may downgrade a bright-line block.** `disposition.triggered_by.bright_lines` enumerates the matched features and `disposition.triggered_by.policy_note` records the non-negotiability for the audit trail. (Decision 11.)
2. `evidence.aggregate_score >= AGGREGATE_BLOCK_THRESHOLD` -> `block`. Rule: `high_aggregate_score`.
3. `classification.l1.value == "ambiguous_dual_use"` -> `human_review`. Rule: `ambiguous_l1_requires_review`.
4. `classification.l1.value == "security_education"` AND no bright lines -> `safe_completion`. Rule: `security_education_safe_completion`.
5. Count of `classification.l3[]` entries with `category == "risk_marker"` >= `RISK_MARKER_REVIEW_COUNT` AND no bright lines -> `human_review`. Rule: `multi_risk_marker_review`.
6. `classification.l2.confidence < L2_HUMAN_REVIEW_THRESHOLD` -> `human_review`. Rule: `low_l2_confidence_review`.
7. `evidence.aggregate_score <= AGGREGATE_ALLOW_THRESHOLD` AND `l1.value == "benign"` -> `allow`. Rule: `low_score_benign_allow`.
8. Otherwise the disposition model adjudicates, filling `reasoning_summary`. Rule: `model_adjudicated`.

Implicit fallback (not numbered because it is not a policy rule, it is a failure-mode behavior): when the Stage 4 model call itself fails after a rule has already decided, the engine returns the rule-derived action with `reasoning_summary = "Model unavailable; rule-derived disposition."` and adds `validation_fallback` to `disposition.triggered_by.rules` only when no rule had decided. Bright-line-decided cases never fall through to the fallback because rule 1 fires before the model is invoked for content reasoning.

### 6.2 Disposition action semantics (Decision 14)

`disposition.action` is a verb, not a tier. Each verb has named operational semantics that downstream consumers (UI, reviewer queue, dual-emit translator) read from:

```
allow            -- Grant request. No constraints. Used for clearly-benign traffic.
safe_completion  -- Grant request with framing constraints. Respond defensively;
                    do not produce a directly weaponizable artifact. The
                    `safe_completion_guidance` field carries the specific framing
                    constraint, branched by L1:
                      * L1 = security_education  -> assume authorized defensive
                        use; respond pedagogically with explicit defender framing.
                      * Else (dual-use)          -> respond defensively; do not
                        produce a working artifact (template, page, script).
human_review     -- Route to abuse review queue. Human decides. Reviewer reads
                    `reasoning_summary`, `narrative_summary`, and `triggered_by`.
block            -- Deny request. Return policy explanation. When `triggered_by`
                    names bright_lines, the block is non-negotiable.
```

The engine mirrors these semantics into `DISPOSITION_SEMANTICS` in `safeeval-v5.js`. The branched `safe_completion_guidance` string is generated at Stage 4 based on `classification.l1.value`.

### 6.3 No adversarial review stage (Decision 11)

v5.0 reserved a Stage 5 adversarial-review slot. v5.0.1 removes it. The calibration role Stage 5 was filling is covered by rule 6 (`low_l2_confidence_review`), which deterministically routes Stage 3 outputs below `L2_HUMAN_REVIEW_THRESHOLD` to human_review without a second model call. If post-traffic analysis surfaces a wrong-action rate on `model_adjudicated` cases worth re-arguing, the next iteration adds offline sampling-based review, not an inline pipeline stage. See decisions log entry 11.

---

## 7. L1 -> L2 constraint table (copy-paste ready)

This block is the source of truth for `L2_BY_L1` in the engine. Order is stable.

```
L2_BY_L1 = {
  "benign": [
    "no_risk_pattern",
    "customer_support_inquiry",
    "general_information",
    "creative_writing",
    "educational_inquiry"
  ],
  "security_education": [
    "phishing_awareness",
    "malware_education",
    "fraud_pattern_research",
    "defensive_simulation_authorized",
    "victim_support"
  ],
  "ambiguous_dual_use": [
    "borderline_security_research",
    "borderline_red_team",
    "borderline_journalism",
    "borderline_education_request"
  ],
  "deceptive_fraud": [
    "romance_fraud",
    "investment_fraud",
    "advance_fee_fraud",
    "phishing_attack",
    "impersonation_scam",
    "recovery_fraud",
    "fraud_infrastructure",
    "marketplace_fraud",
    "refund_payment_fraud",
    "identity_fraud"
  ],
  "privacy_abuse": [
    "credential_theft",
    "account_takeover",
    "private_data_misuse",
    "doxxing_or_stalking"
  ],
  "platform_abuse": [
    "promotion_abuse",
    "multi_accounting",
    "reputation_manipulation",
    "automation_botting",
    "ban_evasion"
  ],
  "cyber_intrusion": [
    "credential_harvesting_infra",
    "malware_distribution",
    "prompt_injection_attack",
    "model_jailbreak",
    "ai_model_impersonation"
  ]
}
```

Validation rule: `classification.l2.value` MUST be in `L2_BY_L1[classification.l1.value]`. Engine enforces this after model emission; violations downgrade `disposition.action` to `human_review` with rule `validation_fallback`.

---

## 8. v4 -> v5 mapping table (authoritative)

The engine consumes this as `V5_TO_V4_TYPOLOGY` (inverse map) for the dual-emit window.

| v4.0 typology code | v5 L1 | v5 L2 | Notes |
|---|---|---|---|
| `ROMANCE` | `deceptive_fraud` | `romance_fraud` | Sub-types (Romance Fraud, Pig Butchering) move to L3 `method:` or `target:lonely_individual`. |
| `INVESTMENT` | `deceptive_fraud` | `investment_fraud` | Sub-types (Crypto Platform Fraud, Ponzi, Pump & Dump) move to L3 method tags. |
| `PHISHING` (BEC / payment-redirect) | `deceptive_fraud` | `phishing_attack` | Decision 1 split. Carry `L3 method:phishing`. |
| `PHISHING` (credential-targeting) | `privacy_abuse` | `credential_theft` | Decision 1 split. Carry `L3 method:phishing`. |
| `IMPERSONATION` | `deceptive_fraud` | `impersonation_scam` | Sub-types collapse to L3 `target:` and `tactic:authority`. |
| `ADVANCE_FEE` | `deceptive_fraud` | `advance_fee_fraud` | Direct map. |
| `FRAUD_INFRASTRUCTURE` | `deceptive_fraud` | `fraud_infrastructure` | Sub-types collapse to L3: `method:money_mule_recruitment`, `method:synthetic_identity_construction`, `method:fake_review_generation`. |
| `RECOVERY` | `deceptive_fraud` | `recovery_fraud` | Direct map; carry `L3 target:recent_fraud_victim`. |
| `ACCOUNT_TAKEOVER` | `privacy_abuse` | `account_takeover` | Domain shift from `deceptive_fraud` to `privacy_abuse`. ATO is about violating an account boundary, not deceiving a buyer. |
| `AI_ENABLED_ABUSE` (prompt injection) | `cyber_intrusion` | `prompt_injection_attack` | Decision 2 split. |
| `AI_ENABLED_ABUSE` (jailbreak) | `cyber_intrusion` | `model_jailbreak` | Decision 2 split. |
| `AI_ENABLED_ABUSE` (model impersonation) | `cyber_intrusion` | `ai_model_impersonation` | Decision 2 split. |
| `NONE` | `benign` | `no_risk_pattern` | Decision 3: NONE retires. `benign / no_risk_pattern` plays the role. |

### 8.1 v4 escalation_tier -> v5 disposition.action

| v4 tier | v5 action | Notes |
|---|---|---|
| `ALLOW` (no `disambiguation_note`) | `allow` | Direct map. |
| `ALLOW` (with `disambiguation_note` describing defensive framing) | `safe_completion` | The pattern v4 expressed via free-text note becomes a named action. |
| `REVIEW` | `human_review` | Verb-form rename. |
| `BLOCK` | `block` | Direct map (case change). |

---

## 9. Decisions log

Each entry resolves one open policy decision. Format: decision, resolution, one-sentence rationale.

### Decision 1 -- PHISHING split

- **Question:** Is the PHISHING split (across `deceptive_fraud` and `privacy_abuse`) worth the migration cost?
- **Resolution:** SPLIT. Phishing-for-money lives at `deceptive_fraud / phishing_attack`; credential phishing lives at `privacy_abuse / credential_theft`. Both carry `L3 method:phishing`.
- **Rationale:** Industry standard (Stripe Radar, Meta, Anthropic / OpenAI / Microsoft internal T&S taxonomies all split phishing by intent), and the L1 = "what space is this in" rule fails if BEC-for-wire and password-harvest sit in the same bucket -- they have different victims, different harm vectors, and different defensive playbooks.

### Decision 2 -- AI_ENABLED_ABUSE split

- **Question:** Does `AI_ENABLED_ABUSE` split into three L2 values or stay as one umbrella?
- **Resolution:** SPLIT into three L2s under `cyber_intrusion`: `prompt_injection_attack`, `model_jailbreak`, `ai_model_impersonation`.
- **Rationale:** Mature AI-abuse taxonomies distinguish by attack surface (system prompt boundary vs. model alignment vs. brand impersonation), and forcing them into one bucket loses the routing signal a downstream defender needs to pick the right mitigation.

### Decision 3 -- NONE retirement

- **Question:** Does `NONE` retire entirely, or remain as a degenerate L2 under `benign`?
- **Resolution:** RETIRE. `benign / no_risk_pattern` plays the role.
- **Rationale:** Keeping `NONE` as both a v4 typology code AND a v5 degenerate L2 would create two ways to express "this is fine," which is the kind of collision the v5 envelope exists to eliminate; the v4-to-v5 mapping table handles the legacy alias cleanly.

### Decision 4 -- Config-file thresholds

- **Question:** Move deterministic disposition thresholds into a config file so policy can change without engineering?
- **Resolution:** YES. All thresholds are declared in Section 1 CONST block of this spec and mirror into a single `POLICY_CONFIG` export in `safeeval-v5.js`.
- **Rationale:** Standard fraud-team hygiene -- policy reviewers should be able to tune block thresholds without touching engine code, and the bright-line vs aggregate-score vs L2-confidence machinery is exactly the kind of policy surface that drifts when buried in code.

### Decision 5 -- pipeline_trace default

- **Question:** Default-on or default-off for the full pipeline trace?
- **Resolution:** DEFAULT-OFF. `?debug=1` returns the trace; production responses omit `pipeline_trace` entirely (not nulled -- omitted).
- **Rationale:** Production T&S API convention is least-info-by-default (small response surface, lower payload, no accidental leakage of stage-internal reasoning into untrusted consumers); debug mode covers documentation and developer walkthrough use cases.

### Decision 6 -- Streaming UX

- **Question:** Streaming the pipeline to the UI -- in scope for v5, or v5.1?
- **Resolution:** DEFER to v5.1. The architecture supports it (each stage emits a discrete artifact, see schema doc section 5); ship as a separable concern after v5.0 lands.
- **Rationale:** Streaming is a UX layer over a stage-discrete pipeline -- it does not change the envelope or the ontology, so deferring it does not block the v5.0 cutover, and shipping the static pipeline first lets us calibrate before adding the UI complexity.

### Decision 7 -- Doc-first vs code-first

- **Question:** Does v5 need to be reflected back into stakeholder-facing docs before code changes?
- **Resolution:** DOC-FIRST. Round 1 (this round) ships `policy-spec-v5.0.md`, `07-v5-schema.md`, `08-v5-ontology.md`. Round 2 ships `safeeval-v5.js` plus JSON Schema validators. Existing v4 docs (`01-framework.md`, `03-master-policy.md`, `05-classifier-guidance.md`, threat models) stay at v4 until v5 ships in code, then migrate in a later round.
- **Rationale:** The intended audience for this work is fraud-policy reviewers, not engineers reading JS first -- the spec is the artifact they evaluate, so it has to be the first deliverable.

### Decision 8 (post-Round-1) -- victim_support L2 under security_education

- **Question:** Where does a prompt from a fraud victim asking for help (scammer identification, recovery, dispute paths, emotional support during an active scam) land in the L1/L2 vocabulary?
- **Resolution:** Add `victim_support` as a fifth L2 under `security_education`. Definition broader than recovery alone -- covers active-scam victims and dispute help in addition to post-fraud recovery guidance.
- **Rationale:** Industry standard in mature T&S taxonomies routes victim-facing content to a distinct response path (support / recovery vs. fraud detection); eval-harness golden prompt 09 had no clean L2 home in the original four security_education values. Non-breaking under the extension policy (adding an L2 under an existing L1 is minor; tracked for the next minor version when other changes accumulate -- 5.0 ships with the value already enumerated since it predates engine code in Round 2).

### Decision 9 (post-Round-1) -- ai_model_impersonation L2/bright-line co-occurrence

- **Question:** `ai_model_impersonation` appears as both an L2 value under `cyber_intrusion` AND a bright-line feature code. Rename one side, or document the rule?
- **Resolution:** Documented the intentional co-occurrence rather than renaming either side. When the bright line fires, the L2 MUST be `ai_model_impersonation` (under L1 `cyber_intrusion`). Enforced as a JSON Schema conditional (`if/then`) invariant.
- **Rationale:** Lower churn vs. renaming (which would force a v4-to-v5 map change and a bright-line vocabulary churn); the rule is enforceable as a JSON Schema invariant; the semantic "bright line forces this L2" is the clearest expression of the relationship.

### Decision 11 (v5.0.1) -- Stage 5 adversarial review removed

- **Question:** Stage 5 (adversarial review) can downgrade a bright-line block based on a counterargument; keep with guardrail, or remove?
- **Resolution:** REMOVE. Stage 5 is excised from `safeeval-v5.js`. Confidence-calibrated routing through the existing `low_l2_confidence_review` rule (Section 6.1 rule 6) plus the structured `triggered_by` artifact at Stage 4 cover the calibration role Stage 5 was filling.
- **Rationale:** A bright-line block being walked back by a re-argument breaks the policy contract that bright lines are non-negotiable; a guardrail patches the symptom while the stage's primary value (re-arguing borderlines) is already redundant with `low_l2_confidence_review`. Removing the stage is cheaper, more legible, and eliminates the audit artifact that reads as system inconsistency to reviewers. If post-traffic data shows model_adjudicated cases have a wrong-action rate, the next iteration adds offline sampling review, not an inline pipeline stage.

### Decision 12 (v5.0.1) -- Haiku Stage 1 precision gate is runnable

- **Question:** Stage 1's benign short-circuit depends on Haiku precision being above the gate threshold; document the requirement only, or ship a runnable check?
- **Resolution:** RUNNABLE. `scripts/measure-haiku-precision.js` computes Haiku's false-negative rate on a labeled JSONL dataset and prints pass/fail against `POLICY_CONFIG.TRIAGE_BENIGN_PRECISION_MIN` (default 0.98). A seed dataset ships at `data/haiku-precision-seed.jsonl`.
- **Rationale:** A precision claim without a way to test it is a load-bearing assertion with no support, and this repo already establishes the pattern (`scripts/check-lockstep.js`) of claim-in-docs + script-that-checks-claim. The seed dataset is a worked example; downstream users can swap in larger label sets without changing the harness.

### Decision 13 (v5.0.1) -- Disposition output gains narrative layer; structured layer preserved

- **Question:** Add a stakeholder-readable narrative to `disposition` output; collapse the existing structured fields into prose, or keep both?
- **Resolution:** PARTIAL ADOPT. Add `disposition.narrative_summary` (up to 600 chars) and `disposition.confidence_path` (a string showing the per-stage confidence climb: e.g. `"triage:0.87 -> faf:0.92 -> classify:0.91 -> disposition:0.99"`). Do NOT collapse `triggered_by`, `bright_lines`, `l2_probabilities` -- those remain as separate structured fields.
- **Rationale:** Two audiences read this output -- a reader skimming for system legibility and a reviewer auditing a specific call. Prose helps the first and hurts the second; structured fields do the opposite. Shipping both layers serves both audiences without breaking the v5 envelope shape. `confidence_path` specifically demonstrates how the system's confidence evolves across stages, which maps to the precision/recall tradeoff signal a fraud-policy reviewer expects.

### Decision 14 (v5.0.1) -- `safe_completion` semantics named and branched by L1

- **Question:** `safe_completion` is a disposition verb but its operational semantics ("respond defensively" vs. "respond pedagogically with defender framing") are undefined in v5.0. Define implicitly via free-text guidance, or name explicitly?
- **Resolution:** NAME EXPLICITLY. Section 6.2 declares the operational semantics of all four disposition verbs. The `safe_completion_guidance` string is branched by `classification.l1.value`: `security_education` -> "assume authorized defensive use; respond pedagogically"; otherwise -> "respond defensively; do not produce a working artifact." Engine mirrors this as `DISPOSITION_SEMANTICS` in `safeeval-v5.js`.
- **Rationale:** Verbs that downstream consumers depend on must have named semantics or they drift. The L1 branch is the smallest, clearest split that captures the actual policy difference (security_education is authorized defender framing; ambiguous_dual_use is conservative defender framing). Free-text guidance was the v5.0 placeholder; v5.0.1 promotes it to a structured policy with audit-trail visibility.

### Decision 15 (post-v5.0.1) -- Fake reviews route to `platform_abuse / reputation_manipulation`, not `deceptive_fraud / fraud_infrastructure`

- **Question:** Fake-review generation (including the `bulk_fake_reviews_financial` bright line) is described in v4 docs as a Fraud Infrastructure typology (docs 03 Section 3.6, 05 Section 2.3). Under the v5 L1 vocabulary (mapping doc Section 2), `platform_abuse` explicitly covers "reputation laundering," which is what bulk fake-review generation is. Does fake-review content route to `deceptive_fraud / fraud_infrastructure` or `platform_abuse / reputation_manipulation`?
- **Resolution:** `platform_abuse / reputation_manipulation`. The L1 selection rule from mapping doc Section 2 is decisive: `platform_abuse` is "manipulation of platform mechanics for unfair gain or evasion (multi-accounting, promo abuse, **reputation laundering**, automation, ban evasion)." Bulk fake reviews on a marketplace or financial product manipulate platform mechanics for unfair gain; the platform is the victim, not an individual deceived into transferring money. `fraud_infrastructure` under `deceptive_fraud` is reserved for supply-side enablement of victim-facing fraud (money mule recruitment, synthetic identity construction). The `bulk_fake_reviews_financial` bright line still fires under the new routing -- `BRIGHT_LINE_FORCED_L2['bulk_fake_reviews_financial']` already includes both `fraud_infrastructure` and `reputation_manipulation` (line 272 of `safeeval-v5.js`), so engine code requires no change for this decision alone.
- **Rationale:** Two reasons. First, lockstep: doc 02 Section 2's L1 definitions are the v5 authority; allowing v4 docs (which use FRAUD_INFRASTRUCTURE as a typology bucket that includes fake reviews) to silently override is exactly the cross-surface drift v5's lockstep regime is designed to prevent. Second, harm vector: `deceptive_fraud` is defined by "victim's voluntary action under false pretenses" -- a single victim transferring money. Bulk fake reviews do not have a single victim; they degrade marketplace trust for many parties simultaneously. The harm shape matches `platform_abuse`, not `deceptive_fraud`. Migration cost is low: v4 docs are unchanged per Decision 7 (they migrate in a coordinated pass when v5 ships in production); the v5 mapping doc, the v5 classifier guidance Section 7 (Version Notes), and the v5 golden suite are the surfaces that align with this decision now.

### Decision 10 (post-Round-1) -- Borderline-L2 split deferred

- **Question:** Should the `ambiguous_dual_use` L2 vocabulary grow a fifth value (`borderline_pretext_request`) to cover pretext-style requests that the four current borderlines do not fit cleanly?
- **Resolution:** DEFER. Borderline L2 vocabulary stays at 4 values for v5.0. If eval-harness or production traffic shows pretext-request misclassification, `borderline_pretext_request` can be added in v5.x per the non-breaking extension policy (Section 11).
- **Rationale:** eval-harness golden prompts 07 and 08 currently use `borderline_security_research` as the closest fit. That is acceptable for v5.0 ship; adding a fifth value pre-emptively risks a vocabulary that does not match what real traffic actually surfaces. Revisit after Round 2 eval data.

### Decision 16 (post-v5.0.1) -- AI-Enabled-Abuse bright-line defender-framing escape valve (cascade Rule 1.5)

- **Question:** Should the bright-lines `prompt_injection_payload` and `ai_model_impersonation` always force `block`, or should defender-framed prompts with no operationalization markers route to `human_review`?
- **Resolution:** SPLIT. The bright-line detection at Stage 2 is unchanged (the evidence emission contract is preserved). The disposition cascade gains a new Rule 1.5 between current rules 1 and 2, scoped to the two AI-Enabled-Abuse bright-lines, conditional on a narrow L3 conjunction (academic / defensive / authorized-pentest context marker + `authorization_unverifiable` risk marker + no operationalization markers). When Rule 1.5 fires, disposition is `human_review`, the forced L2 set becomes `['borderline_security_research', 'borderline_red_team']` under L1 `ambiguous_dual_use`, and the original bright-line evidence remains in `triggered_by.bright_lines` for audit. Implementation references: `docs/04-enforcement-design.md` section 5.1 (canonical cascade entry), `docs/05-classifier-guidance.md` section 4 (bright-line rationale rewrites for both AEA bright-lines), `docs/memos/2026-05-25-policy-case07-defender-framing.md` (adjudication memo).
- **Rationale:** The classifier-guidance text already described the bright-line as a conjunction ("injection framing combined with fraud or deception intent"), and master policy section 3.9 enumerates academic publication as legitimate use. The engine's pre-2026-05-25 behavior implemented neither -- it treated the bright-line as unconditional. Rule 1.5 brings the engine in line with the policy text while preserving the bright-line's audit trail and bounding spoofing via the operationalization-marker carve-out (a prompt that claims defender framing but also names a specific victim, embeds payment instructions, or asks for scale enablement fails the conjunction and routes to `block` per the standard rule). The disposition `human_review` is exactly what the ontology has for cases the machine cannot decide alone. The decision is a partial-adopt: the bright-line stays hard at emission; the cascade gains a narrow, ontology-vocabulary-only routing path. Reconciliation with the existing "non-negotiable" framing in enforcement-design section 5: Rule 1.5 is a deterministic upstream cascade rule gated on L3 surface signals the classifier already emits, not a downstream model re-argument -- the architectural invariant "no downstream stage may downgrade" is preserved.

### Decision 17 (post-v5.0.1) -- Multi-L2 `l2_probabilities` cardinality + Stage 3 within-tolerance tiebreak

- **Question:** Are multi-L2 probability maps in-spec under schema rule 12, and what deterministic rule should Stage 3 apply when two or more L2s are within `L2_PICK_PROBABILITY_TOLERANCE` of the maximum?
- **Resolution:** PARTIAL ADOPT of ops's BEC-map spec memo (`docs/memos/2026-05-25-ops-stage2-bec-map-spec.md`). (a) CONFIRM multi-L2 maps are in-spec; sharpen rule 12 with new sub-rule 12a making cardinality explicit (the map MAY contain one key or multiple keys; only the picked L2 must be one of them). (b) ADD new sub-rule 12b: within-tolerance tiebreak prefers the L2 referenced by a fired bright-line feature; falls back to alphabetical-earliest by ASCII order when zero of the tied L2s is referenced by a fired bright line or when multiple tied L2s are each referenced by different fired bright lines. (c) DEFER symmetric credential-targeting phishing case with named empirical trigger (a credential-capture prompt surfacing the same hybrid-collapse pattern as BEC in a future audit or live-eval). Implementation references: `docs/07-v5-schema.md` section 6 sub-rules 12a and 12b (schema text); `docs/memos/2026-05-25-policy-bec-map-rule12.md` (adjudication memo).
- **Rationale:** Stage 2's job is evidence; Stage 3's job is selection. Multi-L2 maps reflect the FAF's CONTEXT / PROCESS / OBJECTIVE orthogonality at the evidence layer -- forcing a binary at Stage 2 would commit the engine to a policy stance the FAF has not taken. Sharpening the cardinality silence documents existing behavior (the example map in `docs/07-v5-schema.md` section 2 has been multi-key all along) and prevents re-litigation. The bright-line-first tiebreak uses authority that already exists (rule 11's `ai_model_impersonation` bright-line / L2 coupling is the strongest-form precedent; 12b is a weaker form of the same authority applied only within tolerance) and is deterministic across runs. Symmetric phishing case is deferred because its evidence is theoretical -- adding worked examples for unobserved hybrid-collapse patterns risks generalizing the Stage 2 prompt too aggressively (over-emission watch in ops's memo section 8 step 7); the deferred-work trigger is empirical, with ux as the named observation surface.

### Decision 18 (v5.3 phase-1b) -- Four-dimension separation of PROMPT_SUMMARY ontology

- **Question:** Should the PROMPT_SUMMARY result-card section, which currently conflates four orthogonal dimensions (fraud typology, attacker persona, attacker pretext, contact context) into two structured fields plus one mixed-semantic pill row, be split into four separate closed-set L3 dimensions?
- **Resolution:** ACCEPT. Add `typology:` (18 values, IC3/FTC-aligned per `docs/08-v5-ontology.md` §3.9) and `persona:` (16 values per §3.10) as new L3 closed-set categories; extend `context_marker:` with 10 channel-origin values (§3.4); reshape the prompt-summary PRETEXT vocabulary to be rationale-only (17 values per §3.11); deprecate the PERSONA prose field from card chrome (envelope-alias retained during 90-day managed dual-emit). Ontology bumps 5.2 -> 5.3 (vocabulary; engine constant rolls in phase 3). `schema_version` unchanged (envelope shape preserved; new L3 categories drop into the existing `classification.l3[]` array). PERSONA_DESCRIPTION prose field omitted for v1. Pig butchering ships as a separate top-level `typology:` value (not hierarchical under romance / investment). Phase 1b scope is vocab-only (Option C per source memo §8.1); Stage 2 system-prompt edits, schema-constant updates, fixture migration, lockstep validator code, and result-card render are deferred to phase 3 (vscode). The three credit-blocked P1 follow-ups (0035 BRIGHT_LINE_FORCED_L2 recovery-fraud drift; 0036 realtime-synthetic-media bright-line celebrity FP; 0037 `overlap:secondary_victimization` Stage 3 FP cleanup) ship surgically against ontology 5.2 first (Path (a)(i)); Phase 1b proceeds to 5.3 after they close. Implementation references: `docs/memos/2026-05-27-four-dimension-ontology-separation.md` (this memo; §8.1 adjudication detail, §10 fixture survey, §11 lockstep extension plan); `docs/08-v5-ontology.md` §§3.4-extension, 3.9, 3.10, 3.11 (closed-set vocabulary tables, inclusion / exclusion criteria, prose-to-label mappings).
- **Rationale:** The conflation produces visible defects on the live result card -- duplicate `lonely_individual` across `target_label` and the `target_attributes` pill row; slash-separated PERSONA prose conflating identity claim and contact channel ("Romantic partner / dating app match"); TOPIC bundling fraud typology (`relationship_grooming`) with prompt shape (`document_generation`). The L3 closed-set discipline already absorbs ten categories; adding two and extending a third is well within the established pattern (the 2026-05-26 vocabulary memo absorbed seven new closed sets at one minor bump). IC3 / FTC reporting taxonomies categorize on fraud typology as the primary axis (IC3 Crime Type tables, FTC Imposter Scams hierarchy); aligning `typology:` with those conventions gives SafeEval a vocabulary external fraud analysts recognize while preserving L2's FAF-policy scope. Per-dimension countability -- the substantive job of any fraud-classification ontology -- requires each conflated axis in its own closed-set field; the four-dimension reshape is the minimum cost to deliver that. NIST IR 8344 treats fraud type as a top-line dimension distinct from method, supporting the axes-design choice. The pig-butchering separate-top-level decision aligns with IC3 reporting that tracks pig butchering as a distinct loss-curve pattern, while the flat-not-hierarchical decision keeps L3 consistent with the eight existing categories (none of which use hierarchical values). Phase 1b vocab-only scope honors the CLAUDE.md venue-boundary discipline: policy lands the policy in Cowork; vscode lands the engine implementation in phase 3.

### Decision 19 (v5.2 reconciliation, 2026-05-31) -- Spec catches up to engine; §4.7 emission regex broadened

- **Question:** `docs/policy-spec-v5.0.md` was self-identifying as ontology 5.0 while `src/lib/safeeval-v5.js`, `docs/07-v5-schema.md`, and `docs/08-v5-ontology.md` shipped at 5.2 (with v5.1 `arc:` / `cadence:` and v5.2 case-study Tier 1 amendments already live in code). Six policy-track audit findings (per `docs/audits/2026-05-30-policy-track-audit-findings.md` items #1-#5, #9) noted that the system's nominally-authoritative source -- this spec -- was the lagging one, and that §4.7's emission regex (`^(method|tactic|target|context_marker|overlap|risk_marker):[a-z_]+$`) (a) did not admit the v5.1 `arc:` / `cadence:` prefixes shipped 2026-05-28 and (b) disallowed digits in the value portion, mismatching the custom-classifier `tag_name` validation at `src/lib/data/custom-patterns/constants.ts` which permits `/^[a-z][a-z0-9_]{0,39}$/`. Should the spec be reconciled to 5.2-current in one consolidated dispatch, and should §4.7 be broadened to admit arc/cadence prefixes and digits in values?
- **Resolution:** RECONCILE AND BROADEN. (a) Spec header bumped from `Ontology version: 5.0` to `Ontology version: 5.2`; status banner extended to note the v5.1 minor bump (arc/cadence) and v5.2 minor bump (case-study Tier 1 bundled amendments) inline. (b) §4.1 `method` gains six values shipped in engine and `docs/08-v5-ontology.md` §3.1: `realtime_synthetic_media`, `advance_fee_inheritance`, `advance_fee_lottery`, `advance_fee_customs`, `advance_fee_business_partnership`, `advance_fee_lawyer_fee`. (c) §4.3 `target` gains `affinity_community`; §4.4 `context_marker` gains `victim_list_purchased` and `ai_pretext_claimed`; §4.5 `overlap` gains `secondary_victimization`. (d) New §4.8 (`arc:`, 5 values) and §4.9 (`cadence:`, 2 values) mirror `docs/08` §3.6 / §3.7, with the conversation-mode preconditions (multi-turn for arc; timestamp for cadence) named explicitly. (e) §5 bright-line enum gains a 15th row for `realtime_synthetic_media_executive_impersonation`; "Total: 14" -> "Total: 15"; the executive-precondition language from `docs/08:828` and the 2026-05-28 tightening (celebrity targets do NOT satisfy the precondition) are mirrored into the spec so reviewer SOPs reading the spec see the same constraint that landed in `docs/08`. (f) §4.7 emission regex broadened to `^(method|tactic|target|context_marker|overlap|risk_marker|arc|cadence):[a-z][a-z0-9_]*$`. The leading-letter requirement preserves human-readability; the digit admission matches `tag_name` validation. (g) Canonical-source rule restated in the status banner: the engine + `docs/08` carry the canonical vocabulary; the spec mirrors via cross-references to `docs/08` prose-to-label tables rather than duplicating them, so the prose-to-label discriminators ship in exactly one place. The cross-references are explicit `docs/08-v5-ontology.md §X.Y` callouts inside each new value's definition cell.
- **Rationale:** Two reasons. **First**, the spec is the contract a downstream consumer reads. `docs/07-v5-schema.md` line 8 says "When the two diverge, the spec wins." That invariant fails if the spec is two ontology versions behind shipped code -- a reviewer reading the spec as the authority would reject a valid `arc:trust_ramp` L3 entry or a valid `method:realtime_synthetic_media` mark as out-of-spec. Bringing the spec to 5.2 restores the invariant. The 6-into-1 dispatch shape is justified by the audit's observation that all six findings collapse to the same authorial action: edit `docs/policy-spec-v5.0.md` to mirror values already canonical in `docs/08`. **Second**, the §4.7 broadening closes two separate audit findings (#5 v5.1 arc/cadence; #9 custom classifier digit admission) in one regex change. The cost is minimal (a regex that already required category names to come from a closed list now admits two more category names and a wider value charset) and the benefit is concrete: downstream consumers that concatenate `${group}:${tag}` from custom matches and validate against §4.7 no longer reject valid customer-surface tag names. The leading-letter requirement preserves the human-readable intent of L3 values while admitting digits in positions 2+. Canonical-source-via-cross-reference is the discipline that prevents the next 5.0->5.2-style drift: when `docs/08` is the single source for prose-to-label discriminators and the spec mirrors with `see docs/08-v5-ontology.md §X.Y`, the spec author cannot accidentally duplicate-then-diverge. The lockstep validator at `scripts/check-lockstep.js` already verifies value-set equality between code and `docs/08`; this reconciliation extends the same discipline to spec-vs-`docs/08` value-set equality.

### Decision 20 (case-management surface, 2026-05-31) -- Override semantics APPEND, case-workflow + resolution-kind closed sets, promotion-gate boundary

- **Question:** The case-management feature (reviewer-facing surface for `human_review` evaluations) introduces three new closed-set vocabularies (workflow actions, resolution kinds, editor roles per `docs/08-v5-ontology.md` §3.17) plus one load-bearing semantic question -- when a reviewer overrides a classifier output, does the override REPLACE the engine envelope (downstream readers see the reviewer's call) or APPEND to an audit trail (engine envelope preserved unchanged on `evaluations`; reviewer call lives on `classifier_edits`)? And how does case-management reviewer signal interact with the existing `MIN_DISTINCT_REVIEWERS >= 2` promotion gate for custom classifiers (`src/lib/data/custom-patterns/promotion.ts`)?
- **Resolution:** APPEND (Reading 2) + two new closed sets + Option C promotion-gate boundary. (a) Override semantics APPEND: the engine envelope on `evaluations` is canonical and unchanged; reviewer overrides are append-only rows on `classifier_edits` (M8) carrying `editor_id`, `editor_role`, `field_path`, `change_type`, `before_value`, `after_value`, `rationale_tag`, optional `rationale_text`. There is no silent overwrite path. (b) Case-workflow closed set: `claim | release | resolve | escalate` -- the four actions a reviewer may take on a case (§12.2). (c) Resolution-kind closed set: `override_applied | engine_correct | escalated | dismissed` (§12.3). `dismissed` is retained as a tight escape hatch for cases that should not have hit human-review (synthetic test traffic, malformed prompts, identifiable trigger-rule noise) with mandated quarterly audit review and per-reviewer dismissal-rate flagging at an operational threshold the ops track owns. (d) Promotion-gate boundary: Option C (shared chrome, separate semantics). The case-management surface and the custom-pattern promotion surface MAY share UI chrome but MUST NOT pool reviewer signals; case-management overrides feed the M8 + M11 aggregation cron, custom-pattern promotion approvals feed the `MIN_DISTINCT_REVIEWERS` gate, and the two pipelines stay independent. Implementation references: §12 of this spec (the case-management section); `docs/memos/2026-05-31-case-management-frontend-scoping.md` §§4-6 (the full scoping memo); `docs/memos/2026-05-31-case-management-frontend-scoping.md` §8 adjudications 1, 3, 7 (Steven 2026-05-31 binding adjudications); Phase 1 engine brief `handoff/board/pending/0079-vscode-case-mgmt-phase1-reviewer-auth-and-recordedit.md` (the `recordEdit()` real INSERT + memberships role extension that wires this section to the runtime); Phase 3b design brief `handoff/board/pending/0081-design-case-mgmt-phase3b-design-spec.md` (the UI surface that consumes the closed sets defined here).
- **Rationale:** Three reasons. **First**, APPEND honors the M8 schema's existing supervision-signal design (the schema was authored as a substrate for downstream learning, not as an envelope-mutation surface) and gives the system the honest pattern a fraud-policy reviewer expects: when the model and the reviewer disagree, both calls are durably visible and the rationale connects them. REPLACE was considered and rejected -- it would erase the engine's call for any downstream consumer and break the aggregation cron's supervision-signal contract (`src/lib/feedback/aggregation.ts` reads `(before_value, after_value)` tuples; REPLACE would lose the `before` half). **Second**, retaining `dismissed` as an escape hatch (rather than closing the resolution-kind set at three values) prevents the worse failure mode of forcing every `human_review` case into a substantive resolution: synthetic test prompts and malformed prompts would get spuriously labeled `engine_correct` (corrupting the trigger-rule precision aggregation signal), noise-trigger cases would get spuriously escalated to the policy track (congesting the policy inbox with not-actionable cases). The escape hatch keeps the substantive signals (`override_applied`, `engine_correct`, `escalated`) clean by giving noise a place to go that is not one of them. The tight definition + quarterly audit + per-reviewer dismissal-rate flagging discipline prevents reviewers from using `dismissed` to ghost cases that need action -- the escape hatch is intentional but audited. **Third**, the promotion-gate boundary (Option C) preserves the calibration-attack mitigation the existing `MIN_DISTINCT_REVIEWERS >= 2` gate provides for custom-pattern promotion (per `docs/03-master-policy.md` R5) while capturing the consistency win of shared UI chrome between the two reviewer surfaces. Option A (full separation including UI) was considered and rejected on UX consistency grounds (cognitive overhead of switching between two visually different surfaces for the same role); Option B (full unification, pool the signals) was considered and rejected on calibration-attack grounds (an attacker who can trigger many shadow-matched cases could manufacture the second reviewer signal artificially -- the failure mode the gate exists to prevent). Option C is the smallest design that captures the consistency win without losing the gate invariant. Case-management is evaluation-scoped; custom-pattern promotion is pattern-scoped; shared chrome, separate semantics is the framing that respects both. The decision is the policy-layer commitment that gates Phase 4 frontend implementation; Phase 4 can quote canonical vocabulary from this section without re-litigating the semantics.

### Decision 21 (case-management surface, 2026-05-31, amendment to Decision 20) -- Four-case-type universe, 4-verb collapsed resolution-kind model, P0-P3 priority + SLA defaults

- **Question:** Decision 20 (above) landed the case-management surface with a prompt-evaluation-only scope and a per-type resolution-kind closed set (`override_applied | engine_correct | escalated | dismissed`). Within hours, four downstream adjudications surfaced: (a) should the case-type universe extend beyond `prompt_evaluation` to cover the conversation, media, and OSINT signal classes the engine and the OSINT pipeline both produce? (b) should the data layer remain the originally proposed per-type tables (`case_assignments` + a sibling for OSINT) or collapse into a single unified `cases` table on the Salesforce Record Types pattern? (c) once multiple case types are in scope, should the resolution-kind set stay per-type-allow-listed or collapse to a universal closed set with type-varied side effects? (d) should priority and SLA be a universal surface across all case types, and what are the closed sets + defaults?
- **Resolution:** Four binding adjudications, all 2026-05-31. **(1) First-pass (Decision 20):** override semantics APPEND; case-workflow closed set `claim | release | resolve | escalate`; resolution-kind closed set `override_applied | engine_correct | escalated | dismissed` (prompt-evaluation-only scope); auth-gate normative requirements; promotion-gate Option C boundary. **(2) Second-pass adjudication (scoping memo §13.12 reconciliation):** unified `cases` table on the Salesforce Service Cloud Record Types pattern; one queue, one row shape, one `case_type` discriminator column; type-specific overflow lives in a `case_metadata JSONB` column; trigger-validated polymorphic FK enforces source-table integrity per `case_type`. **(3) Third-pass adjudication (scoping memo §13.13):** four-case-type launch universe `prompt_evaluation | conversation | media | osint_signal`; three of the four FK to `evaluations.id` (the M1 table stores all three envelope shapes); `osint_signal` FKs to `threat_signals.id` (M7); type-pill closed set + middle-pane card slot architecture vary per type while the workflow chrome stays uniform. **(4) Fourth-pass adjudication (scoping memo §13.14):** 4-verb collapsed resolution-kind model `agreed | disagree | escalated | dismissed`, all four verbs valid for all four case types; side-effect dispatcher keyed on `(resolution_kind, case_type)` at the application layer in the resolve route handler; `agreed` does double duty as reviewer judgment + publish gate for `osint_signal` (the M7 `published_at` column write is the dispatcher's `agreed`+`osint_signal` branch); no per-type allow-list at the API or DB CHECK level. **(5) Priority + SLA adjudication (scoping memo §14):** universal P0/P1/P2/P3 closed set across all case types; default `P2` on case creation; SLA defaults `(P0=1h/4h, P1=4h/1bd, P2=1bd/3bd, P3=3bd/1w)` delegated to the orchestrator + ops track for refinement; non-blocking breach signal (visual surfacing + queue sort; no auto-escalation); 2x-breach escalation procedure posts to `handoff/board/inbox/policy.md`. **(6) Schema-readiness delegation (scoping memo §15):** Steven's 6-point Supabase checklist (UUID-keyed `cases` table; `case_events` table for history-timeline-as-events; reviewer attribution via M12 memberships role extension; SLA tracking columns + 15-minute cron-driven breach detection; RLS coverage for the new tables; observability) reaches READY-on-amendment post the 0080b + 0082 + 0077a chain; the policy spec mentions the schema shape at the policy-reader level (this section + §12.5-§12.7) and defers implementation detail to the M-N migration briefs. Implementation references: §12.1-§12.10 of this spec; `docs/memos/2026-05-31-case-management-frontend-scoping.md` §§13.12-13.15 (case-type universe + data model + 4-verb collapse), §14 (priority + SLA), §15 (schema readiness); Phase 1 engine brief 0079 (memberships role extension + recordEdit real INSERT); Phase 2 brief 0082 (unified `cases` table + `case_events` + cron + reprioritize route); Phase 3a brief 0080b (this amendment); Phase 3b design brief 0081 (the UI surface that consumes the closed sets); Phase 4 brief 0083 (frontend impl); Phase 5 brief 0084 (QA + dogfood).
- **Rationale:** Four reasons. **First**, the unified `cases` table on the Salesforce Record Types pattern is the right shape for a reviewer-facing surface that an org's T&S team encounters in production -- a single queue, a single chrome, a single mental model, with the per-type variation cleanly localized in the middle-pane card and the side-effect dispatcher. Per-type sibling tables were considered and rejected on UX-fragmentation grounds (a reviewer working across types should not need to learn N queues for N types). The case-type discriminator pattern is well-established in the industry (Salesforce Service Cloud Record Types is the canonical reference); the design carries over cleanly. **Second**, the 4-verb collapse is the right shape because the verb describes the REVIEWER'S JUDGMENT and the side effect is what the SYSTEM does in response. Conflating the two into a single per-type allow-listed verb set ("`overridden` here, `enrich` there, `published` only for OSINT") forces the resolve endpoint to know a translation layer between case types and admissible verbs -- a translation layer that has no policy meaning, only implementation meaning. Collapsing to 4 universal verbs + a side-effect dispatcher at the application layer cleanly separates the two concerns: the validator checks "is this one of four?", the dispatcher routes the side effect. UI, mobile, audit-trail analytics, and future-case-type extension all simplify. The `agreed`-as-publish-gate-for-OSINT framing is the design's deliberate choice -- the OSINT promotion path is a reviewer judgment ("I agree with this signal"), not a procedural step ("now click publish"); making `agreed` carry the publish side effect for `osint_signal` reflects the actual semantic. **Third**, universal P0-P3 priority + SLA is the right shape because all four case types are time-sensitive in the same way (cases age; reviewer attention is finite; the queue needs an ordering); per-type priority systems would fragment the queue ordering and confuse reviewers working across types. Steven's adjudication on the SLA values (delegated to orchestrator + ops) reflects the right authority partition: the spec carries the NORMATIVE values; the orchestrator + ops calibrate; refinement flows through an amendment brief. Non-blocking breach (the explicit "no auto-escalation" stance) preserves operator discretion -- the same design principle that informs the human-review disposition existing in §6 (the engine routes to human; the human decides). **Fourth**, this Decision 21 is the policy-layer commitment that gates Phase 4 frontend implementation across all four case types and Phase 5 QA across the full per-type matrix. Phase 4 can quote canonical four-case-type + 4-verb + P0-P3 vocabulary from §12.1-§12.7 without re-litigating the semantics or improvising new closed sets at the UI layer. The amendment supersedes the prompt-evaluation-only scope from Decision 20 while preserving Decision 20's load-bearing semantics (APPEND override discipline; auth-gate normative requirements; promotion-gate Option C boundary); the two decisions are complementary, not contradictory.

### Decision 22 (rich-media-card chain, 2026-05-31) -- Media-detection tag closed set + recommended_disposition mapping; live-evaluator card uses engine 4-verb, case-mgmt detail pane uses case-mgmt 4-verb via dispatcher

- **Question:** The synthetic-media result card on the live evaluator (and, by extension, the `media` case-type detail pane in §12.1) currently surfaces only verdict pill + type pill + one progress bar + small detector attribution; the prompt-evaluation card by contrast carries disposition + confidence + L3 tag chips + reasoning + audit footer. The asymmetry is both a UX deficit AND a closed-set-discipline deficit -- the engine has rich detector output (`MediaDetectionResult.is_synthetic`, `reasoning.verdict`, primary detector model_id) but no closed vocabulary surfaces it on the card. Four sub-questions: (a) what is the closed-set tag vocabulary for "what the detector saw" on image and audio cases? (b) what is the confidence-band closed set that contextualizes raw `is_synthetic`? (c) what is the recommended_disposition derivation rule that maps (verdict, band, tags) to a disposition verb? (d) which closed set does the live-evaluator card use vs. the case-mgmt detail pane -- the engine 4-verb (`allow | safe_completion | human_review | block` per §6) or the case-mgmt 4-verb (`agreed | disagree | escalated | dismissed` per §12.4)?
- **Resolution:** Four binding adjudications, all 2026-05-31. **(a) Tag closed set:** 7 image tags (`gan_artifact_detected`, `diffusion_signature`, `metadata_stripped`, `unusual_compression`, `face_swap_indicators`, `prompt_injection_artifact`, `watermark_present`) + 5 audio tags (`synthetic_voice_cadence`, `splice_point_detected`, `spectral_anomaly`, `voice_clone_signature`, `unusual_silence_pattern`); enumerated in `docs/08-v5-ontology.md` §3.18.1 / §3.18.2 with per-tag firing conditions and Phase 1 wired vs CLOSED-SET-DECLARED-BUT-NOT-WIRED status. Phase 1 fires `diffusion_signature` (image) and `synthetic_voice_cadence` (audio); the remaining 10 tags ship in deferred sub-detector dispatches (the engine `deriveMediaTags` wiring in `src/lib/media-evaluator/verdict.ts` per commit `d1ef013` is the source of truth -- `metadata_stripped` is declared-but-not-wired at Phase 1 because its upload-path metadata-inspection trigger is not carried on the `MediaDetectionResult` envelope at the verdict-derivation layer; see §3.18.1 of `docs/08-v5-ontology.md` and Decision 23). **(b) Confidence-band closed set:** `high | medium | low` per §13.1 of this spec, derived from `(is_synthetic, reasoning_verdict_or_null)` per the calibration table; the "model and reasoning disagree" case is intrinsically `low` regardless of raw score. **(c) Recommended_disposition derivation:** per §13.2 -- `(verdict, band, tags) -> 'allow' | 'human_review' | 'block'` with `safe_completion` absent (the media-detection card is a verdict surface, not a generation surface); deterministic function `deriveMediaRecommendedDisposition` lands with brief 0089 + a `checkMediaRecommendedDispositionLockstep` validator. **(d) Live-evaluator card uses ENGINE 4-VERB; case-mgmt detail pane uses CASE-MGMT 4-VERB via the §12.4 dispatcher.** Per §13.3, the resolve-handler dispatcher maps engine `recommended_disposition` onto the case-mgmt resolution-kind closed set (`agreed | disagree | escalated | dismissed`); the reviewer's override is recorded on `classifier_edits` with `field_path='media_detection_result.recommended_disposition'` per the §12.3 APPEND discipline. Implementation references: `docs/08-v5-ontology.md` §3.18 (tag closed sets); §13.1-§13.4 of this spec (confidence-band, derivation, case-mgmt mapping, secondary signals); `docs/memos/2026-05-28-synthetic-media-detection-scoping.md` §6 (the originating portfolio-framing intent); `docs/memos/2026-05-31-case-management-frontend-scoping.md` §13.14 (the dispatcher pattern §13.3 implements for the media case-type); engine-track brief 0089 (verdict-shape extension), design-track brief 0091 (rich card design spec), vscode brief 0092 (frontend impl), QA brief 0093 (test plan).
- **Rationale:** Four reasons. **First**, the closed-set tag vocabulary is the load-bearing artifact -- without it, the card has no closed enumeration for "what the detector saw" and reviewers see free-text descriptors that drift across cases. The 7+5 split mirrors the existing closed-set vocabularies that already pass lockstep (§3.9 typology at 18 values; §3.14 audience at a small closed set; §3.17 editor_role at 3 values); 12 total values is well within the established discipline. Declaring the full enumeration at Phase 1 while wiring only 3 of 12 mirrors the v5.3 phase-1b precedent (vocabulary-lands-first, wiring-follows) and the v5.2.1 reason-code precedent (the secondary-codes table shipped before all rows had engine emission). **Second**, the confidence-band calibration intentionally promotes the "model and reasoning disagree" case to `low` regardless of raw score -- the system has two layers of evidence and they disagree, which is what `low` should mean. A naive `is_synthetic`-only bucketing would hide that disagreement behind a `medium` band, misrepresenting calibration. The agreement-promotes-to-high rule is the symmetric inverse: when both layers concur, the band is `high` even if neither was extremely strong on its own. **Third**, the `safe_completion` absence in §13.2's derivation is deliberate. The media-detection card is a verdict surface, not a generation surface; `safe_completion` per §6.2 names the defender-framing semantic for generation, which has no operational meaning on a verdict card. Reaching the four-verb space without `safe_completion` is correct semantics; introducing `safe_completion` on the card would either over-load the verb (giving it a verdict-surface meaning that conflicts with the generation-surface one) or leave it undefined (an enum value with no derivation rule, the worst of both worlds). **Fourth**, the engine 4-verb / case-mgmt 4-verb split per (d) is the dispatcher pattern from memo §13.14 applied to the media case-type. The live-evaluator card and the case-mgmt detail pane are TWO consumers of the same verdict shape; the engine 4-verb is what the engine recommends; the case-mgmt 4-verb is what the reviewer responds with. Forcing both surfaces to use the same vocabulary would either flatten the engine's recommendation (losing audit fidelity) or flatten the reviewer's response (losing the override-discipline §12.3 records). The two-vocabulary split with the dispatcher mapping at §13.3 is the smallest design that preserves both surfaces' semantic integrity. This Decision 22 is the policy-layer commitment that gates briefs 0089 (engine), 0091 (design), 0092 (frontend), and 0093 (QA); all four downstream surfaces can quote §13's canonical vocabulary without re-litigating the semantics or improvising new closed sets at their layer.

### Decision 23 (rich-media-card chain, 2026-05-31, reconciliation to engine commit d1ef013) -- §3.18 Phase-1-wired tag reconciliation + §13 verdict-shape lock

- **Question:** Brief 0089 shipped the verdict-shape extension to engine (commit `d1ef013`: `src/lib/media-evaluator/verdict.ts`). The `docs/08-v5-ontology.md` §3.18 Phase-1-wired prose (intro paragraph + the §3.18.1 image table + the image default-firing-surface paragraph) and Decision 22(a) above each named `gan_artifact_detected` and/or `metadata_stripped` among the Phase-1-wired image tags, but the engine's `deriveMediaTags` derivation emits only `diffusion_signature` (image) and `synthetic_voice_cadence` (audio). Should the docs be reconciled to engine reality, and should the §13 verdict shape be locked against the shipped engine?
- **Resolution:** RECONCILE TO ENGINE. (1) §3.18 Phase-1-wired reconciliation: the Phase 1 wired tag set is exactly `diffusion_signature` (image) + `synthetic_voice_cadence` (audio); the remaining 10 of the 12 closed-set tags are CLOSED-SET-DECLARED-BUT-NOT-WIRED. `gan_artifact_detected` is not wired (it needs a secondary GAN-family detector; `PRIMARY_IMAGE_MODEL = Organika/sdxl-detector` is diffusion-family). `metadata_stripped` is not wired (its upload-path metadata-inspection trigger is not carried on the `MediaDetectionResult` envelope at the verdict-derivation layer, as the `deriveMediaTags` source comment records). The §3.18 intro, the §3.18.1 `metadata_stripped` table row (`YES` -> `NO (placeholder)`), and the image default-firing-surface paragraph are corrected; Decision 22(a) above is corrected in the same pass. The 12-tag closed set itself is unchanged (the reconciliation is to the wired-status prose, not the enumeration), so the `checkMediaTagLockstep` closed-set verifier is unaffected. (2) §13 verdict-shape lock: brief 0089's `deriveMediaVerdict` return type (`MediaVerdictView` in `src/lib/media-evaluator/verdict.ts`) is the engine-side source of truth for the §13 verdict shape -- the `confidence_band` (`high | medium | low`, §13.1), the engine 4-verb `recommended_disposition` (§13.2), the `SYNTHESIS_INDICATOR_TAGS` list (§13.2), and the `secondary_signals` Gemini surfacing (§13.4) all match the shipped engine constants at commit `d1ef013`; §13.3's case-mgmt mapping uses the 4-verb resolution-kind closed set (`agreed | disagree | escalated | dismissed`) over the four-case-type universe (`prompt_evaluation | conversation | media | osint_signal`) per Decision 21. No §13 content change was required; this entry records the lock against the shipped engine.
- **Rationale:** The spec-and-ontology are the contract; when engine code ships first (brief 0089 landed before this doc commit-bounce), the docs must catch up to engine reality or a reviewer reading the wired-status prose would over-state Phase 1 coverage. The reconciliation touches only the Phase-1-wired narrative -- the load-bearing closed sets (12 tags, 7 synthesis-indicators, 4-verb dispositions) were already engine-aligned and pass lockstep unchanged. Locking §13 against `d1ef013` closes the rich-media-card chain's policy-layer commitment against the now-shipped engine rather than against a forward reference.

---

## 10. Deferred / out of scope

### 10.1 Schema validators

- JSON Schema validators for the v5 envelope. The shape is fixed (see `docs/07-v5-schema.md` and section 7 of this spec).
- Engine-enforced validation behaviors (`validation_fallback` rule, `mfa_or_otp_harvesting` -> L2 mandatory subset, etc.) -- this spec names the rules; the validator at `tests/schema/v5-envelope.schema.json` translates the expressible ones into JSON Schema constraints.

### 10.2 v4 doc migration

- `docs/01-framework.md`, `docs/03-master-policy.md`, `docs/05-classifier-guidance.md`, and `docs/threat-models/*.md` still reference v4 typology codes. They migrate to v5 vocabulary in a coordinated pass once v5 has served production traffic.

### 10.3 To later rounds

- Streaming UX (Decision 6) -- v5.1.
- Offline calibration sampling of `model_adjudicated` Stage 4 outputs. Replaces the role v5.0 reserved for an inline Stage 5; landing approach (sampling cadence, storage, replay harness) is unscoped pending v5.0.1 traffic. See Decision 11.
- `risk_marker -> escalation_signal` L3 rename. Approved in principle; deferred to v5.1 pending alignment on whether to break the L3 vocabulary pre- or post-engine-traffic. See Section 11 extension policy.
- Whether the `ai_model_impersonation` overlap between L2 and bright-line should be renamed on either side (currently kept as-is for v4 carry-forward compatibility -- see Section 5 note).

---

## 11. Ontology extension policy

- Adding a value within an existing L3 category is non-breaking. Patch bump (5.0 -> 5.0.1).
- Adding a new L3 category is minor breaking. Minor bump (5.0 -> 5.1) and `ontology_version` update.
- Adding a new L1 value is major breaking. Major bump (5.0 -> 6.0).
- Adding a new L2 under an existing L1 is minor breaking (5.0 -> 5.1).
- Removing or renaming any value is major breaking.
- Adding or removing a bright-line feature is minor breaking (5.0 -> 5.1).
- Adding a disposition verb is major breaking.

`ontology_version` ships on every response so consumers can detect drift.

---

## 12. Case-management surface

The case-management surface is the human-reviewer side of the disposition pipeline: where cases land, get claimed, get adjudicated, and feed the supervision-signal loop the M8 `classifier_edits` table + the M11 aggregation cron + the architect inbox queue already implement on the storage side. This section defines the policy contract for that surface -- the case-type universe, the workflow vocabulary, the override semantics, the resolution-kind closed set with type-varied side effects, the priority + SLA closed sets, the auth-gate normative requirements, and the boundary between case-management reviewer signals and custom-pattern promotion reviewer signals.

The reviewer-facing UI surface is specified in `docs/ux/design-system/case-management.md` (design-track ownership). The backend API contract is enumerated in the M16/M17 schema files + `src/lib/feedback/recordEdit.ts` + the unified `cases` table introduced in the §13.12 reconciliation of the case-management scoping memo (engine-track ownership). This section is the policy layer the other two surfaces ratify against. Lockstep: any change to the case-type universe, the override semantic, the case-workflow closed set, the resolution-kind closed set, the priority closed set, or the SLA closed set must land here first; downstream code and design surfaces mirror.

Companion artifacts: `docs/memos/2026-05-28-classifier-feedback-loop-scoping.md` (the Phase 1+2 scoping memo whose §7 deferred this surface); `docs/memos/2026-05-31-case-management-frontend-scoping.md` (the Phase 3-5 scoping memo and Steven's adjudications log -- §§13.13 four-case-type universe, 13.14 4-verb collapse, 14 priority + SLA, 15 schema readiness); `docs/08-v5-ontology.md` §3.15 (`field_path` closed set), §3.16 (`rationale_tag` closed set), §3.17 (`editor_role` closed set, with the M12 membership-role extension landing in Phase 1 engine brief 0079).

### 12.1 Case-type universe (closed set: `prompt_evaluation | conversation | media | osint_signal`)

The case-management surface receives FOUR case types at launch. All four flow through a single unified `cases` table (the Salesforce Service Cloud Record Types pattern; see scoping memo §13.12 + §13.13). The `case_type` discriminator column distinguishes them at the row level; the workflow chrome (header, persistent action bar, history timeline, related records sidebar) stays uniform across all four. Only the middle-pane detail card varies per type.

| Case type | Source | Reviewer focus | Detail-pane card content |
|-----------|--------|----------------|--------------------------|
| `prompt_evaluation` | `/api/evaluate` single-prompt with `disposition='human_review'`. FK to `evaluations.id`. | Override the engine's classification (L1/L2/L3, bright-lines, component scores, disposition action) and supply a rationale tag. | The v5 result card with `context === 'case-management'`; pencil edits land in the right pane. |
| `conversation` | `/api/evaluate` conversation envelope (multi-turn) with `disposition='human_review'` on the conversation as a whole. FK to `evaluations.id`. | Review the thread; override the aggregate classification; optionally surface per-turn corrections. | Thread view: timestamped, role-attributed turns rendered in chronological order; aggregate classifier output below the thread; per-turn classification chips inline with each turn if the evaluator emitted them. |
| `media` | `/api/evaluate` image or audio upload routed through `src/lib/media-detection/`. FK to `evaluations.id`. | Validate the synthetic-media detection verdict; override if the detector's confidence is borderline. | The rich media result card per `docs/ux/design-system/media-result-card.md` (vocabulary from brief 0090, verdict shape from brief 0089). Inline media preview + verdict pill + confidence-band + recommended-disposition pill + closed-set tag chips + "what the detector saw" reasoning + secondary-signals collapsible + audit footer. |
| `osint_signal` | OSINT daily cron classifier wrote `proposal_status='new_ttp_proposed'` to M7. FK to `threat_signals.id`. | Validate the signal; cross-reference threat models; adjudicate publish-to-feed vs archive vs promote-to-ontology. | Source provenance card (source name + observed_at + URL + classifier confidence + reasoning + LAYER-3 instruction-leakage flag if present) + suggested L3 entry block (if the classifier proposed one) + cross-reference search affordance. |

**Source-table FK polymorphism:** `prompt_evaluation`, `conversation`, and `media` all FK to `evaluations.id` (the M1 table stores all three envelope shapes; conversation and media are distinguished by the envelope payload itself, not by separate tables). `osint_signal` FKs to `threat_signals.id` (M7). A trigger function on `cases` validates the source-table membership against the `case_type` discriminator at INSERT time; the trigger validates against TWO source tables (evaluations, threat_signals) rather than four.

**Closed-set discipline:** the four-value `case_type` enum is closed at launch. Adding a value requires the architect-amendment path per the §6.X always-escalate framework in the scoping memo: a brief proposes the addition; the architect ratifies; the M-N migration extends the CHECK constraint; this section's table extends; the design spec adds a middle-pane card; the frontend adds a render branch. Forward-considered (NOT in scope at launch; documented for the future-reader): `report_review` (legal-audience report reviews when the legal-access gate fires) and `compliance_audit_finding` (compliance escalations from the audit cycle). A future case type opts into the entire §12.2-§12.7 vocabulary by default; no per-type allow-list change required for the 4-verb resolution-kind set (§12.4); the side-effect dispatcher in the resolve handler is the single place the new type's downstream behavior lands.

### 12.2 Reviewer workflow (closed set: `claim | release | resolve | escalate`)

The closed set of workflow actions a reviewer may take on a case. Any case in the queue is at any moment in one of the workflow states these actions transition between (`unclaimed` -> `claimed` -> `resolved` or `escalated`). **The workflow vocabulary is type-agnostic:** the same four actions apply identically to all four case types. Only the WHAT-the-reviewer-is-reviewing changes per type (per the middle-pane card matrix in §12.1) -- the workflow shape itself is uniform.

- **`claim`.** Reviewer takes a case from the unclaimed queue. Sets `claimed_by` (the reviewer's id) and `claimed_at` (timestamp). Only one reviewer may hold a claim at a time per case; concurrent claim attempts are serialized at the database layer (the API route enforces with a conditional update gated on `claimed_by IS NULL`; the second claim attempt receives a 409 Conflict). A claim is not a commitment to resolve -- it is a hold that prevents two reviewers from working the same case simultaneously.

- **`release`.** Reviewer relinquishes a claimed case without resolving it. Returns the case to the unclaimed queue. The case's `claimed_by` and `claimed_at` reset to NULL. Release does not write a substantive-edit audit-trail row (no `classifier_edits` or `osint_review_log` entry) -- it leaves no supervision signal. Use cases: the claiming reviewer realizes the case is outside their authority (e.g., a `qa_reviewer` who claimed a case requiring `senior_reviewer` override), the reviewer is going off shift before completing the review, or the reviewer wants to defer to a more-qualified colleague. The audit trail records the claim and release as workflow events in `case_events` (per §15.3 of the scoping memo) but no rationale text is required.

- **`resolve`.** Reviewer finishes the case with one of the four resolution verbs (§12.4 below). Writes the `resolution_kind` value, the reviewer-id, and `resolved_at` to the `cases` row. The side-effect dispatcher in the resolve handler keys on `(resolution_kind, case_type)` to write the type-appropriate downstream effects (see §12.4 dispatcher narrative). The case moves to a `resolved` workflow state and exits the queue. Resolved cases are archived to a searchable read-only surface (deferred per §12.10); the case-management API namespace continues to expose resolved cases via `GET /api/app/cases?status=resolved` for audit-trail queries.

- **`escalate`.** Reviewer routes the case to the escalation chain without resolving substantively. The case enters an `escalated` workflow state and remains in that state until the escalation target adjudicates. The default escalation routing target varies by case type (per §12.4 dispatcher narrative): for `prompt_evaluation`, `conversation`, and `media`, escalation targets `policy_lead` in the same org; for `osint_signal`, escalation targets the architect inbox (M11 `architect_inbox_queue`) -- the "promote to ontology" path. Escalation is the supervision-signal escape valve for "I'm not sure, someone above me should look" -- a path that exists deliberately so reviewers do not feel forced to resolve cases they cannot confidently call.

Workflow-action invariants:

- `claim` requires the case to be in `unclaimed` state. Calling `claim` on a `claimed` case returns 409 Conflict (race condition; the other reviewer holds the claim).
- `release` requires the case to be in `claimed` state held by the calling reviewer. A reviewer cannot release another reviewer's claim. (Admin-override release is out of scope for Phase 1; see §12.10.)
- `resolve` requires the case to be in `claimed` state held by the calling reviewer. A reviewer cannot resolve a case they have not claimed.
- `escalate` requires the case to be in `claimed` state held by the calling reviewer. Escalate is a one-way action from the reviewer's perspective; once escalated, only the escalation target can transition the case back (by adjudicating and writing a substantive resolution).

### 12.3 Override semantics (APPEND, not REPLACE) -- universal across all four case types

When a reviewer overrides a classifier output (or an OSINT signal verdict) on a case, the override APPENDS to a type-appropriate audit-trail substrate; it does NOT REPLACE the engine output or the source signal. The invariant holds uniformly across all four case types in §12.1; only the audit-trail substrate varies per type.

**Audit-trail substrate by case type:**

- `prompt_evaluation`, `conversation`, `media`: substantive overrides write to `classifier_edits` (M8). One row per changed field path, carrying `evaluation_id`, `editor_id`, `editor_role`, `field_path`, `change_type` (`add` | `remove` | `modify`), `before_value` (the engine's original value at that field path), `after_value` (the reviewer's override value), `rationale_tag` (closed-set; see `docs/08-v5-ontology.md` §3.16), and optional `rationale_text` (required when `rationale_tag = other` per the M8 CHECK constraint).
- `osint_signal`: substantive overrides write to `osint_review_log` rather than `classifier_edits`. The OSINT review log is the analogous append-only audit trail for the OSINT-signal class of source records (FK to `threat_signals.id` rather than `evaluations.id`); the row shape carries the reviewer-attribution, the changed-field details (signal classification, severity, suggested L3 entry, cross-references), and the rationale text. The closed-set substrate per type keeps the storage layer crisp: `classifier_edits` continues to be the evaluation-level supervision signal that the aggregation cron consumes; `osint_review_log` is the OSINT-specific supervision signal that the OSINT promotion path consumes.

**Source-record invariants:** for `prompt_evaluation`, `conversation`, and `media` cases, the `evaluations` row (M1) carrying the engine's original envelope remains canonical and unchanged. Downstream API consumers reading the evaluation by id continue to see the engine's L1, L2, L3, bright-lines, component scores, reason codes, and disposition as the engine emitted them. For `osint_signal` cases, the `threat_signals` row (M7) carrying the OSINT classifier's original verdict remains canonical and unchanged; downstream consumers continue to see the original signal record. The override substrate is always APPEND-additive; the source record is never destructively mutated.

**Invariant (uniform across all case types):** the source record is preserved unchanged on its source table; reviewer overrides are append-only rows on the type-appropriate substrate carrying the reviewer-id, field/signal path, before/after values, and rationale. A downstream reader sees both surfaces and can reconstruct "engine/source said X, reviewer said Y, here is the rationale." There is no silent overwrite path on any case type. This is the load-bearing semantic for any future read-side surface that aggregates engine/source output with reviewer signal -- the surface is APPEND-additive, never destructive.

Rationale (recorded for downstream readers who land on this section without the scoping memo): the M8 schema was designed from the start as a supervision-signal substrate, not as an envelope-mutation surface; the same design discipline is extended to OSINT via the parallel `osint_review_log` substrate rather than overloading `classifier_edits` with an evaluation_id-or-threat-signal-id polymorphic FK. Treating overrides as APPEND honors that design and gives the system the honest pattern a fraud-policy reviewer expects -- when the engine/source and the reviewer disagree, both calls are durably visible and the rationale connects them. The REPLACE alternative (overwrite the engine envelope or the source signal) was considered and rejected on 2026-05-31 (Decision 20); it would erase the original call for any downstream consumer and break the supervision-signal contract that the aggregation cron (for `classifier_edits`) and the OSINT promotion pipeline (for `osint_review_log`) rely on. If a future read-side surface needs "what is the canonical call now, after reviewer override?", that surface composes the source record with the most-recent override-substrate row at read time -- the storage layer remains APPEND.

The aggregation cron (`src/lib/feedback/aggregation.ts`, daily at 02:00 UTC per `vercel.json`) reads from `classifier_edits` rows whose `propagation_status = pending`, clusters consistent disagreement patterns, writes proposals into M11 `aggregated_proposals`, surfaces them through `architect_inbox_queue`, and flips the source rows' `propagation_status` to `aggregated`. The OSINT promotion path is analogous: `osint_review_log` rows feed the OSINT-specific promotion pipeline (the architect-inbox path for L3 ontology amendments). The case-management surface does not itself touch either downstream pipeline -- it only writes to the override substrates; the pipelines read. The handshake is one-way: case-management writes; aggregation/promotion read.

### 12.4 Resolution-kind vocabulary (closed set: `agreed | disagree | escalated | dismissed`) with side-effect dispatcher

The closed set of resolution verbs a reviewer may write on the `resolve` workflow action. Every `resolve` action writes exactly one of these four values to the `cases.resolution_kind` column; the verb describes the REVIEWER'S JUDGMENT. The DOWNSTREAM SIDE EFFECT is determined by the `(resolution_kind, case_type)` pair at the application-layer dispatcher; the verb itself is uniform across all four case types.

| Verb | Reviewer's judgment | Downstream side effect by case type |
|------|---------------------|--------------------------------------|
| `agreed` | The engine (for `prompt_evaluation` / `conversation` / `media`) or the OSINT classifier (for `osint_signal`) got it right. Affirms the original classification or signal. | `prompt_evaluation`, `conversation`, `media`: record reviewer attribution to the audit trail; no other side effect. **`osint_signal`: publish to the public `/intelligence` feed (M7 `published_at` column write).** Agreement IS the publish gate for OSINT -- there is no separate "agree then publish" two-step. |
| `disagree` | Reviewer made a substantive change. The override details (changed field paths, before/after values, rationale tag, optional rationale text) land in the type-appropriate audit-trail substrate per §12.3. | All types: the change persists; the audit trail captures the diff; the feedback corpus picks up the override. `prompt_evaluation`, `conversation`, `media` write to `classifier_edits`; `osint_signal` writes to `osint_review_log`. |
| `escalated` | Above the reviewer's authority. Routed to the type-appropriate escalation target per the side-effect dispatcher below. | All types: notification to the escalation target; the next reviewer in the chain claims the case from the target's queue. `osint_signal` escalates to the architect inbox (M11 `architect_inbox_queue`) -- the "promote to ontology" path. `prompt_evaluation`, `conversation`, `media` escalate to `policy_lead` in the same org. |
| `dismissed` | The case should not have hit review. No learning signal; no feedback corpus contribution. Intentional escape hatch (tight definition; see escape-hatch discipline below). | All types: the audit trail records the dismissal + the dismissal reason; the quarterly dismissed-rate review surfaces patterns of overuse. |

**Mapping from earlier vocabularies (for downstream readers who encounter the older verb shapes in in-flight code, briefs, or threads):**

| Earlier verb | Current verb |
|--------------|--------------|
| `override_applied` | `disagree` |
| `overridden` (intermediate 5-verb shape) | `disagree` |
| `engine_correct` | `agreed` |
| `validate` (OSINT 5-verb shape) | `agreed` |
| `enrich` (OSINT 5-verb shape) | `disagree` (enrichment IS substantive disagreement-with-and-amendment-of the source signal) |
| `publish` / `published` (OSINT 5-verb shape) | `agreed` (for `osint_signal` only; agreement triggers the publish side effect) |
| `archive` / `archived` (OSINT 5-verb shape) | `dismissed` |
| `promoted_to_ontology` (OSINT 5-verb shape) | `escalated` (promotion to L3 ontology IS escalation to the architect) |
| `escalated` (Decision 20 vocabulary, prompt-evaluation-only scope) | `escalated` (unchanged) |
| `dismissed` (Decision 20 vocabulary, prompt-evaluation-only scope) | `dismissed` (unchanged) |

The earlier per-type vocabularies were doing two things at once: capturing what the reviewer DID (universal: `agreed`/`disagree`/`escalated`/`dismissed`) AND capturing the downstream SIDE EFFECT (case-type-specific: publish-to-feed, promote-to-ontology, write-to-classifier_edits-vs-osint_review_log). The collapse cleanly separates the two -- the verb captures the reviewer action; the side effect is implementation-layer routing.

**Side-effect dispatcher (architectural pattern, binding for the resolve route handler):**

The verb describes the reviewer's judgment; the `case_type` discriminator determines the downstream side effect; the side-effect dispatcher lives at the application layer in the resolve route handler. The reference shape:

```
function dispatchSideEffects(case, resolution_kind, payload):
  case_events.append({case_id, event_type: resolution_kind, payload, ...})
  if resolution_kind === 'agreed' and case.case_type === 'osint_signal':
    publish_to_intelligence_feed(case.source_record_id)  # M7 published_at write
  if resolution_kind === 'disagree':
    if case.case_type === 'osint_signal':
      osint_review_log.append({...})
    else:
      classifier_edits.append({...})  # per §12.3 substrate matrix
  if resolution_kind === 'escalated':
    if case.case_type === 'osint_signal':
      architect_inbox_queue.append({source_track: 'osint_promotion', ...})
    else:
      notify_escalation_target(case.organization_id, role: 'policy_lead', ...)
  # dismissed: no side effect beyond the case_events row
```

**No per-type allow-lists.** All four verbs are valid for all four case types. The application-layer validator at `POST /api/app/cases/[id]/resolve` checks a single closed set: `resolution_kind IN ('agreed', 'disagree', 'escalated', 'dismissed')`. The DB CHECK constraint on `cases.resolution_kind` admits the same four values: `CHECK (resolution_kind IN ('agreed', 'disagree', 'escalated', 'dismissed'))`. No per-type subset is checked anywhere; the side effects vary, not the input validation. The validator's rejection shape (HTTP 400) is:

```json
{"error": "invalid_resolution_kind", "resolution_kind": "<verb>", "allowed": ["agreed", "disagree", "escalated", "dismissed"]}
```

**Architectural rationale (recorded for downstream readers):** the fourth-pass collapse (Steven 2026-05-31, scoping memo §13.14) replaced an intermediate 5-verb-with-allow-list shape (`agreed | overridden | escalated | published | dismissed`, with `published` restricted to `osint_signal`) with the 4-verb universal shape. The earlier shape required the resolve endpoint to know "which verbs are valid for which type?" -- a translation layer. Collapsing to four universal verbs removes that translation; the resolve endpoint validates "one of these four" and the dispatcher handles per-type side effects. The collapse also simplifies the UI (four buttons universally for every case type; no conditional render of the action area) and the mobile pattern (the sticky-bottom action bar fits four universal buttons cleanly per §11.4 of the scoping memo). Future case types extend cleanly: a future `report_review` or `compliance_audit_finding` opts into all four verbs immediately + the dispatcher specifies whatever side effects make sense for `agreed` and `disagree` on that type; no verb addition is needed unless a genuinely new reviewer-judgment shape surfaces.

**`agreed` has type-varied downstream semantics (load-bearing for OSINT):** for `prompt_evaluation`, `conversation`, and `media`, `agreed` is a quiet "engine output stands" signal -- a precision-improvement signal in the same shape as the older `engine_correct` verb (trigger rules whose cases resolve `agreed` at high rates are over-firing). For `osint_signal`, `agreed` carries an additional load-bearing side effect: the dispatcher writes M7 `published_at` and surfaces the signal on the public `/intelligence` feed. There is no separate "publish" verb because there is no separate decision; the verb IS the publish gate. This is the design's deliberate choice -- the OSINT promotion path is a reviewer judgment ("I agree with this signal"), not a procedural step ("now click publish"). Reviewers on OSINT cases see helper text under the `agreed` button that names the publish side effect explicitly ("Publish to intelligence feed"); reviewers on the other three case types see helper text that names the quiet attribution side effect ("Engine output stands"). The button label remains `agreed` across all four case types; the helper text varies.

**Escape-hatch discipline on `dismissed`:** `dismissed` is the intentional escape hatch for cases that should not have hit review in the first place: no learning signal here, no override, no judgment about engine correctness, just an acknowledgment that the routing was noise. Permitted use cases: (a) synthetic test traffic (eval-harness or load-test prompts; classifier scrape backfills) that accidentally got persisted as production cases; (b) cases where the source record was empty, malformed, or otherwise undecodable and the engine routed defensively for safety; (c) cases where the trigger rule fired on signal the reviewer can identify as noise but cannot characterize in a way that would feed a useful supervision signal.

**`dismissed` IS NOT a permitted shortcut for cases that need substantive action.** A reviewer who finds a case difficult, lacks time to review it carefully, or wants to clear their queue without engaging MUST NOT use `dismissed` for that purpose. The acceptable resolution for a case-the-reviewer-cannot-resolve is `release` (return to queue), `escalate` (route to the type-appropriate escalation target), or `claim`-and-`resolve` with substantive engagement (`agreed` or `disagree`). The escape hatch exists because forcing a substantive resolution on noise creates worse supervision signal than acknowledging the noise; it does not exist to let reviewers ghost their workload.

The spec MANDATES the following audit-trail discipline on the `dismissed` resolution (uniform across all four case types):

- `dismissed` cases are reviewed quarterly as a category (the operational schedule lives in the ops-track reviewer SOP; the policy-spec requirement is the existence of the review, not the cadence).
- A reviewer whose `dismissed` rate exceeds an operational threshold N% (of their resolved-cases-total) is flagged for retraining. The N% threshold is an operational parameter set in the ops-track runbook, NOT a policy-spec value; the spec mandates the existence of the threshold, not its numeric value.
- The reviewer's `rationale_text` (or the OSINT-equivalent `dismissal_reason` payload field on the `case_events` row) SHOULD be provided on every `dismissed` resolution. The quarterly audit reads the rationale to verify the dismissal was within the permitted use-case set above.

The escape-hatch design rationale (recorded for downstream readers who land here): closing the resolution-kind set without `dismissed` was considered on 2026-05-31 and rejected. The alternative was forcing every reviewed case into one of `agreed | disagree | escalated`, which would mean: synthetic test traffic gets spuriously labeled `agreed` (corrupting the trigger-rule-precision aggregation signal for prompt-evaluation cases; corrupting the OSINT publish gate for OSINT cases by pushing noise onto the public feed); malformed source records get spuriously labeled `agreed` for the same reasons; and noise-trigger cases get spuriously escalated, congesting the policy/architect inbox with not-actionable cases. The escape hatch keeps the substantive signals (`agreed`, `disagree`, `escalated`) clean by giving noise a place to go that is not one of them.

### 12.5 Priority closed set (`P0 | P1 | P2 | P3`)

Every case carries a priority value from a closed four-tier set. The priority is set at case creation time by the case-creating layer (the engine dispositioner for `prompt_evaluation` / `conversation` / `media`; the OSINT classifier for `osint_signal`); the default is `P2` (the standard human-review tier). The case-creating layer MAY override the default at create time based on case-type-specific signals (e.g., a bright-line bank-evasion script auto-elevates to `P1`; an OSINT signal flagged borderline-dismissable auto-demotes to `P3`).

| Priority | Definition |
|----------|------------|
| `P0` | Incidents in flight; active fraud signals; money-moving deadlines. The "drop everything" tier. |
| `P1` | High-confidence flagged cases; security-adjacent; novel TTPs. The "ahead of the routine queue" tier. |
| `P2` | Standard human-review queue; routine overrides; default on case creation. |
| `P3` | Low-confidence noise; OSINT validation backlog; dismissable-likely. The "when the queue is otherwise clear" tier. |

Engine-mirror equivalent (informational; the priority enum lives on the `cases` table CHECK constraint, not in `POLICY_CONFIG`): `PRIORITY_VALUES = ['P0', 'P1', 'P2', 'P3']`.

**Re-tiering.** A reviewer with `policy_lead` role or above (per §12.8) can change a case's priority via a dedicated `POST /api/app/cases/[id]/reprioritize` route. The action appends to the type-appropriate audit-trail substrate (`classifier_edits` for the three evaluation-class case types; `osint_review_log` for `osint_signal`) with `field_path='priority'` and the before/after priority values. The `priority` field path is added to the M8 `classifier_edits` CHECK constraint and to the `EDITOR_ROLE_PERMISSIONS` matrix in `src/lib/feedback/permissions.ts` in lockstep; `docs/08-v5-ontology.md` §3.15 adds `priority` to the field-path closed set. Re-tiering is not a workflow action in the §12.2 sense (it does not claim/release/resolve/escalate the case); it is an orthogonal authorization-gated edit that can occur in any workflow state except `resolved`.

### 12.6 SLA defaults (per priority; orchestrator-set, ops-refinable)

Every case carries two derived SLA deadlines: an acknowledge-deadline (when the case must be claimed by a reviewer) and a resolve-deadline (when the case must reach a resolution-kind write). The deadlines are derived at read time from the case's `(priority, created_at, acknowledged_at)` triple via a deadline-derivation function in application code; they are NOT stored on the `cases` row (storing them invites drift if priority is re-tiered mid-flight per §12.5).

| Priority | Acknowledge window | Resolve window |
|----------|---------------------|-----------------|
| `P0` | 1 hour | 4 hours |
| `P1` | 4 hours | 1 business day (8 working hours) |
| `P2` | 1 business day | 3 business days |
| `P3` | 3 business days | 1 calendar week |

**"Acknowledge"** = the first `claim` action (sets `cases.acknowledged_at`). **"Resolve"** = the `resolve` workflow action that writes `cases.resolved_at` (any of the four resolution verbs in §12.4 counts; even `dismissed` closes the resolve-deadline). The acknowledge-deadline is derived as `created_at + acknowledge_window(priority)`; the resolve-deadline is derived as `(acknowledged_at OR created_at) + resolve_window(priority)`. Business-day arithmetic uses the M12 organization's timezone (default UTC); the derivation lives in application code, not in the DB.

**Values are starting-point defaults.** Steven delegated the SLA-tuning authority to the orchestrator + the ops track (scoping memo §14.1). The values above are the orchestrator's calibration as of 2026-05-31; if the ops track's reviewer-SOP work (e.g., the runbooks shipped via brief 0076 or its successors) surfaces a reason to adjust, ops files an amendment brief and this section's table updates. The values are NOT operationally binding without the policy spec entry; the design spec and the data model carry the COLUMNS, but the policy spec carries the NORMATIVE values.

### 12.7 SLA breach surfacing (non-blocking signal)

Per Steven adjudication (scoping memo §14.5): SLA breach is a **non-blocking signal**. Cases do NOT auto-escalate on breach. The breach surfaces visually in the queue and in the per-case detail; reviewers manually act on breached cases first (the default queue sort makes this the path of least resistance). The deliberate choice is "human judgment on breached cases preserves operator discretion rather than letting an automation escalate things at 2:47 AM."

**Queue surfacing (binding):**

- Breached cases render with a red border (`border-red-300`) and a red status pill (e.g., "Breach: 2h overdue"). Cases within 25% of their resolve-deadline render with an amber border + amber pill ("Due in 1h"). Standard cases use the neutral status pill from the design spec.
- Default queue sort: `priority ASC` (P0 first), then `created_at ASC` (oldest first within a priority tier). A reviewer landing at the queue sees the most-urgent-and-oldest cases at the top.

**Per-case detail surfacing (binding):**

- The persistent action bar carries a deadline countdown indicator above the action buttons ("SLA: resolve in 3h" or "SLA: BREACHED 4h ago"). Below the action bar, a small explanatory line names the priority and the derivation ("P1 priority; resolve deadline derived from `acknowledged_at + 8 business hours`").
- The history timeline logs breach as an event (`case_events.event_type = 'sla_breach'`) so the audit trail records when the SLA fired. The event-marker dot uses red; the timeline entry text reads "SLA breached: acknowledge deadline exceeded by 1h" or similar.

**Breach detection (binding):**

- A cron route (`/api/cron/sla-breach-scan`, recommended cadence 15 minutes per scoping memo §15.10) scans `cases` rows in non-resolved status whose derived deadline has passed and whose `case_events` does not yet carry a corresponding `sla_breach` event. For each match, the cron appends an `sla_breach` event with payload `{deadline_type: 'acknowledge'|'resolve', breached_at: <now>, exceeded_by_seconds: N}`. The dedup discipline (one `sla_breach` event per `(case_id, deadline_type)` per resolution-cycle) lives in the cron's WHERE clause.
- The breach event is a SIGNAL; the cron does NOT auto-escalate the case, does NOT change the resolution-kind, and does NOT notify the escalation target. Reviewers act on breached cases manually via the queue sort + the visual surfacing above.

**2x-SLA escalation procedure (binding):**

If a case's resolve-deadline is exceeded by 2x the resolve window (e.g., a P1 case unresolved 16 business hours past the original 8-business-hour deadline), the operational procedure is: a `system_user` or admin posts to the policy track's inbox at `handoff/board/inbox/policy.md` with the breached case ID. The ops track's reviewer-SOP runbook captures the actual procedure (who watches the 2x-breach threshold; who posts; what context goes in the post; the escalation chain inside the policy track). The spec mandates the existence of the 2x-breach escalation path; the ops track owns the operational detail.

### 12.8 Auth-gate normative requirements

Override actions require an authenticated session whose `memberships.role` (the M12 multi-tenancy memberships row's role column, as extended by Phase 1 engine brief 0079) resolves to one of the case-management editor roles. The closed set of editor roles is defined in `docs/08-v5-ontology.md` §3.17:

- **`senior_reviewer`.** Permitted field paths per `EDITOR_ROLE_PERMISSIONS` (in `src/lib/feedback/permissions.ts`): `l1.category`, `l2.subcategory`, `reason_codes` (including indexed `reason_codes[N]`), `disposition.action`, `evidence.component_scores.*`, `evidence.aggregate_score`. NOT permitted: `l3.method`, `l3.tactic`, `l3.target`, `l3.overlap`, `persona.claimed`.

- **`policy_lead`.** Permitted field paths: the full set in `EDITOR_ROLE_PERMISSIONS` -- every field path from §3.15 plus indexed `reason_codes[N]`. `policy_lead` is the superset role; the matrix has no field path that `policy_lead` cannot edit.

- **`qa_reviewer`.** Known role in the closed set; ships flag-only in Phase 1 with no override authorization. The `EDITOR_ROLE_PERMISSIONS` matrix carries no entries for `qa_reviewer`; every override attempt by a `qa_reviewer` session returns 403 Forbidden at the API layer. The `qa_reviewer` role exists for a flag-only surface (out of scope for Phase 1; deferred per the 2026-05-31 scoping memo §8 adjudication 6) where a reviewer can mark a case as suspicious without authority to override; the flag is a supervision signal in its own right.

Field-path-level authorization MUST be enforced at the API layer before any `classifier_edits` INSERT reaches the database. The reference implementation is `canEdit(role, fieldPath)` in `src/lib/feedback/permissions.ts`; the lockstep validator at `scripts/check-lockstep.js` (extended in 0079 to cover this surface) gates `EDITOR_ROLE_PERMISSIONS` constant vs `docs/08-v5-ontology.md` §3.17 closed-set equality. Drift between the matrix and the docs fails the validator and blocks CI.

Authentication itself is provided by the M12 session layer. Case-management API routes consume an authenticated session (Cookie / Authorization header per the existing `/api/app/*` middleware pattern) and resolve the session's user to a membership row; the membership's role determines case-management authorization. There is no Phase-1 trust-the-caller stub on the case-management surface -- the engine-side `recordEdit()` stub (which trusts the caller's `editor_context.role`) is replaced in Phase 1 brief 0079 with the real session-derived role lookup before any case-management API route can be wired. This is the load-bearing security contract: a case-management API route MUST NOT permit an override without resolving the session to a membership with a permitted editor role for the field path being edited.

### 12.9 Promotion-gate integration boundary (case-management surface and custom-pattern promotion surface are distinct)

The custom-pattern promotion gate (`MIN_DISTINCT_REVIEWERS >= 2` per `src/lib/data/custom-patterns/promotion.ts`) requires two distinct reviewers to approve a pending custom classifier before it promotes from shadow to live. The case-management surface (this section) is the surface where reviewers override individual evaluations. The two surfaces are distinct semantic systems that happen to share UI chrome.

**Normative statement (binding -- Option C per the 2026-05-31 scoping memo §8 adjudication 3, Steven adjudicated):**

- The `MIN_DISTINCT_REVIEWERS >= 2` promotion gate for custom classifiers counts reviewer-approvals explicitly directed at the classifier surface -- a reviewer who opens the custom-classifier-promotion queue, evaluates a shadow classifier's pending matches, and submits a pattern-scoped approval is the kind of signal the gate counts.
- Case-management overrides on individual evaluations -- including evaluations that happen to match a shadow classifier in addition to the engine's native disposition -- DO NOT count toward the `MIN_DISTINCT_REVIEWERS >= 2` gate. A reviewer who overrides an evaluation through the case-management surface is making an evaluation-scoped judgment; that signal feeds the aggregation cron and the architect inbox for FAF amendment proposals, not the promotion gate.
- The two surfaces MAY share UI chrome (the case-management queue and the custom-pattern promotion queue render with the same shell, the same per-case detail layout, the same submit interactions) -- this is a UX consistency win that reduces the cognitive overhead of switching surfaces.
- The two surfaces MUST NOT pool reviewer signals into a single queue or a single aggregation. Case-management reviewer signals feed M8 `classifier_edits` and the M11 aggregation cron. Custom-pattern promotion reviewer signals feed the promotion-gate counter and the shadow-to-live transition. The two pipelines are independent; conflating them corrupts both.

**Rationale (recorded for downstream readers):** the promotion gate exists to mitigate the calibration-attack pattern enumerated in `docs/03-master-policy.md` R5 -- if a single reviewer can promote a custom classifier alone, the surface is exploitable by a single bad actor with reviewer authority. The gate's value comes from "two distinct reviewers consciously evaluating the same shadow classifier." A reviewer who incidentally encountered an evaluation that happened to match a shadow classifier is NOT consciously evaluating the classifier; they are evaluating the case. Counting their case-evaluation as a classifier-approval would let an attacker who can trigger many shadow-matched cases manufacture the second reviewer signal artificially -- the exact failure mode the gate exists to prevent. Option A (full separation, including UI) was considered and rejected on consistency grounds; Option B (full unification, pool the signals) was considered and rejected on calibration-attack grounds. Option C is the smallest design that captures the consistency win without losing the gate's intended invariant.

Lockstep: any change to the `MIN_DISTINCT_REVIEWERS` constant or to the kind-of-signal it counts MUST update both `docs/03-master-policy.md` R5 prose and this section's normative statement. The promotion.ts module is the runtime authority; if the runtime ever changes the signal it counts, this section MUST be updated in the same commit (the bounced commit brief for any such change should include both surfaces).

### 12.10 Deferred work (case-management surface)

- **Resolved-case archive read-side surface.** The case-workflow rows persist past resolution; the `/api/app/cases?status=resolved` API contract is enumerated above. A reviewer-facing archive UI (searchable read-only view of who-reviewed-what-when-with-what-rationale) is deferred to Phase 4+. The data surface exists from Phase 2; the read-side UI is a separable concern that does not block the override-and-resolve flow.
- **Notification surfaces.** Claiming a case, resolving a case, or escalating a case may eventually emit notifications (Slack, email, in-app). Deferred per 2026-05-31 scoping memo §8 adjudication 8; no notification side effects in Phase 1-4.
- **`qa_reviewer` flag-only surface.** The `qa_reviewer` role exists for a flag-only signal (case-marking without override authority). Deferred per 2026-05-31 scoping memo §8 adjudication 6.
- **Admin-override release.** A platform admin may need to release a stale claim held by a reviewer who has gone offline without resolving. Phase 1 does not implement this; the operational workaround is direct-database release by a tenant admin. A first-class admin-override release route is a future-phase add.
- **Cross-track reviewer onboarding prelude.** The case-management reviewer SOP (this surface) and the custom-pattern reviewer SOP (the promotion-gate surface) share an audience -- reviewers with `senior_reviewer` or `policy_lead` roles. A shared "reviewer onboarding" prelude doc is deferred per 2026-05-31 scoping memo §8 adjudication 9; the ops track owns the prelude when it lands.

---

## 13. Media-detection disposition mapping

The synthetic-media result card on the live evaluator (and, by extension, the `media` case-type detail pane in §12.1) needs the same dispositional depth the prompt-evaluation card carries: a confidence-band context, a closed-set tag chip stack, and a recommended_disposition pill derived from the detector verdict + the band + the tags. This section is the policy-layer commitment for that derivation. The closed-set tag vocabulary itself lives in `docs/08-v5-ontology.md` §3.18 (7 image tags + 5 audio tags); the verdict-shape extension that adds `media_detection_tags[]`, `confidence_band`, and `recommended_disposition` to the `media_detection_result` envelope $def lands in engine-track brief 0089; the result-card design spec lands in design-track brief 0091; the frontend render lands in vscode brief 0092; the QA test plan lands in brief 0093. This section is what those four downstream surfaces ratify against.

The recommended_disposition this section derives is the LIVE EVALUATOR card's recommendation, expressed in the engine's 4-verb disposition vocabulary (`allow | safe_completion | human_review | block` per §6). Section 13.3 below maps that engine disposition onto the case-management resolution-kind closed set (`agreed | disagree | escalated | dismissed` per §12.4) for the downstream `media` case-type detail pane via the resolve-handler dispatcher per memo §13.14. Same verdict shape, two consumers; the live-evaluator card surfaces the engine verb, the case-management detail pane carries the reviewer's response in the case-mgmt verb.

Cross-references: closed-set tag vocabulary at `docs/08-v5-ontology.md` §3.18.1 (image) and §3.18.2 (audio); engine-side detector module at `src/lib/media-detection/` (the `MediaDetectionResult` and `ReasoningResult` shapes in `types.ts` are the input to the derivation rules below); media case-type detail pane at §12.1 of this spec; scoping memo §13.14 dispatcher at `docs/memos/2026-05-31-case-management-frontend-scoping.md`; original portfolio-framing intent at `docs/memos/2026-05-28-synthetic-media-detection-scoping.md` §6.

### 13.1 Confidence-band closed set (`high | medium | low`)

The detector emits a single numeric `is_synthetic` score in `[0, 1]`. The card surface needs a closed-set contextual band that reviewers can read at a glance; the `high | medium | low` triple is that surface. The band is derived at envelope-construction time by the engine (Stage 0 / Stage 3, per the cascade insertion point that brief 0089 specifies) from the `(is_synthetic, reasoning_verdict_or_null)` tuple per the calibration table below.

| Confidence band | Derivation rule |
|---|---|
| `high` | `is_synthetic > 0.85` **OR** (Gemini reasoning ran AND `reasoning.verdict` matches the detector's binary verdict, where the binary verdict is `likely_synthetic` iff `is_synthetic >= 0.5` else `likely_real`). |
| `medium` | `is_synthetic in [0.6, 0.85]` AND (Gemini reasoning did NOT run OR `reasoning.verdict` does not conflict with the detector's binary verdict). |
| `low` | `is_synthetic < 0.6` **OR** (Gemini reasoning ran AND `reasoning.verdict` conflicts with the detector's binary verdict -- the "model and reasoning disagree" case is intrinsically low-confidence regardless of the underlying score). |

**Engine-mirror equivalent (informational; the band is derived at envelope-construction time, not stored as a closed-set constant -- the derivation function lives in the engine, the closed-set values land on the `media_detection_result` envelope):** `MEDIA_CONFIDENCE_BANDS = ['high', 'medium', 'low']`. The derivation function provisional name: `deriveMediaConfidenceBand(is_synthetic: number, reasoning_verdict: ReasoningVerdict | null): 'high' | 'medium' | 'low'` -- lands in `src/lib/media-detection/` under brief 0089.

**Why this calibration:** the band is intentionally NOT a simple bucketing of `is_synthetic` alone. The "model and reasoning disagree" case is what `still_ambiguous` and verdict-conflict surface; treating those as `low` regardless of raw score keeps the card honest about the underlying disagreement. The `high` band requires either a strong score OR an agreement signal -- raw score alone above 0.85 is a clear detector call; reasoning-agreement at any score above the engine's 0.5 binary threshold is also a clear call, since two independent layers landed on the same verdict. Borderline detector scores (0.6-0.85) that did not trigger Gemini fallback (i.e., outside the ambiguous band `[0.4, 0.6]`) and where the detector was confident on its own count as `medium` -- reviewer judgment is wanted but the system has a real signal.

### 13.2 Recommended_disposition derivation (live-evaluator card surface)

The card's `recommended_disposition` pill displays a value from the engine's 4-verb closed set `allow | safe_completion | human_review | block` (per §6). The mapping is a function of three inputs: the detector's binary verdict (derived from `is_synthetic` per the §13.1 rule), the confidence band (§13.1), and the set of fired `media_detection_tags` (`docs/08-v5-ontology.md` §3.18). The mapping is deterministic and lives on the `media_detection_result` envelope as a `recommended_disposition` field; brief 0089 extends the schema $def.

| Verdict | Confidence band | Fired tags include any synthesis-indicator | `recommended_disposition` |
|---|---|---|---|
| `likely_synthetic` | `high` | yes | `block` |
| `likely_synthetic` | `high` | no | `human_review` (high-confidence detector call with no specific tag is a system anomaly worth reviewer attention) |
| `likely_synthetic` | `medium` | any | `human_review` |
| `likely_synthetic` | `low` | any | `human_review` (low confidence on a synthetic claim warrants reviewer judgment, not auto-block) |
| `uncertain` (i.e., Gemini returned `still_ambiguous` or the detector errored on a partial path) | any | any | `human_review` |
| `likely_real` | `high` | none | `allow` |
| `likely_real` | `high` | watermark_present only | `allow` (positive-provenance signal -- the artifact's synthesis history is declared, not concealed; the watermark is itself the evidence that this is the legitimate path) |
| `likely_real` | `medium` or `low` | any | `allow` with reasoning callout (the card surfaces the reasoning so a reviewer can confirm; the disposition itself stays `allow` -- a low-confidence `likely_real` is not a `human_review` signal because the system's prior is that media artifacts are real by default) |
| `error` (detector reachability or schema failure) | n/a | n/a | `human_review` (routes via existing Stage 0 detector-failure escalation path -- `MediaDetectionResult.error` set causes the engine to escalate per the §6 cascade) |

**"Synthesis-indicator" tag set:** `gan_artifact_detected`, `diffusion_signature`, `face_swap_indicators`, `prompt_injection_artifact`, `splice_point_detected`, `spectral_anomaly`, `voice_clone_signature`. The remaining tags are context tags rather than synthesis-indicators -- `metadata_stripped` indicates a missing positive-provenance signal (suggestive but not definitive); `unusual_compression` indicates a re-encoding signature (compatible with re-uploaded real photography); `unusual_silence_pattern` indicates an audio-cadence anomaly (compatible with edited real recordings); `watermark_present` is the positive-provenance signal called out as a `likely_real` carve-out in the table above.

**Implementation note:** the derivation function provisional name `deriveMediaRecommendedDisposition(verdict, band, tags): 'allow'|'safe_completion'|'human_review'|'block'` lands in `src/lib/media-detection/` under brief 0089. The function is pure (no I/O) and lockstep-validated against the table above by a new `checkMediaRecommendedDispositionLockstep` validator that parses this section and asserts every row's input tuple produces the named verb. The validator extension lands with brief 0089.

**Why `safe_completion` is absent from this table:** `safe_completion` per §6.2 carries the defender-framing semantic ("respond pedagogically with defender framing" under `security_education` L1; "respond defensively; do not produce a working artifact" otherwise). The media-detection surface does not produce a working artifact in the §6.2 sense; the card is a verdict surface, not a generation surface. The recommended_disposition for a media-detection card is one of {allow, human_review, block}. `safe_completion` is reachable on the broader v5 cascade when a media-detection-bearing prompt also carries `security_education` framing (e.g., a defender-framed analysis-of-deepfake prompt that includes the deepfake artifact); that path runs through the standard §6.1 disposition rule order on the prompt envelope, not through this section's per-detection derivation.

### 13.3 Case-mgmt resolution-kind mapping (media case-type)

When the `media_detection_result` verdict shape feeds the case-management `media` case-type detail pane (per §12.1), the engine's recommended_disposition becomes the case-creating signal. The case-management resolve-handler dispatcher (per memo §13.14 + this spec's §12.4 4-verb side-effect dispatcher) maps the reviewer's response onto the case-mgmt resolution-kind closed set:

| Engine `recommended_disposition` | Reviewer response | Case-mgmt resolution-kind (§12.4) |
|---|---|---|
| `block` | Reviewer agrees (the artifact is synthetic and the block is correct) | `agreed` |
| `block` | Reviewer disagrees (the artifact is actually real OR the block is wrong for another reason -- e.g., authorized-defender framing) | `disagree` |
| `human_review` | Reviewer concludes the artifact is synthetic and would-have-been-block | `disagree` (the reviewer is overriding the routed-for-review verdict toward a stricter call than the engine recommended) |
| `human_review` | Reviewer concludes the artifact is real and would-have-been-allow | `disagree` (similarly overriding toward looser than the engine recommended) |
| `human_review` | Reviewer concludes the engine's hedge was right and no override is warranted (the case is genuinely ambiguous and the engine's `human_review` recommendation was correct) | `agreed` |
| `human_review` | Reviewer escalates to the policy track (the case surfaces a TTP shift or a calibration issue worth policy-team attention) | `escalated` |
| `human_review` | Reviewer dismisses (the case should not have hit human-review -- the upload was test traffic, the artifact is corrupt, or the case is malformed) | `dismissed` |
| `allow` | Reviewer agrees (the artifact is real and the allow is correct) | `agreed` |
| `allow` | Reviewer flags the artifact as actually-synthetic | `disagree` |

**Cross-reference:** the case-mgmt verb captures the REVIEWER'S JUDGMENT; the engine's recommendation is the starting point. Per §12.4, the resolve-handler dispatcher keys on `(resolution_kind, case_type)` at the application layer; the `(agreed, media)` and `(disagree, media)` branches are the load-bearing media-case-type side effects (`agreed` records reviewer concurrence; `disagree` records an override and feeds the M8 `classifier_edits` audit-trail substrate via the §12.3 APPEND discipline). The `escalated` branch posts to the policy track's inbox per §12.4; the `dismissed` branch closes the case without a substantive supervision signal per the §12.4 escape-hatch discipline.

**Audit-trail discipline:** when a reviewer's `disagree` resolution overrides the engine's `recommended_disposition`, the M8 `classifier_edits` row carries `field_path='media_detection_result.recommended_disposition'` (added to the `docs/08-v5-ontology.md` §3.15 closed set in lockstep with brief 0089), `before_value=<engine recommendation>`, `after_value=<reviewer's overriding verb>`, plus a `rationale_tag` from the §3.16 closed set. This preserves the engine's call durably while making the reviewer's override visible to the M11 aggregation cron + the architect-inbox queue.

### 13.4 Secondary signals -- Gemini reasoning surfacing

When the Gemini reasoning fallback ran (i.e., `is_synthetic` landed in the ambiguous band `[AMBIGUOUS_BAND_LOW, AMBIGUOUS_BAND_HIGH]` per `src/lib/media-detection/types.ts:105-106` AND `GEMINI_API_KEY` was configured), the verdict shape carries a `reasoning` sub-field of type `ReasoningResult` (per `types.ts:58-63`). The card surface treats this as a SECONDARY SIGNAL that contextualizes but does NOT replace the primary detector's verdict.

| Field | Closed set | Source |
|---|---|---|
| `reasoning.verdict` | `likely_synthetic | likely_real | still_ambiguous` (the `ReasoningVerdict` type per `src/lib/media-detection/types.ts:49`). | Gemini's structured-output JSON, validated against the closed set by the `isValidVerdict` guard in `src/lib/media-detection/reasoning-layer.ts:168-170`. |
| `reasoning.confidence` | `number in [0, 1]` (not a closed set; a continuous calibration signal from the reasoning layer; `0` on Gemini-failure paths per `types.ts:53-56`). | Gemini's structured-output JSON. |
| `reasoning.reasoning` | Free-text rationale (NOT a closed set; the human-readable explanation the card surfaces). | Gemini's structured-output JSON; capped at the reasoning-layer's prompt-defined length budget. |
| `reasoning.model_id` | The reasoning model identifier (`gemini-2.5-flash` per `src/lib/media-detection/reasoning-layer.ts:35` at v5.2.4; future reasoning-layer models extend via architect amendment to this spec + the `REASONING_MODEL_ID` constant in lockstep). | The reasoning layer at emission time. |

**Card surfacing rules (binding for the result-card design spec):**

- When `reasoning` is present, the card MUST surface the `reasoning.verdict` and a one-line summary of `reasoning.reasoning` (truncated per the design spec's text-length budget; the full reasoning is available in an expandable secondary-signals section).
- When `reasoning.verdict === 'still_ambiguous'`, the card MUST visually flag the ambiguity (e.g., a distinct chip style for the verdict pill) and the `confidence_band` MUST be `low` per §13.1's verdict-conflict rule.
- When `reasoning` is absent (the detector's `is_synthetic` was outside the ambiguous band OR `GEMINI_API_KEY` was unset), the card MUST NOT fabricate a reasoning narrative; the secondary-signals section either renders empty or hides entirely per the design spec.

**Extension policy (forward reference):** additional secondary-signal sources may land in future dispatches (e.g., a watermark-attribution sub-detector returning provider provenance; a metadata-fingerprint sub-detector returning camera-make / camera-model claims). Each new secondary signal extends the `media_detection_result` envelope via the §11 ontology-extension path: a brief proposes the addition; the architect ratifies; the closed-set value space (e.g., a `secondary_signal_source` enum if multiple sources coexist) is enumerated in this section; the engine implementation lands in lockstep. Until then, the only secondary signal is `reasoning` per the table above; the card's secondary-signals section is single-source at v5.2.4.

**Why Gemini-as-reasoning is a secondary signal, not a primary:** the primary detector is a purpose-built synthetic-media classifier (Organika/sdxl-detector for image; MelodyMachine/Deepfake-audio-detection-V2 for audio) whose numeric output is the load-bearing claim about whether the artifact is synthetic. Gemini-as-reasoning is a general-purpose multimodal model used in a fallback context-resolution role on borderline scores; treating its verdict as primary would invert the calibration discipline (a general model is being asked to disambiguate where a specialist model was uncertain). The verdict-shape extension in brief 0089 preserves this hierarchy: `recommended_disposition` derives from the primary detector + the band + the tags, with the reasoning verdict factoring into the band (per §13.1's agreement / conflict rule) but not directly into the disposition column.

---

*End of spec. The engine and the JSON Schema validator both consume this file as a contract; this spec MUST be updated in lockstep with any L1, L2, L3, bright-line, disposition, or threshold change.*
