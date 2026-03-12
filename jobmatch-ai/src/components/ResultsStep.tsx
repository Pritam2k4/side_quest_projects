'use client';

import { useState } from 'react';
import { SOURCES } from '@/types';
import type { Job, Source } from '@/types';
import { Card } from './ResumeStep';

interface Props {
  jobs: Job[];
  scrapeErrors: Record<string, string>;
  selectedSources: Source[];
  onNewSearch: () => void;
  onReset: () => void;
}

export function ResultsStep({ jobs, scrapeErrors, selectedSources, onNewSearch, onReset }: Props) {
  const [sortBy, setSortBy] = useState<'match' | 'recent' | 'alpha'>('match');
  const [filterSource, setFilterSource] = useState<string>('all');
  const [filterScore, setFilterScore] = useState<number>(0);

  const filtered = jobs
    .filter((j) => filterSource === 'all' || j.source === filterSource)
    .filter((j) => j.score >= filterScore);

  const sorted = [...filtered].sort((a, b) => {
    if (sortBy === 'match') return b.score - a.score;
    if (sortBy === 'recent') return (b.postedAt > a.postedAt ? 1 : -1);
    return a.title.localeCompare(b.title);
  });

  const strongMatches = jobs.filter((j) => j.score >= 60).length;
  const errorCount = Object.keys(scrapeErrors).length;

  return (
    <div style={{ animation: 'fadeUp 0.4s ease both' }}>
      {/* Stats */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 10, marginBottom: 16 }}>
        {[
          { label: 'Total Jobs', value: jobs.length, color: 'var(--accent)', icon: '📋' },
          { label: 'Strong Matches', value: strongMatches, color: 'var(--green)', icon: '🎯' },
          { label: 'Platforms', value: selectedSources.length, color: '#7c5af7', icon: '🌐' },
        ].map((s) => (
          <div key={s.label} style={{
            background: 'var(--surface)', border: '1px solid var(--border)',
            borderRadius: 12, padding: '16px', textAlign: 'center',
          }}>
            <div style={{ fontSize: 22, marginBottom: 4 }}>{s.icon}</div>
            <div style={{ fontFamily: 'var(--font-display)', fontSize: 26, fontWeight: 800, color: s.color }}>
              {s.value}
            </div>
            <div style={{ fontSize: 11, color: 'var(--text3)', fontFamily: 'var(--font-mono)', letterSpacing: 0.5 }}>
              {s.label}
            </div>
          </div>
        ))}
      </div>

      {/* Errors summary */}
      {errorCount > 0 && (
        <div style={{
          background: '#2a1a0a', border: '1px solid #f59e0b40', borderRadius: 10,
          padding: '10px 14px', marginBottom: 12, fontSize: 12, color: '#fcd34d',
        }}>
          ⚠️ {errorCount} platform{errorCount > 1 ? 's' : ''} had issues:{' '}
          {Object.entries(scrapeErrors).map(([src]) => SOURCES[src as Source]?.label || src).join(', ')}.
          Results shown are from the successful platforms.
        </div>
      )}

      {/* Controls */}
      <div style={{
        display: 'flex', alignItems: 'center', gap: 10, marginBottom: 16,
        flexWrap: 'wrap',
      }}>
        <span style={{ color: 'var(--text3)', fontSize: 13, flex: 1, fontFamily: 'var(--font-mono)' }}>
          {sorted.length} results
        </span>
        <select
          value={filterSource}
          onChange={(e) => setFilterSource(e.target.value)}
          style={selectStyle}
        >
          <option value="all">All platforms</option>
          {selectedSources.map((src) => (
            <option key={src} value={src}>{SOURCES[src]?.label}</option>
          ))}
        </select>
        <select
          value={filterScore}
          onChange={(e) => setFilterScore(Number(e.target.value))}
          style={selectStyle}
        >
          <option value={0}>All matches</option>
          <option value={40}>40%+ match</option>
          <option value={60}>60%+ match</option>
          <option value={80}>80%+ match</option>
        </select>
        <select
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value as any)}
          style={selectStyle}
        >
          <option value="match">Best match</option>
          <option value="recent">Most recent</option>
          <option value="alpha">A–Z</option>
        </select>
        <button onClick={onNewSearch} style={ghostBtnStyle}>🔄 New Search</button>
        <button onClick={onReset} style={ghostBtnStyle}>↩ Reset</button>
      </div>

      {/* Job list */}
      {sorted.length === 0 ? (
        <div style={{
          textAlign: 'center', padding: '64px 20px',
          background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 16,
        }}>
          <div style={{ fontSize: 52, marginBottom: 12 }}>🔍</div>
          <p style={{ color: 'var(--text2)' }}>No jobs found matching your filters.</p>
          <button onClick={onNewSearch} style={{ ...ghostBtnStyle, marginTop: 16 }}>Try new search</button>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {sorted.map((job, i) => (
            <JobCard key={`${job.id}-${i}`} job={job} rank={i + 1} />
          ))}
        </div>
      )}
    </div>
  );
}

function JobCard({ job, rank }: { job: Job; rank: number }) {
  const [expanded, setExpanded] = useState(false);
  const meta = SOURCES[job.source as Source] || { color: '#4f8ef7', label: job.source, emoji: '💼', bg: '#4f8ef710' };
  const score = job.score;
  const scoreColor = score >= 70 ? 'var(--green)' : score >= 40 ? 'var(--amber)' : 'var(--red)';
  const isTop = rank <= 3;

  return (
    <div style={{
      background: 'var(--surface)',
      border: `1px solid ${isTop ? meta.color + '40' : 'var(--border)'}`,
      borderRadius: 14, padding: '18px 20px', position: 'relative',
      transition: 'border-color 0.2s',
    }}>
      {isTop && (
        <div style={{
          position: 'absolute', top: -10, left: 14,
          background: `linear-gradient(90deg, ${meta.color}, #7c5af7)`,
          color: '#fff', fontSize: 10, fontWeight: 800, fontFamily: 'var(--font-mono)',
          padding: '3px 10px', borderRadius: 20, letterSpacing: 0.5,
        }}>
          #{rank} MATCH
        </div>
      )}

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12 }}>
        <div style={{ flex: 1, paddingTop: isTop ? 6 : 0 }}>
          <h3 style={{
            fontFamily: 'var(--font-display)', fontSize: 16, fontWeight: 700,
            color: 'var(--text)', marginBottom: 8,
          }}>{job.title}</h3>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
            <span style={{
              fontSize: 11, fontWeight: 700, padding: '3px 10px', borderRadius: 20,
              background: meta.bg || meta.color + '15', color: meta.color,
              fontFamily: 'var(--font-mono)',
            }}>
              {meta.emoji} {meta.label}
            </span>
            {job.type && <Chip>{job.type}</Chip>}
            {job.salary && <Chip>💰 {job.salary}</Chip>}
          </div>
        </div>

        {/* Score ring */}
        <div style={{
          flexShrink: 0, width: 56, height: 56, borderRadius: '50%',
          border: `2.5px solid ${scoreColor}`,
          display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
          boxShadow: `0 0 12px ${scoreColor}40`,
        }}>
          <div style={{ fontFamily: 'var(--font-display)', fontSize: 15, fontWeight: 800, color: scoreColor, lineHeight: 1 }}>
            {score}%
          </div>
          <div style={{ fontSize: 8, color: 'var(--text3)', fontFamily: 'var(--font-mono)', letterSpacing: 0.5 }}>
            MATCH
          </div>
        </div>
      </div>

      <div style={{ marginTop: 10, fontSize: 13, color: 'var(--text2)', display: 'flex', flexWrap: 'wrap', gap: 8 }}>
        {job.company !== 'Unknown' && <span>🏢 <strong style={{ color: 'var(--text)' }}>{job.company}</strong></span>}
        {job.location && job.location !== '—' && <span>📍 {job.location}</span>}
        {job.postedAt && <span>🕒 {job.postedAt}</span>}
      </div>

      {job.description && (
        <div style={{ marginTop: 10, fontSize: 13, color: 'var(--text2)', lineHeight: 1.65 }}>
          {expanded ? job.description : job.description.slice(0, 160) + (job.description.length > 160 ? '…' : '')}
          {job.description.length > 160 && (
            <button
              onClick={() => setExpanded(!expanded)}
              style={{ background: 'none', border: 'none', color: 'var(--accent)', cursor: 'pointer', fontSize: 12, marginLeft: 4 }}
            >
              {expanded ? 'less ↑' : 'more ↓'}
            </button>
          )}
        </div>
      )}

      {job.url && job.url !== '#' && (
        <a
          href={job.url} target="_blank" rel="noreferrer"
          style={{
            display: 'inline-flex', alignItems: 'center', gap: 6,
            marginTop: 14, padding: '8px 16px', borderRadius: 8,
            background: `${meta.color}20`, color: meta.color,
            textDecoration: 'none', fontSize: 13, fontWeight: 700,
            fontFamily: 'var(--font-display)', border: `1px solid ${meta.color}40`,
            transition: 'background 0.15s',
          }}
        >
          Apply on {meta.label} →
        </a>
      )}
    </div>
  );
}

function Chip({ children }: { children: React.ReactNode }) {
  return (
    <span style={{
      fontSize: 11, padding: '3px 10px', borderRadius: 20,
      background: 'var(--surface2)', color: 'var(--text3)',
      border: '1px solid var(--border)',
    }}>{children}</span>
  );
}

const selectStyle: React.CSSProperties = {
  background: 'var(--surface)', border: '1px solid var(--border2)',
  borderRadius: 8, padding: '7px 10px', color: 'var(--text2)',
  fontSize: 12, cursor: 'pointer', fontFamily: 'var(--font-mono)',
  outline: 'none',
};

const ghostBtnStyle: React.CSSProperties = {
  background: 'var(--surface)', border: '1px solid var(--border2)',
  borderRadius: 8, padding: '7px 12px', color: 'var(--text2)',
  cursor: 'pointer', fontSize: 12, fontFamily: 'var(--font-body)',
};
