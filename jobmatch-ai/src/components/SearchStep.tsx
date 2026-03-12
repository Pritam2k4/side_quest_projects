'use client';

import { useState } from 'react';
import { SOURCES } from '@/types';
import type { ResumeAnalysis, Source } from '@/types';
import type { Job } from '@/types';
import { Card, SectionTitle, BigButton } from './ResumeStep';

interface Props {
  analysis: ResumeAnalysis | null;
  searchQuery: string;
  setSearchQuery: (v: string) => void;
  location: string;
  setLocation: (v: string) => void;
  selectedSources: Source[];
  setSelectedSources: (v: Source[]) => void;
  apifyToken: string;
  onResults: (jobs: Job[], errors: Record<string, string>) => void;
  onBack: () => void;
  onError: (msg: string) => void;
}

export function SearchStep({
  analysis, searchQuery, setSearchQuery, location, setLocation,
  selectedSources, setSelectedSources, apifyToken, onResults, onBack, onError,
}: Props) {
  const [loading, setLoading] = useState(false);
  const [loadingSource, setLoadingSource] = useState('');

  const toggleSource = (src: Source) => {
    setSelectedSources(
      selectedSources.includes(src)
        ? selectedSources.filter((s) => s !== src)
        : [...selectedSources, src]
    );
  };

  const scrape = async () => {
    if (!analysis) { onError('Run resume analysis first.'); return; }
    if (!searchQuery.trim()) { onError('Enter a job title to search.'); return; }
    if (!selectedSources.length) { onError('Select at least one platform.'); return; }
    if (!apifyToken.trim()) { onError('Apify API token is required to scrape jobs.'); return; }
    onError('');
    setLoading(true);
    setLoadingSource('Starting scrapers…');

    try {
      const res = await fetch('/api/scrape-jobs', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          query: searchQuery,
          location,
          sources: selectedSources,
          apifyToken,
          keywords: analysis?.keywords || [],
        }),
      });
      const data = await res.json();
      if (data.error) throw new Error(data.error);
      onResults(data.jobs || [], data.errors || {});
    } catch (e: any) {
      onError(`Scraping failed: ${e.message}`);
    }

    setLoading(false);
    setLoadingSource('');
  };

  const inputStyle: React.CSSProperties = {
    width: '100%', background: 'var(--bg)', border: '1px solid var(--border2)',
    borderRadius: 8, padding: '11px 14px', color: 'var(--text)',
    fontSize: 14, outline: 'none', fontFamily: 'var(--font-body)',
  };

  return (
    <div style={{ animation: 'fadeUp 0.4s ease both' }}>
      {/* Resume analysis summary */}
      {analysis && (
        <Card style={{ marginBottom: 12 }}>
          <div style={{ display: 'flex', alignItems: 'flex-start', gap: 16, flexWrap: 'wrap' }}>
            <div style={{ flex: 1, minWidth: 200 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6 }}>
                <span style={{
                  fontFamily: 'var(--font-mono)', fontSize: 10, color: 'var(--green)',
                  background: '#22d17c15', padding: '2px 8px', borderRadius: 6,
                }}>AI ANALYSIS</span>
                <span style={{
                  fontFamily: 'var(--font-mono)', fontSize: 10, color: 'var(--text3)',
                  background: 'var(--surface2)', padding: '2px 8px', borderRadius: 6,
                }}>{analysis.experience?.toUpperCase()}</span>
              </div>
              <h3 style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 16, marginBottom: 6 }}>
                {analysis.title}
              </h3>
              {analysis.summary && (
                <p style={{ color: 'var(--text2)', fontSize: 13, lineHeight: 1.6 }}>{analysis.summary}</p>
              )}
            </div>
          </div>
          {analysis.keywords?.length > 0 && (
            <div style={{ marginTop: 14 }}>
              <div style={{ fontSize: 11, color: 'var(--text3)', fontFamily: 'var(--font-mono)', marginBottom: 8, letterSpacing: 0.5 }}>
                DETECTED SKILLS
              </div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                {analysis.keywords.slice(0, 20).map((k) => (
                  <span key={k} style={{
                    background: 'var(--surface2)', border: '1px solid var(--border2)',
                    borderRadius: 20, padding: '3px 10px', fontSize: 12, color: 'var(--text2)',
                  }}>{k}</span>
                ))}
              </div>
            </div>
          )}
        </Card>
      )}

      <Card>
        <SectionTitle num="03" title="Search Configuration" />

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 20 }}>
          <div>
            <label style={{ display: 'block', fontSize: 12, color: 'var(--text3)', fontFamily: 'var(--font-mono)', letterSpacing: 0.5, marginBottom: 6 }}>
              JOB TITLE / ROLE *
            </label>
            <input
              style={inputStyle}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="e.g. Software Engineer"
            />
          </div>
          <div>
            <label style={{ display: 'block', fontSize: 12, color: 'var(--text3)', fontFamily: 'var(--font-mono)', letterSpacing: 0.5, marginBottom: 6 }}>
              LOCATION
            </label>
            <input
              style={inputStyle}
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder="e.g. Hyderabad, India"
            />
          </div>
        </div>

        <label style={{ display: 'block', fontSize: 12, color: 'var(--text3)', fontFamily: 'var(--font-mono)', letterSpacing: 0.5, marginBottom: 12 }}>
          SELECT JOB PLATFORMS ({selectedSources.length} selected)
        </label>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(148px, 1fr))', gap: 10, marginBottom: 8 }}>
          {(Object.entries(SOURCES) as [Source, typeof SOURCES[Source]][]).map(([key, meta]) => {
            const active = selectedSources.includes(key);
            return (
              <div
                key={key}
                onClick={() => toggleSource(key)}
                style={{
                  border: `2px solid ${active ? meta.color + '80' : 'var(--border)'}`,
                  borderRadius: 12, padding: '14px 12px', textAlign: 'center',
                  cursor: 'pointer', transition: 'all 0.15s',
                  background: active ? meta.bg : 'var(--bg2)',
                  position: 'relative',
                }}
              >
                {active && (
                  <div style={{
                    position: 'absolute', top: -8, right: -8,
                    width: 20, height: 20, borderRadius: '50%',
                    background: meta.color, display: 'flex', alignItems: 'center',
                    justifyContent: 'center', fontSize: 10, fontWeight: 700, color: '#fff',
                  }}>✓</div>
                )}
                <div style={{ fontSize: 28, marginBottom: 6 }}>{meta.emoji}</div>
                <div style={{
                  fontSize: 13, fontWeight: 700, fontFamily: 'var(--font-display)',
                  color: active ? meta.color : 'var(--text2)', marginBottom: 2,
                }}>{meta.label}</div>
                <div style={{ fontSize: 10, color: 'var(--text3)' }}>{meta.description}</div>
              </div>
            );
          })}
        </div>

        {loading && (
          <div style={{
            marginTop: 16, padding: '14px 16px', borderRadius: 10,
            background: '#4f8ef710', border: '1px solid #4f8ef730',
            display: 'flex', alignItems: 'center', gap: 10,
          }}>
            <div style={{
              width: 8, height: 8, borderRadius: '50%', background: 'var(--accent)',
              animation: 'pulse 1.2s ease infinite',
            }} />
            <span style={{ color: 'var(--text2)', fontSize: 13 }}>
              {loadingSource || 'Scraping job platforms… this may take 60–90s'}
            </span>
          </div>
        )}

        <div style={{ display: 'flex', gap: 10, marginTop: 4 }}>
          <button
            onClick={onBack}
            style={{
              flex: '0 0 auto', padding: '14px 20px', border: '1px solid var(--border2)',
              borderRadius: 10, background: 'transparent', color: 'var(--text2)',
              cursor: 'pointer', fontSize: 14, fontFamily: 'var(--font-display)',
            }}
          >← Back</button>
          <BigButton onClick={scrape} loading={loading} loadingText="Scraping platforms…">
            Find Matching Jobs ⚡
          </BigButton>
        </div>
      </Card>
    </div>
  );
}
