export interface ResumeAnalysis {
  keywords: string[];
  title: string;
  summary: string;
  experience: 'junior' | 'mid' | 'senior';
  skills: {
    technical: string[];
    soft: string[];
  };
}

export interface Job {
  id: string;
  title: string;
  company: string;
  location: string;
  description: string;
  url: string;
  salary: string;
  type: string;
  postedAt: string;
  source: string;
  logo: string;
  score: number;
}

export type Source = 'linkedin' | 'indeed' | 'internshala' | 'glassdoor' | 'google';

export interface SourceMeta {
  label: string;
  color: string;
  bg: string;
  emoji: string;
  description: string;
}

export const SOURCES: Record<Source, SourceMeta> = {
  linkedin: {
    label: 'LinkedIn',
    color: '#0A66C2',
    bg: '#0A66C215',
    emoji: '💼',
    description: 'Professional network',
  },
  indeed: {
    label: 'Indeed',
    color: '#2164F3',
    bg: '#2164F315',
    emoji: '🔍',
    description: 'World\'s #1 job site',
  },
  internshala: {
    label: 'Internshala',
    color: '#11A663',
    bg: '#11A66315',
    emoji: '🎓',
    description: 'India\'s top internships',
  },
  glassdoor: {
    label: 'Glassdoor',
    color: '#0CAA41',
    bg: '#0CAA4115',
    emoji: '🪟',
    description: 'Jobs + company reviews',
  },
  google: {
    label: 'Google Jobs',
    color: '#EA4335',
    bg: '#EA433515',
    emoji: '🌐',
    description: 'Aggregated job listings',
  },
};
