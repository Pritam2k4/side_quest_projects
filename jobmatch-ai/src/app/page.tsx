'use client';

import { useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { ResumeStep } from '@/components/ResumeStep';
import { SearchStep } from '@/components/SearchStep';
import { ResultsStep } from '@/components/ResultsStep';
import { Header } from '@/components/Header';
import { Stepper } from '@/components/Stepper';
import type { ResumeAnalysis, Job, Source } from '@/types';

export type Step = 'resume' | 'search' | 'results';

export default function Home() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [step, setStepState] = useState<Step>(() => {
    const param = searchParams?.get('step');
    return param === 'search' || param === 'results' ? param : 'resume';
  });

  const setStep = (next: Step) => {
    setStepState(next);
    const params = new URLSearchParams(searchParams ?? undefined);
    params.set('step', next);
    router.replace(`/?${params.toString()}`, { scroll: false });
  };
  const [apifyToken, setApifyToken] = useState('');
  const [resumeText, setResumeText] = useState('');
  const [analysis, setAnalysis] = useState<ResumeAnalysis | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [location, setLocation] = useState('');
  const [selectedSources, setSelectedSources] = useState<Source[]>(['linkedin', 'indeed', 'internshala']);
  const [jobs, setJobs] = useState<Job[]>([]);
  const [scrapeErrors, setScrapeErrors] = useState<Record<string, string>>({});
  const [globalError, setGlobalError] = useState('');

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg)', position: 'relative', overflow: 'hidden' }}>
      {/* Ambient glow bg */}
      <div style={{
        position: 'fixed', inset: 0, pointerEvents: 'none', zIndex: 0,
        background: 'radial-gradient(ellipse 60% 40% at 70% 10%, #4f8ef710 0%, transparent 60%), radial-gradient(ellipse 50% 30% at 20% 80%, #7c5af708 0%, transparent 60%)',
      }} />

      {/* Grid overlay */}
      <div style={{
        position: 'fixed', inset: 0, pointerEvents: 'none', zIndex: 0,
        backgroundImage: 'linear-gradient(var(--border) 1px, transparent 1px), linear-gradient(90deg, var(--border) 1px, transparent 1px)',
        backgroundSize: '48px 48px',
        opacity: 0.25,
        maskImage: 'radial-gradient(ellipse at center, black 30%, transparent 75%)',
      }} />

      <div style={{ position: 'relative', zIndex: 1, maxWidth: 860, margin: '0 auto', padding: '0 20px 80px' }}>
        <Header />
        <Stepper step={step} />

        <div style={{ marginTop: 32 }}>
          {globalError && (
            <div style={{
              background: '#2a0f0f', border: '1px solid #f0525240', color: '#fca5a5',
              padding: '12px 16px', borderRadius: 10, marginBottom: 20, fontSize: 13,
              display: 'flex', alignItems: 'center', gap: 8,
            }}>
              <span>⚠️</span> {globalError}
            </div>
          )}

          {step === 'resume' && (
            <ResumeStep
              apifyToken={apifyToken}
              setApifyToken={setApifyToken}
              resumeText={resumeText}
              setResumeText={setResumeText}
              onAnalysed={(a, title) => {
                setAnalysis(a);
                setSearchQuery(title);
                setGlobalError('');
                setStep('search');
              }}
              onError={setGlobalError}
            />
          )}

          {step === 'search' && (
            <SearchStep
              analysis={analysis}
              searchQuery={searchQuery}
              setSearchQuery={setSearchQuery}
              location={location}
              setLocation={setLocation}
              selectedSources={selectedSources}
              setSelectedSources={setSelectedSources}
              apifyToken={apifyToken}
              onResults={(j, errs) => {
                setJobs(j);
                setScrapeErrors(errs);
                setGlobalError('');
                setStep('results');
              }}
              onBack={() => setStep('resume')}
              onError={setGlobalError}
            />
          )}

          {step === 'results' && (
            <ResultsStep
              jobs={jobs}
              scrapeErrors={scrapeErrors}
              selectedSources={selectedSources}
              onNewSearch={() => { setJobs([]); setStep('search'); }}
              onReset={() => { setJobs([]); setAnalysis(null); setResumeText(''); setStep('resume'); }}
            />
          )}
        </div>
      </div>
    </div>
  );
}
