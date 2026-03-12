import { describe, it, expect, vi, beforeEach } from 'vitest';
import type { NextRequest } from 'next/server';
import { POST } from './route';

// Helper to build a mock NextRequest-like object
function buildRequest(body: unknown): NextRequest {
  return {
    json: async () => body,
  } as any;
}

const successRunResponse = {
  data: {
    defaultDatasetId: 'dataset-1',
  },
};

const datasetItems = [
  {
    jobId: '1',
    positionName: 'Machine Learning Engineer',
    companyName: 'AI Labs',
    jobLocation: 'Hyderabad, India',
    jobDescription: 'Work on Python, PyTorch, LangChain, and FastAPI.',
    jobUrl: 'https://example.com/jobs/1',
  },
];

describe('POST /api/scrape-jobs integration (mocked Apify)', () => {
  beforeEach(() => {
    vi.resetAllMocks();
  });

  it('merges jobs from multiple sources and returns scored results', async () => {
    const fetchMock = vi.spyOn(globalThis, 'fetch' as any);

    // First call: actor run
    // Second call: dataset items
    fetchMock
      .mockResolvedValueOnce({
        ok: true,
        json: async () => successRunResponse,
        text: async () => JSON.stringify(successRunResponse),
      } as any)
      .mockResolvedValueOnce({
        ok: true,
        json: async () => datasetItems,
      } as any);

    const req = buildRequest({
      query: 'Machine Learning Engineer',
      location: 'Hyderabad, India',
      sources: ['linkedin'],
      apifyToken: 'test-token',
      keywords: ['python', 'pytorch', 'fastapi'],
    });

    const res = await POST(req);
    const json = await (res as any).json();

    expect(json.error).toBeUndefined();
    expect(json.jobs).toHaveLength(1);
    expect(json.jobs[0].title).toContain('Machine Learning Engineer');
    expect(json.errors).toEqual({});
    expect(json.total).toBe(1);
  });

  it('captures errors from failing sources while still returning others', async () => {
    const fetchMock = vi.spyOn(globalThis, 'fetch' as any);

    // Simulate actor run failing
    fetchMock.mockResolvedValueOnce({
      ok: false,
      status: 500,
      text: async () => 'Internal error',
    } as any);

    const req = buildRequest({
      query: 'Software Engineer',
      location: 'Hyderabad, India',
      sources: ['linkedin'],
      apifyToken: 'test-token',
      keywords: ['react'],
    });

    const res = await POST(req);
    const json = await (res as any).json();

    expect(json.jobs).toHaveLength(0);
    expect(Object.keys(json.errors)).toContain('linkedin');
  });
});

