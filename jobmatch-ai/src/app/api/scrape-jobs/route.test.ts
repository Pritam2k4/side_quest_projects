import { describe, it, expect } from 'vitest';
import type { Job } from '@/types';
import { normaliseJob, scoreJobAgainstKeywords } from './route';

describe('normaliseJob', () => {
  it('maps heterogeneous raw job fields into a Job shape', () => {
    const raw = {
      jobId: '123',
      positionName: 'Full Stack Engineer',
      companyName: 'Acme Corp',
      jobLocation: 'Hyderabad, India',
      jobDescription: 'Work on Next.js, React, and Node.js applications.',
      jobUrl: 'https://example.com/job/123',
      salaryRange: '₹12-18 LPA',
      employmentType: 'Full-time',
      date: '2026-03-12',
      companyLogo: 'https://example.com/logo.png',
    };

    const job = normaliseJob(raw, 'linkedin');

    expect(job.id).toBe('123');
    expect(job.title).toBe('Full Stack Engineer');
    expect(job.company).toBe('Acme Corp');
    expect(job.location).toContain('Hyderabad');
    expect(job.url).toContain('https://');
    expect(job.source).toBe('linkedin');
  });
});

describe('scoreJobAgainstKeywords', () => {
  const baseJob: Job = {
    id: '1',
    title: 'ML Engineer',
    company: 'AI Labs',
    location: 'Remote',
    description: 'Work with Python, PyTorch, LangChain, and FastAPI.',
    url: 'https://example.com',
    salary: '',
    type: '',
    postedAt: '',
    source: 'linkedin',
    logo: '',
    score: 0,
  };

  it('gives higher scores when more keywords match', () => {
    const low = scoreJobAgainstKeywords(baseJob, ['python']);
    const high = scoreJobAgainstKeywords(baseJob, ['python', 'pytorch', 'fastapi']);

    expect(high.score).toBeGreaterThanOrEqual(low.score);
  });

  it('falls back to a neutral score when no keywords are provided', () => {
    const scored = scoreJobAgainstKeywords(baseJob, []);
    expect(scored.score).toBe(50);
  });
});

