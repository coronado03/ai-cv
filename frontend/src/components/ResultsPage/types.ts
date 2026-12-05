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
  year?: string;
};

export type LanguageEntry = {
  language: string;
  proficiency?: string;
};

export type CourseEntry = {
  name: string;
  issuer?: string;
  year?: string;
};

export type AtsCheck = {
  rule: string;
  passed: boolean;
  detail?: string;
};

export type AtsReport = {
  checks: AtsCheck[];
  flaggedIssues: string[];
  matchedKeywords: string[];
};

export type MarketTrends = {
  keywords: string[];
  summary?: string;
  searchPerformed: boolean;
};

export type ResumeData = {
  name: string;
  contact: ContactInfo;
  summary?: string;
  experience: ExperienceEntry[];
  education: EducationEntry[];
  skills: string[];
  languages?: LanguageEntry[];
  courses?: CourseEntry[];
  atsReport?: AtsReport;
  marketTrends?: MarketTrends;
};

export type Meta = {
  fileName: string;
  role: string;
  submittedAt: string;
};
