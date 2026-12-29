import { contactLine, type ResumeProps } from "./parts";

// Dense serif layout (à la the competitive-programming CV): spaced small-caps
// name, tight leading, right-aligned meta on education rows, hairline rules.
export function DenseTemplate({ resume }: ResumeProps) {
  const contacts = contactLine(resume);
  return (
    <div className="mx-auto bg-white px-9 py-7 font-serif text-[10pt] leading-[1.3] text-black">
      <header className="text-center">
        <h1 className="text-[18pt] uppercase tracking-[0.32em]">{resume.header.fullName}</h1>
        {contacts.length > 0 && (
          <p className="mt-1 text-[9pt] tracking-wide">{contacts.join("  •  ")}</p>
        )}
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
                {e.credential && <span className="italic"> | {e.credential}</span>}
              </span>
              <span className="shrink-0 text-right">{[e.details.join(" | "), e.dates].filter(Boolean).join(" | ")}</span>
            </div>
          ))}
        </Section>
      )}

      {resume.projects.length > 0 && (
        <Section title="Projects">
          {resume.projects.map((p, i) => (
            <div key={i} className="mb-1.5">
              <p>
                <span className="font-bold underline">{p.name}</span>
                {p.techStack && <span className="italic"> | {p.techStack}</span>}
              </p>
              <Bullets items={p.bullets} />
            </div>
          ))}
        </Section>
      )}

      {resume.experience.length > 0 && (
        <Section title="Experience">
          {resume.experience.map((x, i) => (
            <div key={i} className="mb-1.5">
              <div className="flex items-baseline justify-between gap-4">
                <span className="font-bold">
                  {x.role} <span className="font-normal italic">— {x.organization}</span>
                </span>
                <span className="shrink-0">{x.dates}</span>
              </div>
              <Bullets items={x.bullets} />
            </div>
          ))}
        </Section>
      )}

      {resume.achievements.length > 0 && (
        <Section title="Honours and Achievements">
          <Bullets items={resume.achievements} />
        </Section>
      )}

      {resume.skills.length > 0 && (
        <Section title="Skills">
          {resume.skills.map((g) => (
            <p key={g.category}>
              <span className="font-bold">{g.category}:</span> {g.items.join(", ")}
            </p>
          ))}
        </Section>
      )}

      {resume.certifications.length > 0 && (
        <Section title="Certifications">
          <p>{resume.certifications.map((c) => (c.issuer ? `${c.name} (${c.issuer})` : c.name)).join("; ")}</p>
        </Section>
      )}
    </div>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="mt-2.5">
      <h2 className="border-b border-black pb-px text-[11.5pt] font-bold">{title}</h2>
      <div className="mt-1">{children}</div>
    </section>
  );
}

function Bullets({ items }: { items: string[] }) {
  const clean = items.filter(Boolean);
  if (clean.length === 0) return null;
  return (
    <ul className="ml-4 list-disc space-y-px">
      {clean.map((it, i) => (
        <li key={i}>{it}</li>
      ))}
    </ul>
  );
}
