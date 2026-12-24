import type { jsPDF } from "jspdf";

/**
 * Render a resume as real, selectable PDF text.
 *
 * The visual templates are captured with html2canvas and embedded as a JPEG,
 * so the resulting PDF contains no text objects at all. That makes it
 * unreadable to an Applicant Tracking System — which parses the text layer —
 * so a candidate using it parses as a blank application. It is also not
 * searchable, not copyable, inaccessible to a screen reader, and 30-50x
 * larger than it needs to be.
 *
 * This renderer uses jsPDF's text API instead, so the output has a genuine
 * text layer, breaks pages on line boundaries rather than mid-glyph, and
 * stays crisp at any zoom.
 */

export interface ResumeExperience {
  company: string;
  position: string;
  startDate: string;
  endDate: string;
  current: boolean;
  location: string;
  description: string;
}
export interface ResumeEducation {
  institution: string;
  degree: string;
  field: string;
  startYear: string;
  endYear: string;
  gpa: string;
}
export interface ResumeSkill {
  name: string;
  level: number;
}
export interface ResumeProject {
  name: string;
  description: string;
  tech: string;
  link: string;
}
export interface ResumeCertification {
  name: string;
  issuer: string;
  year: string;
}
export interface ResumeLanguage {
  name: string;
  level: string;
}

export interface ResumeContent {
  name: string;
  jobTitle: string;
  email: string;
  phone: string;
  location: string;
  website: string;
  linkedin: string;
  github: string;
  summary: string;
  experience: ResumeExperience[];
  education: ResumeEducation[];
  skills: ResumeSkill[];
  projects: ResumeProject[];
  certifications: ResumeCertification[];
  languages: ResumeLanguage[];
}

const PAGE = { width: 595.28, height: 841.89 }; // A4 in points
const MARGIN = 56; // ~20mm
const CONTENT_WIDTH = PAGE.width - MARGIN * 2;

/** Join date parts without leaving a dangling separator. */
export function dateRange(start: string, end: string, current = false): string {
  const to = current ? "Present" : end.trim();
  return [start.trim(), to].filter(Boolean).join(" – ");
}

/** True when an entry has any content worth rendering. */
export function hasAnyValue(entry: object): boolean {
  return Object.values(entry).some(
    (v) => typeof v === "string" && v.trim() !== "",
  );
}

export function renderResumeText(pdf: jsPDF, data: ResumeContent): void {
  let y = MARGIN;

  const ensureRoom = (needed: number) => {
    if (y + needed > PAGE.height - MARGIN) {
      pdf.addPage();
      y = MARGIN;
    }
  };

  const write = (
    text: string,
    opts: { size: number; style?: "normal" | "bold" | "italic"; gap?: number; indent?: number } ,
  ) => {
    if (!text.trim()) return;
    pdf.setFont("helvetica", opts.style ?? "normal");
    pdf.setFontSize(opts.size);
    const indent = opts.indent ?? 0;
    const lines = pdf.splitTextToSize(text, CONTENT_WIDTH - indent) as string[];
    const lineHeight = opts.size * 1.25;
    for (const line of lines) {
      // Break between lines, never through one.
      ensureRoom(lineHeight);
      pdf.text(line, MARGIN + indent, y);
      y += lineHeight;
    }
    y += opts.gap ?? 0;
  };

  const heading = (label: string) => {
    ensureRoom(34);
    y += 8;
    pdf.setFont("helvetica", "bold");
    pdf.setFontSize(11);
    pdf.text(label.toUpperCase(), MARGIN, y);
    y += 5;
    pdf.setDrawColor(150);
    pdf.setLineWidth(0.6);
    pdf.line(MARGIN, y, PAGE.width - MARGIN, y);
    y += 13;
  };

  // ── Header ────────────────────────────────────────────────────────────
  write(data.name || "Your Name", { size: 20, style: "bold" });
  write(data.jobTitle, { size: 12, gap: 2 });

  const contact = [data.email, data.phone, data.location, data.website, data.linkedin, data.github]
    .map((v) => v.trim())
    .filter(Boolean)
    .join("  |  ");
  write(contact, { size: 9, gap: 4 });

  // ── Sections ──────────────────────────────────────────────────────────
  if (data.summary.trim()) {
    heading("Professional Summary");
    write(data.summary, { size: 10, gap: 4 });
  }

  const experience = data.experience.filter(hasAnyValue);
  if (experience.length) {
    heading("Work Experience");
    for (const job of experience) {
      write([job.position, job.company].filter(Boolean).join(" — "), {
        size: 11,
        style: "bold",
      });
      const meta = [dateRange(job.startDate, job.endDate, job.current), job.location]
        .filter(Boolean)
        .join("  |  ");
      write(meta, { size: 9, style: "italic" });
      write(job.description, { size: 10, gap: 8 });
    }
  }

  const education = data.education.filter(hasAnyValue);
  if (education.length) {
    heading("Education");
    for (const item of education) {
      write([item.degree, item.field].filter(Boolean).join(", "), {
        size: 11,
        style: "bold",
      });
      const meta = [
        item.institution,
        dateRange(item.startYear, item.endYear),
        item.gpa ? `GPA ${item.gpa}` : "",
      ]
        .filter(Boolean)
        .join("  |  ");
      write(meta, { size: 9, style: "italic", gap: 8 });
    }
  }

  const skills = data.skills.filter((s) => s.name.trim());
  if (skills.length) {
    heading("Skills");
    // Plain comma-separated text: ATS parsers read this reliably, whereas
    // the visual templates' dot ratings carry no machine-readable meaning.
    write(skills.map((s) => s.name.trim()).join(", "), { size: 10, gap: 4 });
  }

  const projects = data.projects.filter(hasAnyValue);
  if (projects.length) {
    heading("Projects");
    for (const project of projects) {
      write(project.name, { size: 11, style: "bold" });
      write([project.tech, project.link].filter(Boolean).join("  |  "), {
        size: 9,
        style: "italic",
      });
      write(project.description, { size: 10, gap: 8 });
    }
  }

  const certifications = data.certifications.filter(hasAnyValue);
  if (certifications.length) {
    heading("Certifications");
    for (const cert of certifications) {
      write([cert.name, cert.issuer, cert.year].filter(Boolean).join("  |  "), {
        size: 10,
        gap: 3,
      });
    }
  }

  const languages = data.languages.filter((l) => l.name.trim());
  if (languages.length) {
    heading("Languages");
    write(
      languages.map((l) => [l.name, l.level].filter(Boolean).join(" (") + (l.level ? ")" : "")).join(", "),
      { size: 10 },
    );
  }
}
