export interface Experience {
  id: string;
  role: string;
  company: string;
  period: string;
  description: string;
}

export interface Education {
  id: string;
  degree: string;
  institution: string;
  period: string;
}

export interface Skill {
  id: string;
  name: string;
}

export type TemplateId = 'moderno' | 'classico' | 'compacto';

export interface ResumeData {
  fullName: string;
  jobTitle: string;
  email: string;
  phone: string;
  city: string;
  linkedin: string;
  summary: string;
  experiences: Experience[];
  education: Education[];
  skills: Skill[];
}

export function emptyResume(): ResumeData {
  return {
    fullName: '',
    jobTitle: '',
    email: '',
    phone: '',
    city: '',
    linkedin: '',
    summary: '',
    experiences: [{ id: 'exp-1', role: '', company: '', period: '', description: '' }],
    education: [{ id: 'edu-1', degree: '', institution: '', period: '' }],
    skills: [{ id: 'sk-1', name: '' }],
  };
}
