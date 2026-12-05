export interface ContactInfo {
  email?: string;
  phone?: string;
  linkedin?: string;
  github?: string;
  location?: string;
}

export interface ExperienceEntry {
  title: string;
  company: string;
  period: string;
  bullets: string[];
}

export interface EducationEntry {
  degree: string;
  institution: string;
  year?: string;
}

export interface LanguageEntry {
  language: string;
  proficiency?: string;
}

export interface CourseEntry {
  name: string;
  issuer?: string;
  year?: string;
}

export interface AtsCheck {
  rule: string;
  passed: boolean;
  detail?: string;
}

export interface AtsReport {
  checks: AtsCheck[];
  flaggedIssues: string[];
  matchedKeywords: string[];
}

export interface MarketTrends {
  keywords: string[];
  summary?: string;
  searchPerformed: boolean;
}

export interface ResumeData {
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
}
