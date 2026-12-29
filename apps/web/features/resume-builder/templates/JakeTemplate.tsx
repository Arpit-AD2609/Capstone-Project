import { contactLine, type ResumeProps } from "./parts";

// "Jake's Resume" — the classic Overleaf single-column CV: centered name,
// small-caps section rules, two-column entry headers. Serif.
export function JakeTemplate({ resume }: ResumeProps) {
  const contacts = contactLine(resume);
  return (
    <div className="mx-auto bg-white px-10 py-8 font-serif text-[10.5pt] leading-snug text-black">
      <header className="text-center">
        <h1 className="text-[22pt] font-normal tracking-wide">{resume.header.fullName}</h1>
        {contacts.length > 0 && (
          <p className="mt-1 text-[9.5pt]">
            {contacts.map((c, i) => (
              <span key={c}>
                {i > 0 && <span className="mx-1 text-neutral-400">|</span>}
                <span className="underline">{c}</span>
              </span>
            ))}
          </p>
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
            <div key={i} className="mb-1.5">
              <Row left={<span className="font-bold">{e.institution}</span>} right={e.location} />
              <Row
                left={<span className="italic">{e.credential}</span>}
                right={<span className="italic">{e.dates}</span>}
              />
              {e.details.length > 0 && <Bullets items={e.details} />}
            </div>
          ))}
        </Section>
      )}

      {resume.experience.length > 0 && (
        <Section title="Experience">
          {resume.experience.map((x, i) => (
            <div key={i} className="mb-2">
              <Row left={<span className="font-bold">{x.role}</span>} right={x.dates} />
              <Row
                left={<span className="italic">{x.organization}</span>}
                right={<span className="italic">{x.location}</span>}
              />
              <Bullets items={x.bullets} />
            </div>
          ))}
        </Section>
      )}

      {resume.projects.length > 0 && (
        <Section title="Projects">
          {resume.projects.map((p, i) => (
            <div key={i} className="mb-2">
              <Row
                left={
                  <span>
                    <span className="font-bold">{p.name}</span>
                    {p.techStack && <span className="italic"> | {p.techStack}</span>}
                  </span>
                }
                right={p.dates}
              />
              <Bullets items={p.bullets} />
            </div>
          ))}
        </Section>
      )}

      {resume.skills.length > 0 && (
        <Section title="Technical Skills">
          {resume.skills.map((g) => (
            <p key={g.category} className="mb-0.5">
              <span className="font-bold">{g.category}</span>: {g.items.join(", ")}
            </p>
          ))}
        </Section>
      )}

      {resume.achievements.length > 0 && (
        <Section title="Achievements">
          <Bullets items={resume.achievements} />
        </Section>
      )}

      {resume.certifications.length > 0 && (
        <Section title="Certifications">
          <Bullets items={resume.certifications.map((c) => (c.issuer ? `${c.name} — ${c.issuer}` : c.name))} />
        </Section>
      )}
    </div>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="mt-4">
      <h2 className="border-b border-black pb-0.5 text-[11pt] font-bold uppercase tracking-[0.14em]">
        {title}
      </h2>
      <div className="mt-1.5">{children}</div>
    </section>
  );
}

function Row({ left, right }: { left?: React.ReactNode; right?: React.ReactNode }) {
  if (!left && !right) return null;
  return (
    <div className="flex items-baseline justify-between gap-4">
      <span>{left}</span>
      <span className="shrink-0 text-right">{right}</span>
    </div>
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
