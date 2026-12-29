import { type ResumeProps } from "./parts";

// Left-aligned name with a contact block top-right, small-caps section
// headers with a full rule, coursework/detail line under education. Serif.
export function ModernTemplate({ resume }: ResumeProps) {
  const { header } = resume;
  const rightLines = [header.email, header.phone].filter(Boolean) as string[];
  return (
    <div className="mx-auto bg-white px-10 py-8 font-serif text-[10.5pt] leading-normal text-black">
      <header className="flex items-start justify-between gap-6">
        <div>
          <h1 className="text-[20pt] font-bold">{header.fullName}</h1>
          <div className="mt-1 text-[9pt]">
            {header.location && <div>{header.location}</div>}
            {header.links.map((l) => (
              <div key={l.url}>
                {l.label}: {l.url}
              </div>
            ))}
          </div>
        </div>
        <div className="shrink-0 text-right text-[9pt]">
          {rightLines.map((l) => (
            <div key={l}>{l}</div>
          ))}
        </div>
      </header>

      {resume.summary && (
        <Section title="Summary">
          <p>{resume.summary}</p>
        </Section>
      )}

      {resume.education.length > 0 && (
        <Section title="Education">
          {resume.education.map((e, i) => (
            <div key={i} className="mb-1.5">
              <div className="flex items-baseline justify-between gap-4">
                <span className="font-bold">{e.institution}</span>
                <span className="shrink-0 text-right italic">{e.location}</span>
              </div>
              <div className="flex items-baseline justify-between gap-4">
                <span className="italic">{e.credential}</span>
                <span className="shrink-0 text-right italic">{e.dates}</span>
              </div>
              {e.details.length > 0 && (
                <p className="text-[9pt] italic">{e.details.join(" · ")}</p>
              )}
            </div>
          ))}
        </Section>
      )}

      {resume.skills.length > 0 && (
        <Section title="Skills Summary">
          <ul className="ml-4 list-disc space-y-0.5">
            {resume.skills.map((g) => (
              <li key={g.category}>
                <span className="font-bold">{g.category}:</span> {g.items.join(", ")}
              </li>
            ))}
          </ul>
        </Section>
      )}

      {resume.experience.length > 0 && (
        <Section title="Experience">
          {resume.experience.map((x, i) => (
            <div key={i} className="mb-2">
              <div className="flex items-baseline justify-between gap-4">
                <span className="font-bold">{x.organization}</span>
                <span className="shrink-0 text-right">{x.location}</span>
              </div>
              <div className="flex items-baseline justify-between gap-4">
                <span className="italic">{x.role}</span>
                <span className="shrink-0 text-right italic">{x.dates}</span>
              </div>
              <Bullets items={x.bullets} />
            </div>
          ))}
        </Section>
      )}

      {resume.projects.length > 0 && (
        <Section title="Projects">
          {resume.projects.map((p, i) => (
            <div key={i} className="mb-2">
              <p>
                <span className="font-bold">{p.name}</span>
                {p.techStack && <span> ({p.techStack})</span>}
                {p.dates && <span className="italic"> — {p.dates}</span>}
              </p>
              <Bullets items={p.bullets} />
            </div>
          ))}
        </Section>
      )}

      {resume.achievements.length > 0 && (
        <Section title="Honors and Awards">
          <Bullets items={resume.achievements} />
        </Section>
      )}

      {resume.certifications.length > 0 && (
        <Section title="Certifications">
          <Bullets items={resume.certifications.map((c) => (c.issuer ? `${c.name}, ${c.issuer}` : c.name))} />
        </Section>
      )}
    </div>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="mt-4">
      <h2 className="text-[10pt] font-bold uppercase tracking-[0.18em]">{title}</h2>
      <hr className="mb-2 mt-0.5 border-black" />
      {children}
    </section>
  );
}

function Bullets({ items }: { items: string[] }) {
  const clean = items.filter(Boolean);
  if (clean.length === 0) return null;
  return (
    <ul className="ml-4 mt-0.5 list-disc space-y-0.5">
      {clean.map((it, i) => (
        <li key={i}>{it}</li>
      ))}
    </ul>
  );
}
