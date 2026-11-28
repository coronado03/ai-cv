export type ContactInfo = {
  email?: string;
  phone?: string;
  linkedin?: string;
  github?: string;
  location?: string;
};

export type ExperienceEntry = {
  title: string;
  company: string;
  period: string;
  bullets: string[];
};

export type EducationEntry = {
  degree: string;
  institution: string;
  year: string;
};

export type ResumeData = {
  name: string;
  contact: ContactInfo;
  summary?: string;
  experience: ExperienceEntry[];
  education: EducationEntry[];
  skills: string[];
};

export type Meta = {
  fileName: string;
  role: string;
  submittedAt: string;
};
