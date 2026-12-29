from pydantic import BaseModel, Field

# Structured-output contract for the ATS Resume Builder (roadmap RESUME-009/010,
# profile-driven variant). Per ARCHITECTURE.md §12.1, every AI call that feeds a
# downstream artifact validates its output against a schemas/ model.
#
# The model REWRITES existing profile facts into ATS-friendly phrasing. It must
# not invent employers, dates, metrics, or credentials — CLAUDE.md §5 / spec §7.
# A thin profile still yields a schema-valid response with empty sections.


class ResumeLink(BaseModel):
    label: str = Field(description="e.g. 'GitHub', 'LinkedIn', 'Portfolio'")
    url: str


class ResumeHeader(BaseModel):
    full_name: str
    email: str | None = None
    phone: str | None = None
    location: str | None = None
    links: list[ResumeLink] = Field(default_factory=list)


class ResumeEducationEntry(BaseModel):
    institution: str
    credential: str | None = Field(default=None, description="Degree / branch, e.g. 'B.Tech, Computer Science'")
    location: str | None = None
    dates: str | None = Field(default=None, description="e.g. '2022 - 2026'. Copy verbatim; never estimate.")
    details: list[str] = Field(
        default_factory=list,
        description="CGPA, relevant coursework, backlogs — only if present in the source.",
    )


class ResumeExperienceEntry(BaseModel):
    organization: str
    role: str
    location: str | None = None
    dates: str | None = None
    bullets: list[str] = Field(
        default_factory=list,
        description="Impact-oriented bullets, strong action verb first. Quantify ONLY with numbers "
        "already present in the source. 1-4 bullets.",
    )


class ResumeProjectEntry(BaseModel):
    name: str
    tech_stack: str | None = Field(default=None, description="Comma-separated, e.g. 'React, Node.js, PostgreSQL'")
    dates: str | None = None
    link: str | None = None
    bullets: list[str] = Field(default_factory=list)


class ResumeSkillGroup(BaseModel):
    category: str = Field(description="e.g. 'Languages', 'Frameworks', 'Developer Tools', 'Libraries'")
    items: list[str] = Field(default_factory=list)


class ResumeCertificationEntry(BaseModel):
    name: str
    issuer: str | None = None


class GeneratedResume(BaseModel):
    header: ResumeHeader
    summary: str | None = Field(
        default=None,
        description="2-3 line professional summary grounded in the profile. Omit if there is too "
        "little to summarise honestly.",
    )
    education: list[ResumeEducationEntry] = Field(default_factory=list)
    experience: list[ResumeExperienceEntry] = Field(default_factory=list)
    projects: list[ResumeProjectEntry] = Field(default_factory=list)
    skills: list[ResumeSkillGroup] = Field(default_factory=list)
    achievements: list[str] = Field(
        default_factory=list, description="Hackathon results, awards, competitive-programming ranks."
    )
    certifications: list[ResumeCertificationEntry] = Field(default_factory=list)
