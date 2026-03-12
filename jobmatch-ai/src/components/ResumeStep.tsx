'use client';

import { useState, useRef, useCallback } from 'react';
import type { ResumeAnalysis } from '@/types';

interface Props {
  apifyToken: string;
  setApifyToken: (v: string) => void;
  resumeText: string;
  setResumeText: (v: string) => void;
  onAnalysed: (analysis: ResumeAnalysis, title: string) => void;
  onError: (msg: string) => void;
}

export function ResumeStep({ apifyToken, setApifyToken, resumeText, setResumeText, onAnalysed, onError }: Props) {
  const [fileName, setFileName] = useState('');
  const [dragging, setDragging] = useState(false);
  const [parsing, setParsing] = useState(false);
  const [analysing, setAnalysing] = useState(false);
  const [showToken, setShowToken] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const handleFile = useCallback(async (file: File) => {
    if (!file) return;
    setFileName(file.name);
    setParsing(true);
    onError('');
    try {
      const fd = new FormData();
      fd.append('pdf', file);
      const res = await fetch('/api/parse-pdf', { method: 'POST', body: fd });
      const data = await res.json();
      if (data.error) throw new Error(data.error);
      setResumeText(data.text);
    } catch (e: any) {
      onError(`PDF parse failed: ${e.message}`);
    }
    setParsing(false);
  }, [setResumeText, onError]);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setDragging(false);
    const file = e.dataTransfer.files[0];
    if (file?.type === 'application/pdf') handleFile(file);
    else onError('Please drop a PDF file.');
  }, [handleFile, onError]);

  const analyse = async () => {
    if (!resumeText.trim()) { onError('Please upload a PDF or paste your resume text.'); return; }
    if (!apifyToken.trim()) { onError('Apify API token is required to scrape jobs.'); return; }
    setAnalysing(true);
    onError('');
    try {
      const res = await fetch('/api/analyse-resume', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ resumeText }),
      });
      const data = await res.json();
      if (data.error) throw new Error(data.error);
      onAnalysed(data, data.title || '');
    } catch (e: any) {
      onError(`Analysis failed: ${e.message}`);
    }
    setAnalysing(false);
  };

  const inputStyle: React.CSSProperties = {
    width: '100%', background: 'var(--bg)', border: '1px solid var(--border2)',
    borderRadius: 8, padding: '11px 14px', color: 'var(--text)',
    fontSize: 14, outline: 'none', fontFamily: 'var(--font-body)',
    transition: 'border-color 0.2s',
  };

  return (
    <div style={{ animation: 'fadeUp 0.4s ease both' }}>

      {/* Info banner - no API key needed */}
      <div style={{
        background: '#0d2a1a', border: '1px solid #22d17c40',
        borderRadius: 12, padding: '14px 18px', marginBottom: 14,
        display: 'flex', alignItems: 'flex-start', gap: 12,
      }}>
        <span style={{ fontSize: 20 }}>✅</span>
        <div>
          <div style={{ fontWeight: 700, color: 'var(--green)', fontSize: 14, marginBottom: 3 }}>
            No API keys required — completely free to run
          </div>
          <div style={{ color: 'var(--text2)', fontSize: 13, lineHeight: 1.5 }}>
            Resume analysis runs locally using a built-in skill extractor (no AI subscription needed).
            Only your <strong style={{ color: 'var(--text)' }}>free Apify token</strong> is needed for job scraping.
          </div>
        </div>
      </div>

      <Card>
        <SectionTitle num="01" title="Apify Token (for job scraping)" />
        <p style={{ color: 'var(--text2)', fontSize: 13, marginBottom: 12 }}>
          Free at{' '}
          <a href="https://console.apify.com/account/integrations" target="_blank" rel="noreferrer"
            style={{ color: 'var(--accent)', textDecoration: 'none' }}>
            console.apify.com
          </a>
          {' '}→ Account → Integrations → API tokens. Includes $5 free credit/month, no card required.
        </p>
        <div style={{ position: 'relative' }}>
          <input
            style={inputStyle}
            type={showToken ? 'text' : 'password'}
            placeholder="apify_api_xxxxxxxxxxxxxxxx"
            value={apifyToken}
            onChange={(e) => setApifyToken(e.target.value)}
          />
          <button
            onClick={() => setShowToken(!showToken)}
            style={{
              position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)',
              background: 'none', border: 'none', cursor: 'pointer',
              color: 'var(--text3)', fontSize: 15,
            }}
          >{showToken ? '🙈' : '👁'}</button>
        </div>
      </Card>

      <Card style={{ marginTop: 12 }}>
        <SectionTitle num="02" title="Upload Your Resume (PDF)" />

        {/* Drop zone */}
        <div
          style={{
            border: `2px dashed ${dragging ? '#4f8ef7' : fileName ? '#22d17c60' : 'var(--border2)'}`,
            borderRadius: 12, padding: '40px 20px', textAlign: 'center',
            cursor: 'pointer', transition: 'all 0.2s',
            background: dragging ? '#4f8ef708' : fileName ? '#22d17c08' : 'var(--bg2)',
          }}
          onClick={() => fileRef.current?.click()}
          onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
          onDragLeave={() => setDragging(false)}
          onDrop={handleDrop}
        >
          {parsing ? (
            <div style={{ color: 'var(--text2)', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8 }}>
              <Spinner /> Parsing PDF…
            </div>
          ) : fileName ? (
            <div>
              <div style={{ fontSize: 32, marginBottom: 8 }}>✅</div>
              <div style={{ color: 'var(--green)', fontWeight: 600, fontSize: 14 }}>{fileName}</div>
              <div style={{ color: 'var(--text3)', fontSize: 12, marginTop: 4 }}>Click to replace</div>
            </div>
          ) : (
            <div>
              <div style={{ fontSize: 40, marginBottom: 12 }}>📂</div>
              <div style={{ color: 'var(--text)', fontWeight: 600, marginBottom: 4 }}>
                Drop your PDF resume here
              </div>
              <div style={{ color: 'var(--text3)', fontSize: 13 }}>
                or <span style={{ color: 'var(--accent)', textDecoration: 'underline' }}>click to browse</span>
              </div>
            </div>
          )}
        </div>
        <input
          ref={fileRef} type="file" accept=".pdf" style={{ display: 'none' }}
          onChange={(e) => e.target.files?.[0] && handleFile(e.target.files[0])}
        />

        {/* Fallback textarea */}
        <div style={{ marginTop: 20 }}>
          <label style={{ color: 'var(--text2)', fontSize: 13, display: 'block', marginBottom: 8 }}>
            Or paste resume text directly
          </label>
          <textarea
            style={{
              ...inputStyle,
              resize: 'vertical', fontFamily: 'var(--font-mono)', fontSize: 12,
              lineHeight: 1.7, minHeight: 140,
            }}
            placeholder="Paste your resume text here…"
            value={resumeText}
            onChange={(e) => setResumeText(e.target.value)}
            rows={6}
          />
        </div>

        {resumeText && (
          <div style={{
            marginTop: 10, padding: '8px 12px', borderRadius: 8,
            background: '#22d17c10', border: '1px solid #22d17c30',
            display: 'flex', alignItems: 'center', gap: 8,
          }}>
            <span style={{ color: 'var(--green)', fontSize: 13 }}>✓</span>
            <span style={{ color: 'var(--text2)', fontSize: 12 }}>
              {resumeText.length.toLocaleString()} characters loaded — ready for analysis
            </span>
          </div>
        )}

        <BigButton onClick={analyse} loading={analysing} loadingText="Extracting skills…">
          Extract Skills & Continue →
        </BigButton>
      </Card>
    </div>
  );
}

// ── Shared sub-components ─────────────────────────────────────────────
export function Card({ children, style }: { children: React.ReactNode; style?: React.CSSProperties }) {
  return (
    <div style={{
      background: 'var(--surface)', border: '1px solid var(--border)',
      borderRadius: 16, padding: '28px 24px', ...style,
    }}>
      {children}
    </div>
  );
}

export function SectionTitle({ num, title }: { num: string; title: string }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 16 }}>
      <span style={{
        fontFamily: 'var(--font-mono)', fontSize: 11, color: 'var(--accent)',
        background: '#4f8ef715', padding: '2px 8px', borderRadius: 6, letterSpacing: 1,
      }}>{num}</span>
      <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 18, fontWeight: 700, color: 'var(--text)' }}>
        {title}
      </h2>
    </div>
  );
}

export function BigButton({
  children, onClick, loading, loadingText, variant = 'primary', disabled,
}: {
  children: React.ReactNode;
  onClick: () => void;
  loading?: boolean;
  loadingText?: string;
  variant?: 'primary' | 'ghost';
  disabled?: boolean;
}) {
  return (
    <button
      onClick={onClick}
      disabled={loading || disabled}
      style={{
        width: '100%', marginTop: 20, padding: '14px 24px',
        border: variant === 'ghost' ? '1px solid var(--border2)' : 'none',
        borderRadius: 10, cursor: loading || disabled ? 'not-allowed' : 'pointer',
        background: variant === 'ghost' ? 'transparent' : 'linear-gradient(135deg, #4f8ef7, #7c5af7)',
        color: variant === 'ghost' ? 'var(--text2)' : '#fff',
        fontSize: 15, fontWeight: 700, fontFamily: 'var(--font-display)',
        display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
        opacity: loading || disabled ? 0.6 : 1,
        boxShadow: variant === 'ghost' ? 'none' : '0 4px 24px #4f8ef730',
        transition: 'transform 0.15s, opacity 0.15s',
        letterSpacing: 0.3,
      }}
    >
      {loading ? <><Spinner /> {loadingText || 'Loading…'}</> : children}
    </button>
  );
}

export function Spinner() {
  return (
    <span style={{
      display: 'inline-block', width: 14, height: 14,
      border: '2px solid rgba(255,255,255,0.3)',
      borderTopColor: '#fff', borderRadius: '50%',
      animation: 'spin 0.7s linear infinite',
    }} />
  );
}
