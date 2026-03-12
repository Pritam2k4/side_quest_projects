import { NextRequest, NextResponse } from 'next/server';
import type { ResumeAnalysis } from '@/types';

export const runtime = 'nodejs';

// ── Built-in skill dictionary — no API key needed ─────────────────────
const TECH_SKILLS = [
  // Languages
  'javascript','typescript','python','java','c++','c#','go','rust','ruby','php','swift','kotlin','scala','r','matlab',
  // Frontend
  'react','next.js','nextjs','vue','angular','svelte','html','css','tailwind','sass','webpack','vite',
  // Backend
  'node.js','nodejs','express','fastapi','django','flask','spring','laravel','rails','graphql','rest','api',
  // Data / AI
  'machine learning','deep learning','tensorflow','pytorch','pandas','numpy','sql','nosql','data analysis',
  'data science','nlp','computer vision','llm','ai','ml','scikit-learn','keras',
  // Cloud / DevOps
  'aws','azure','gcp','docker','kubernetes','ci/cd','github actions','terraform','linux','bash','git',
  // Databases
  'postgresql','mysql','mongodb','redis','elasticsearch','firebase','supabase','sqlite',
  // Mobile
  'react native','flutter','android','ios','expo',
  // Other
  'microservices','agile','scrum','figma','photoshop','excel','power bi','tableau',
];

const SOFT_SKILLS = [
  'leadership','communication','teamwork','problem solving','critical thinking',
  'project management','time management','collaboration','mentoring','presentation',
];

const JOB_TITLE_MAP: Record<string, string[]> = {
  'Full Stack Developer':    ['react','node','javascript','typescript','html','css','express','nextjs','next.js'],
  'Frontend Developer':      ['react','vue','angular','javascript','typescript','html','css','tailwind','figma'],
  'Backend Developer':       ['node','python','java','go','express','django','spring','sql','api','postgresql','mysql'],
  'Data Scientist':          ['python','machine learning','deep learning','pandas','numpy','tensorflow','pytorch','sql','data analysis'],
  'ML Engineer':             ['machine learning','tensorflow','pytorch','python','mlops','docker','kubernetes','llm'],
  'DevOps Engineer':         ['docker','kubernetes','aws','azure','gcp','ci/cd','terraform','linux','bash'],
  'Mobile Developer':        ['react native','flutter','swift','kotlin','android','ios','expo'],
  'Cloud Architect':         ['aws','azure','gcp','terraform','kubernetes','microservices','docker'],
  'Data Analyst':            ['sql','excel','python','power bi','tableau','data analysis','r','pandas'],
  'Software Engineer':       ['javascript','python','java','c++','git','api','sql','agile'],
  'UI/UX Designer':          ['figma','photoshop','css','html','tailwind','ux','ui','design'],
  'Product Manager':         ['agile','scrum','project management','communication','leadership','roadmap'],
};

export function extractKeywords(text: string): ResumeAnalysis {
  const lower = text.toLowerCase();

  const technical = TECH_SKILLS.filter((s) => lower.includes(s));
  const soft = SOFT_SKILLS.filter((s) => lower.includes(s));
  const keywords = [...new Set([...technical, ...soft])];

  // Infer experience level
  const yearsMatch = lower.match(/(\d+)\+?\s*years?\s*(of\s*)?(experience|exp)/i);
  const years = yearsMatch ? parseInt(yearsMatch[1]) : 0;
  const experience =
    lower.includes('senior') || lower.includes('lead') || lower.includes('principal') || years >= 5 ? 'senior' :
    lower.includes('junior') || lower.includes('intern') || years <= 1 ? 'junior' :
    'mid';

  // Score job titles by keyword overlap
  let bestTitle = 'Software Engineer';
  let bestScore = 0;
  for (const [title, titleKeywords] of Object.entries(JOB_TITLE_MAP)) {
    const score = titleKeywords.filter((k) => lower.includes(k)).length;
    if (score > bestScore) { bestScore = score; bestTitle = title; }
  }

  // Build a short summary
  const summary = `${experience.charAt(0).toUpperCase() + experience.slice(1)}-level professional with expertise in ${technical.slice(0, 3).join(', ')}${technical.length > 3 ? ' and more' : ''}.`;

  return {
    keywords: keywords.slice(0, 20),
    title: bestTitle,
    experience,
    skills: {
      technical: technical.slice(0, 15),
      soft,
    },
    summary,
  };
}

export async function POST(req: NextRequest) {
  try {
    const { resumeText } = await req.json();
    if (!resumeText) return NextResponse.json({ error: 'No resume text' }, { status: 400 });

    const result = extractKeywords(resumeText);
    return NextResponse.json(result);
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
