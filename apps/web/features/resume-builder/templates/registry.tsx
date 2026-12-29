import type { ResumeTemplateId } from "@/features/student-profile/types";
import type { ResumeProps } from "./parts";
import { JakeTemplate } from "./JakeTemplate";
import { CompactTemplate } from "./CompactTemplate";
import { DenseTemplate } from "./DenseTemplate";
import { ModernTemplate } from "./ModernTemplate";

export interface ResumeTemplate {
  id: ResumeTemplateId;
  name: string;
  blurb: string;
  Component: (props: ResumeProps) => JSX.Element;
}

export const RESUME_TEMPLATES: ResumeTemplate[] = [
  {
    id: "jake",
    name: "Classic",
    blurb: "Centered name, small-caps section rules, serif. The widely-recognised single-column CV.",
    Component: JakeTemplate,
  },
  {
    id: "compact",
    name: "Compact",
    blurb: "Sans-serif, numbered bullets, label/value skills grid. Fits more on one page.",
    Component: CompactTemplate,
  },
  {
    id: "dense",
    name: "Dense",
    blurb: "Spaced small-caps name, tight leading, right-aligned dates. For content-heavy profiles.",
    Component: DenseTemplate,
  },
  {
    id: "modern",
    name: "Modern",
    blurb: "Left-aligned name, contact block top-right, coursework line under education.",
    Component: ModernTemplate,
  },
];

export function getTemplate(id: ResumeTemplateId | null | undefined): ResumeTemplate {
  return RESUME_TEMPLATES.find((t) => t.id === id) ?? RESUME_TEMPLATES[0];
}
