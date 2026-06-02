export default function EngineeringRigor() {
  return (
    <section className="py-24 bg-tool">
      <div className="max-w-5xl mx-auto px-6">
        <h2 className="text-3xl md:text-4xl font-semibold tracking-tight text-slate-900">
          Engineering rigor
        </h2>
        <p className="mt-6 text-lg text-slate-700 leading-relaxed">
          Policy work without engineering rigor is a memo. The system under
          SafeEval is built like production software, not a portfolio demo.
          These are the controls that make the policy framework trustworthy in
          practice &mdash; not what I&apos;m claiming, what the repository
          actually enforces.
        </p>

        <div className="mt-12 space-y-8">
          {/* STEVEN: lockstep job is named "FAF lockstep" in
              .github/workflows/safeeval-gate.yml; script is scripts/check-lockstep.js */}
          <Rigor title="Policy and enforcement can't quietly drift apart">
            The classifier only speaks a fixed vocabulary &mdash; a closed set
            of fraud typologies, case dispositions, severity levels, and case
            types. An automated check runs on every change and compares the
            categories the engine actually produces against what the policy
            documents and the database declare. If they have drifted apart, it
            stops the change from shipping. Policy quietly falling out of sync
            with what production enforces is the most common way trust &amp;
            safety controls fail in practice &mdash; here it can&apos;t happen
            silently, because the system refuses to ship the mismatch.
          </Rigor>

          <Rigor title="Every change clears six independent checks, not one">
            Before any change reaches the live site, six separate checks all
            have to pass: a full automated test suite; the policy-versus-
            enforcement consistency check; a complete rebuild of the
            application to confirm nothing is broken; a check that the data
            moving through the code is internally consistent; and two
            low-level scans for a known character-encoding hazard on the build
            host, which can silently corrupt certain characters, so we check
            for them rather than hope. Any one failing stops the change. This
            is a culture of refusing to ship something half-broken, enforced by
            machinery rather than by discipline.
          </Rigor>

          {/* STEVEN: schema files are M1..M18 EXCEPT M6 is absent (17 files
              total). Wording says "M1 through M18" / "numbered files" -- it does
              NOT claim a count of 18. Verify with: ls src/lib/data/schema/M*.sql */}
          <Rigor title="Every change to what we store is on the record">
            Every change to the database &mdash; every new field, every table
            &mdash; is a numbered, dated entry in a sequence, M1 through M18.
            Each entry is a permanent record explaining why the change was made
            and, where it matters, how to undo it. Nothing about what the
            system stores changes invisibly. That paper trail is exactly what
            compliance review, legal, and incident response start from: you can
            read top to bottom what the system has ever collected and when each
            decision was made.
          </Rigor>

          {/* STEVEN: M5 = src/lib/data/schema/M5_drop_kms_columns.sql, which
              dropped the KMS unredacted-payload columns + pii_reviewer role. */}
          <Rigor title="Raw personal data is never stored, guaranteed by absence">
            SafeEval is privacy-preserving by design: raw personal data is
            never stored, and that&apos;s guaranteed by the way the system is
            built, not by a promise to be careful. An
            early change (M5) deleted the places that could have held sensitive,
            un-redacted content, along with the special access role that went
            with them. Redaction runs before anything is saved, and the place
            raw data could have been written simply doesn&apos;t exist anymore.
            The guarantee holds because there is nowhere to put the data.
          </Rigor>
        </div>

        <p className="mt-12 text-lg text-slate-700 leading-relaxed">
          What this signals: the policy framework is the thing on the surface,
          but the engineering under it is the part I&apos;d want a hiring panel
          to actually verify. The repository is the artifact, not this writeup.
        </p>
      </div>
    </section>
  );
}

function Rigor({ title, children }) {
  return (
    <div className="rounded-3xl bg-white p-8 md:p-10 shadow-card border border-slate-200 transition-shadow hover:shadow-lift">
      <h3 className="text-2xl font-semibold text-slate-900 tracking-tight">
        {title}
      </h3>
      <p className="mt-4 text-base text-slate-700 leading-relaxed">{children}</p>
    </div>
  );
}
