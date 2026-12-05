import {
  RiAwardLine,
  RiBriefcaseLine,
  RiGraduationCapLine,
  RiToolsLine,
  RiTranslate2,
  RiUserLine,
} from "react-icons/ri";
import type { ResumeData } from "./types";

function Section({
  icon: Icon,
  title,
  children,
}: {
  icon: React.ComponentType<{ className?: string }>;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <div className="mb-3 flex items-center gap-2 border-b border-border pb-2">
        <Icon className="h-4 w-4 text-accent" />
        <h2 className="text-xs font-bold uppercase tracking-widest text-muted">
          {title}
        </h2>
      </div>
      {children}
    </div>
  );
}

export default function ResumePreview({ resumeData }: { resumeData: ResumeData }) {
  return (
    <div className="space-y-6 p-8">
      {/* Name + contact */}
      <div className="text-center">
        <h1 className="text-2xl font-bold text-foreground">
          {resumeData.name}
        </h1>
        {resumeData.contact && (
          <p className="mt-2 text-xs text-muted">
            {[
              resumeData.contact.email,
              resumeData.contact.phone,
              resumeData.contact.linkedin,
              resumeData.contact.github,
              resumeData.contact.location,
            ]
              .filter(Boolean)
              .join("  ·  ")}
          </p>
        )}
      </div>

      {/* Summary */}
      {resumeData.summary && (
        <Section icon={RiUserLine} title="Summary">
          <p className="text-sm text-foreground leading-relaxed">
            {resumeData.summary}
          </p>
        </Section>
      )}

      {/* Experience */}
      {resumeData.experience?.length > 0 && (
        <Section icon={RiBriefcaseLine} title="Experience">
          <div className="space-y-5">
            {resumeData.experience.map((exp, i) => (
              <div key={i}>
                <div className="flex items-baseline justify-between gap-2">
                  <span className="font-semibold text-foreground">
                    {exp.company}
                  </span>
                  <span className="shrink-0 text-xs text-muted">
                    {exp.period}
                  </span>
                </div>
                <p className="text-sm italic text-muted">{exp.title}</p>
                <ul className="mt-2 space-y-1">
                  {exp.bullets.map((b, j) => (
                    <li
                      key={j}
                      className="flex gap-2 text-sm text-foreground leading-relaxed"
                    >
                      <span className="mt-0.5 shrink-0 text-accent">•</span>
                      {b}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </Section>
      )}

      {/* Education */}
      {resumeData.education?.length > 0 && (
        <Section icon={RiGraduationCapLine} title="Education">
          <div className="space-y-3">
            {resumeData.education.map((edu, i) => (
              <div key={i}>
                <div className="flex items-baseline justify-between gap-2">
                  <span className="font-semibold text-foreground">
                    {edu.institution}
                  </span>
                  {edu.year && (
                    <span className="shrink-0 text-xs text-muted">
                      {edu.year}
                    </span>
                  )}
                </div>
                <p className="text-sm text-muted">{edu.degree}</p>
              </div>
            ))}
          </div>
        </Section>
      )}

      {/* Skills */}
      {resumeData.skills?.length > 0 && (
        <Section icon={RiToolsLine} title="Skills">
          <div className="flex flex-wrap gap-2">
            {resumeData.skills.map((skill) => (
              <span
                key={skill}
                className="rounded-md border border-border bg-surface px-2.5 py-1 text-xs font-medium text-foreground"
              >
                {skill}
              </span>
            ))}
          </div>
        </Section>
      )}

      {/* Languages */}
      {resumeData.languages && resumeData.languages.length > 0 && (
        <Section icon={RiTranslate2} title="Languages">
          <div className="flex flex-wrap gap-2">
            {resumeData.languages.map((lang, i) => (
              <span
                key={i}
                className="rounded-md border border-border bg-surface px-2.5 py-1 text-xs font-medium text-foreground"
              >
                {lang.proficiency ? `${lang.language} (${lang.proficiency})` : lang.language}
              </span>
            ))}
          </div>
        </Section>
      )}

      {/* Courses */}
      {resumeData.courses && resumeData.courses.length > 0 && (
        <Section icon={RiAwardLine} title="Courses & Certifications">
          <div className="space-y-3">
            {resumeData.courses.map((course, i) => (
              <div key={i}>
                <div className="flex items-baseline justify-between gap-2">
                  <span className="font-semibold text-foreground">
                    {course.name}
                  </span>
                  {course.year && (
                    <span className="shrink-0 text-xs text-muted">
                      {course.year}
                    </span>
                  )}
                </div>
                {course.issuer && (
                  <p className="text-sm text-muted">{course.issuer}</p>
                )}
              </div>
            ))}
          </div>
        </Section>
      )}
    </div>
  );
}
