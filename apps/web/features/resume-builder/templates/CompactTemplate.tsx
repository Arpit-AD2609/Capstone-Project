import { contactLine, type ResumeProps } from "./parts";

// Compact sans-serif layout (à la the MGM/IT resume): bold centered name,
// thin full-width rules, numbered bullets, skills as a label/value grid.
export function CompactTemplate({ resume }: ResumeProps) {
  const contacts = contactLine(resume);
  return (
    <div className="mx-auto bg-white px-10 py-8 font-sans text-[10pt] leading-normal text-black">
      <header className="text-center">
        <h1 className="text-[19pt] font-bold uppercase tracking-wide">{resume.header.fullName}</h1>
        {contacts.length > 0 && <p className="mt-1 text-[9pt]">{contacts.join("  |  ")}</p>}
      </header>

      {resume.summary && (
        <Section title="Summary">
          <p>{resume.summary}</p>
        </Section>
      )}

      {resume.education.length > 0 && (
        <Section title="Education">
          {resume.education.map((e, i) => (
            <div key={i} className="mb-1 flex items-baseline justify-between gap-4">
              <span>
                <span className="font-bold">{e.institution}</span>
                {e.credential && <span> — {e.credential}</span>}
                {e.details.length > 0 && <span className="text-neutral-700"> ({e.details.join("; ")})</span>}
              </span>
              <span className="shrink-0 text-right text-[9pt] font-semibold">
                {[e.dates, e.location].filter(Boolean).join(" · ")}
              </span>
            </div>
          ))}
        </Section>
      )}

      {resume.projects.length > 0 && (
        <Section title="Projects">
          {resume.projects.map((p, i) => (
            <div key={i} className="mb-2">
              <p>
                <span className="font-bold uppercase">{p.name}</span>
                {p.techStack && <span className="italic"> | {p.techStack}</span>}
              </p>
              <NumberedBullets items={p.bullets} />
            </div>
          ))}
        </Section>
      )}

      {resume.experience.length > 0 && (
        <Section title="Experience">
          {resume.experience.map((x, i) => (
            <div key={i} className="mb-2">
              <div className="flex items-baseline justify-between gap-4">
                <span className="font-bold">
                  {x.organization}
                  {x.role && <span className="font-normal"> — {x.role}</span>}
                </span>
                <span className="shrink-0 text-[9pt] font-semibold">{x.dates}</span>
              </div>
              <NumberedBullets items={x.bullets} />
            </div>
          ))}
        </Section>
      )}

      {resume.skills.length > 0 && (
        <Section title="Skills">
          <div className="grid grid-cols-[max-content_1fr] gap-x-4 gap-y-1">
            {resume.skills.map((g) => (
              <div key={g.category} className="contents">
                <span className="font-bold">{g.category}</span>
                <span>{g.items.join(", ")}</span>
              </div>
            ))}
          </div>
        </Section>
      )}

      {resume.achievements.length > 0 && (
        <Section title="Achievements">
          <NumberedBullets items={resume.achievements} />
        </Section>
      )}

      {resume.certifications.length > 0 && (
        <Section title="Certificates & Achievements">
          <ul className="ml-4 list-disc space-y-0.5">
            {resume.certifications.map((c, i) => (
              <li key={i}>
                <span className="font-bold">{c.name}</span>
                {c.issuer && <span> - {c.issuer}</span>}
              </li>
            ))}
          </ul>
        </Section>
      )}
    </div>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="mt-3">
      <h2 className="text-[11pt] font-bold uppercase">{title}</h2>
      <hr className="mb-1.5 mt-0.5 border-neutral-400" />
      {children}
    </section>
  );
}

function NumberedBullets({ items }: { items: string[] }) {
  const clean = items.filter(Boolean);
  if (clean.length === 0) return null;
  return (
    <ol className="ml-5 mt-0.5 list-decimal space-y-0.5">
      {clean.map((it, i) => (
        <li key={i}>{it}</li>
      ))}
    </ol>
  );
}
