import { describe, it, expect } from 'vitest';
import { extractKeywords } from './route';

const sampleResume = `
Pujari Preetam
Hyderabad, India

Skills: Python, SQL, Docker, Git, FastAPI, Streamlit, LangChain, Gemini, ChromaDB
Experience: 2 years of experience building AI/ML projects and RAG systems.
`;

describe('extractKeywords', () => {
  it('extracts technical and soft skills and infers title/experience', () => {
    const analysis = extractKeywords(sampleResume);

    expect(analysis.keywords.length).toBeGreaterThan(0);
    expect(analysis.skills.technical).toContain('python');
    expect(analysis.skills.technical).toContain('sql');
    expect(analysis.experience).toBeDefined();
    expect(analysis.title).toBeTypeOf('string');
    expect(analysis.summary.length).toBeGreaterThan(0);
  });
});

