'use client';

export function Header() {
  return (
    <header style={{ textAlign: 'center', padding: '52px 0 8px', animation: 'fadeUp 0.6s ease both' }}>
      <div style={{ display: 'inline-flex', alignItems: 'center', gap: 10, marginBottom: 16 }}>
        <div style={{
          width: 44, height: 44, borderRadius: 12,
          background: 'linear-gradient(135deg, #4f8ef7, #7c5af7)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontSize: 22, boxShadow: '0 0 24px #4f8ef740',
        }}>⚡</div>
        <h1 style={{
          fontFamily: 'var(--font-display)',
          fontSize: 32, fontWeight: 800, letterSpacing: -1,
          background: 'linear-gradient(135deg, #e8eaf0 0%, #8892a8 100%)',
          WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
        }}>
          JobMatch<span style={{
            background: 'linear-gradient(135deg, #4f8ef7, #7c5af7)',
            WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
          }}>AI</span>
        </h1>
      </div>
      <p style={{
        color: 'var(--text2)', fontSize: 15, maxWidth: 420, margin: '0 auto',
        fontFamily: 'var(--font-body)',
      }}>
        Drop your PDF resume → AI extracts your skills → scrapes 5 job platforms → ranks every match
      </p>
    </header>
  );
}
