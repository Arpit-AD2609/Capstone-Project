from pydantic import BaseModel, Field

# Structured-output contract for RESUME-003, per ARCHITECTURE.md §12.1 ("every
# AI call that feeds a downstream decision validates its output against a
# schemas/ model"). Every field is optional — a resume with no detectable
# projects still produces a schema-valid response with an empty projects list,
# not a validation failure.


class ExtractedBasicInfo(BaseModel):
    full_name: str | None = None
    phone: str | None = None
    location: str | None = None
    college: str | None = None
    degree: str | None = None
    branch: str | None = None
    graduation_year: int | None = None


class ExtractedSkill(BaseModel):
    name: str
    category: str = Field(
        description="One of: LANGUAGE, FRAMEWORK, LIBRARY, DATABASE, CLOUD, DEVOPS, AI_ML, DSA, "
        "CS_FUNDAMENTALS, WEB, MOBILE, OTHER"
    )


class ExtractedProject(BaseModel):
    name: str
    description: str | None = None
    technologies: list[str] = Field(default_factory=list)
    github_url: str | None = None
    demo_url: str | None = None
    role: str | None = None


class ExtractedExperience(BaseModel):
    organization: str
    role: str
    type: str = Field(
        description="One of: INTERNSHIP, WORK, FREELANCE, RESEARCH, VOLUNTEERING, LEADERSHIP"
    )
    description: str | None = None
    technologies: list[str] = Field(default_factory=list)


class ExtractedCertification(BaseModel):
    name: str
    issuer: str
    credential_id: str | None = None
    credential_url: str | None = None


class ExtractedExternalProfile(BaseModel):
    platform: str = Field(description="One of: GITHUB, LINKEDIN, LEETCODE, CODECHEF, HACKERRANK")
    profile_url: str
    username: str | None = None


class ResumeExtractionResult(BaseModel):
    basic_info: ExtractedBasicInfo = Field(default_factory=ExtractedBasicInfo)
    skills: list[ExtractedSkill] = Field(default_factory=list)
    projects: list[ExtractedProject] = Field(default_factory=list)
    experience: list[ExtractedExperience] = Field(default_factory=list)
    certifications: list[ExtractedCertification] = Field(default_factory=list)
    external_profiles: list[ExtractedExternalProfile] = Field(default_factory=list)
