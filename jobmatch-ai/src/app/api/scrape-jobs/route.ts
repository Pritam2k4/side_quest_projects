import { NextRequest, NextResponse } from 'next/server';
import type { Job, Source } from '@/types';

export const runtime = 'nodejs';
export const maxDuration = 120;

const ACTOR_CONFIGS: Record<Source, {
  id: string;
  buildInput: (query: string, location: string) => Record<string, unknown>;
}> = {
  linkedin: {
    id: 'happitap/linkedin-job-scraper',
    buildInput: (query, location) => ({
      keywords: query,
      location: location || 'India',
      maxJobs: 15,
    }),
  },
  indeed: {
    id: 'misceres/indeed-scraper',
    buildInput: (query, location) => ({
      position: query,
      location: location || 'India',
      maxItems: 15,
      country: 'IN',
    }),
  },
  internshala: {
    id: 'salman_bareesh/internshala-scrapper',
    buildInput: (query) => ({
      searchKeyword: query,
      maxItems: 15,
    }),
  },
  glassdoor: {
    id: 'bebity/glassdoor-jobs-scraper',
    buildInput: (query, location) => ({
      keyword: query,
      location: location || 'India',
      maxItems: 15,
    }),
  },
  google: {
    id: 'curious_coder/google-jobs-scraper',
    buildInput: (query, location) => ({
      query: `${query} jobs ${location || 'India'}`,
      maxItems: 15,
    }),
  },
};

export function normaliseJob(raw: Record<string, unknown>, source: Source): Job {
  const r = raw as Record<string, any>;
  return {
    id: r.id || r.jobId || r.jobID || Math.random().toString(36).slice(2),
    title: r.positionName || r.title || r.job_title || r.jobTitle || r.position || 'Untitled',
    company: r.company || r.companyName || r.company_name || r.employer || 'Unknown',
    location: r.location || r.jobLocation || r.city || r.place || '—',
    description: (r.description || r.jobDescription || r.snippet || r.summary || '').slice(0, 500),
    url: r.url || r.jobUrl || r.applyUrl || r.link || '#',
    salary: r.salary || r.salaryRange || r.compensation || '',
    type: r.employmentType || r.jobType || r.type || '',
    postedAt: r.postedAt || r.date || r.publishedAt || '',
    source,
    logo: r.companyLogo || r.logo || '',
    score: 0,
  };
}

export function scoreJobAgainstKeywords(job: Job, keywords: string[]): Job {
  const kws = keywords || [];
  const haystack = [job.title, job.company, job.description].join(' ').toLowerCase();
  let score = 0;
  kws.forEach((kw) => {
    if (haystack.includes(kw.toLowerCase())) score++;
  });
  const pct = kws.length ? Math.round((score / kws.length) * 100) : 50;
  return { ...job, score: pct };
}

async function runActor(
  actorId: string,
  input: Record<string, unknown>,
  apiToken: string
): Promise<Record<string, any>[]> {
  // Start run and wait up to 90s
  const runRes = await fetch(
    `https://api.apify.com/v2/acts/${encodeURIComponent(actorId)}/runs?token=${apiToken}&waitForFinish=90`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(input),
    }
  );

  if (!runRes.ok) {
    const err = await runRes.text();
    throw new Error(`Actor run failed (${runRes.status}): ${err.slice(0, 200)}`);
  }

  const runData = await runRes.json();
  const datasetId = runData.data?.defaultDatasetId;
  if (!datasetId) throw new Error('No dataset ID in response');

  const dataRes = await fetch(
    `https://api.apify.com/v2/datasets/${datasetId}/items?token=${apiToken}&limit=20&clean=true`
  );
  if (!dataRes.ok) throw new Error(`Dataset fetch failed (${dataRes.status})`);

  const items = await dataRes.json();
  return Array.isArray(items) ? items : [];
}

export async function POST(req: NextRequest) {
  try {
    const { query, location, sources, apifyToken, keywords } = await req.json();

    const effectiveToken = apifyToken || process.env.NEXT_PUBLIC_APIFY_TOKEN;
    if (!effectiveToken) {
      return NextResponse.json({ error: 'Apify token required' }, { status: 400 });
    }

    if (!sources?.length) {
      return NextResponse.json({ error: 'Select at least one source' }, { status: 400 });
    }

    const results: Job[] = [];
    const errors: Record<Source, string> = {};

    // Run actors in parallel
    await Promise.allSettled(
      (sources as Source[]).map(async (src) => {
        const config = ACTOR_CONFIGS[src];
        if (!config) return;
        try {
          const raw = await runActor(config.id, config.buildInput(query, location), effectiveToken);
          const normalised = raw.map((j) => normaliseJob(j, src));
          results.push(...normalised);
        } catch (e: any) {
          errors[src] = e.message;
        }
      })
    );

    // Score jobs against resume keywords
    const scored = results.map((job) => scoreJobAgainstKeywords(job, keywords || []));
    scored.sort((a, b) => b.score - a.score);

    return NextResponse.json({ jobs: scored, errors, total: scored.length });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
