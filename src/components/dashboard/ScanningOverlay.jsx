import React, { useEffect, useState } from 'react';

const NEON_CYAN   = '#00f5ff';
const NEON_GREEN  = '#39ff14';
const NEON_PURPLE = '#bf5af2';

/* ── Tiny helper: animated counter ─────────────────────────── */
function useAnimatedValue(target) {
  const [display, setDisplay] = useState(0);
  useEffect(() => {
    const id = setInterval(() => {
      setDisplay(prev => {
        if (prev >= target) { clearInterval(id); return target; }
        return Math.min(prev + 2, target);
      });
    }, 16);
    return () => clearInterval(id);
  }, [target]);
  return display;
}

/* ── Fake resume lines to make it look real ────────────────── */
const ResumeLines = ({ candidateName }) => (
  <div style={{ fontFamily: 'monospace', padding: '18px 22px', lineHeight: 1.55 }}>
    {/* Header block */}
    <div style={{ textAlign: 'center', marginBottom: 12 }}>
      <div style={{
        fontSize: 13, fontWeight: 700, color: NEON_CYAN,
        textShadow: `0 0 8px ${NEON_CYAN}`,
        letterSpacing: 2, textTransform: 'uppercase'
      }}>
        {candidateName || 'Loading...'}
      </div>
      <div style={{ fontSize: 8, color: '#88aacc', marginTop: 3 }}>
        ● ─────────────────────────────── ●
      </div>
    </div>

    {/* Contact line */}
    <div style={{ fontSize: 7, color: '#aaccee', marginBottom: 10, textAlign: 'center' }}>
      ✉ candidate@email.com &nbsp;|&nbsp; ☎ +91 98765 43210 &nbsp;|&nbsp; 🔗 linkedin.com/in/
    </div>

    {/* Section label */}
    <div style={{ fontSize: 8, color: NEON_GREEN, fontWeight: 700, letterSpacing: 2, textShadow: `0 0 5px ${NEON_GREEN}`, marginBottom: 4 }}>
      SKILLS
    </div>
    {['▪ JavaScript  ▪ React.js  ▪ Node.js', '▪ Python  ▪ SQL  ▪ REST APIs'].map((l, i) => (
      <div key={i} style={{ fontSize: 7, color: '#cde', marginBottom: 2 }}>{l}</div>
    ))}

    <div style={{ borderTop: '1px solid #2a4a6a', margin: '8px 0' }} />

    <div style={{ fontSize: 8, color: NEON_GREEN, fontWeight: 700, letterSpacing: 2, textShadow: `0 0 5px ${NEON_GREEN}`, marginBottom: 4 }}>
      EXPERIENCE
    </div>
    {['Full Stack Developer — TechCorp', '  React, Node.js, PostgreSQL | 2022–Present',
      'Junior Dev — StartupXYZ', '  Python, Django, REST | 2020–2022'].map((l, i) => (
      <div key={i} style={{ fontSize: 7, color: i % 2 === 0 ? '#cde' : '#88aacc', marginBottom: 2 }}>{l}</div>
    ))}

    <div style={{ borderTop: '1px solid #2a4a6a', margin: '8px 0' }} />

    <div style={{ fontSize: 8, color: NEON_GREEN, fontWeight: 700, letterSpacing: 2, textShadow: `0 0 5px ${NEON_GREEN}`, marginBottom: 4 }}>
      EDUCATION
    </div>
    <div style={{ fontSize: 7, color: '#cde', marginBottom: 2 }}>B.Tech Computer Science — State University</div>
    <div style={{ fontSize: 7, color: '#88aacc' }}>GPA: 8.6 / 10 &nbsp;|&nbsp; 2016–2020</div>
  </div>
);

/* ── Main Overlay ───────────────────────────────────────────── */
const ScanningOverlay = ({ progress, candidateName, isVisible }) => {
  const displayPct = useAnimatedValue(progress);
  const [matrixChars, setMatrixChars] = useState('');

  /* Scroll random hex chars in status bar */
  useEffect(() => {
    const id = setInterval(() => {
      setMatrixChars(Array.from({ length: 28 }, () =>
        '0123456789ABCDEF'[Math.floor(Math.random() * 16)]
      ).join(' '));
    }, 80);
    return () => clearInterval(id);
  }, []);

  if (!isVisible) return null;

  const pctColor = displayPct < 40 ? NEON_CYAN : displayPct < 80 ? NEON_GREEN : '#ffaa00';
  const circumference = 2 * Math.PI * 52; // r=52
  const dashOffset = circumference - (displayPct / 100) * circumference;

  return (
    <>
      {/* Keyframe Animations */}
      <style>{`
        @keyframes laser-sweep {
          0%   { top: 0%; }
          100% { top: 100%; }
        }
        @keyframes scan-pulse {
          0%, 100% { opacity: 0.6; box-shadow: 0 0 8px 2px #00f5ff88; }
          50%       { opacity: 1;   box-shadow: 0 0 24px 6px #00f5ffdd, 0 0 40px 10px #00f5ff44; }
        }
        @keyframes corner-blink {
          0%, 100% { opacity: 1; }
          50%       { opacity: 0.3; }
        }
        @keyframes flicker {
          0%, 100% { opacity: 1; }
          92%       { opacity: 1; }
          93%       { opacity: 0.4; }
          94%       { opacity: 1; }
          97%       { opacity: 0.7; }
          98%       { opacity: 1; }
        }
        @keyframes grid-scroll {
          from { background-position: 0 0; }
          to   { background-position: 40px 40px; }
        }
        @keyframes hud-slide-in {
          from { transform: translateX(-30px); opacity: 0; }
          to   { transform: translateX(0);     opacity: 1; }
        }
        @keyframes pct-glow {
          0%, 100% { filter: drop-shadow(0 0 4px currentColor); }
          50%       { filter: drop-shadow(0 0 14px currentColor) drop-shadow(0 0 28px currentColor); }
        }
      `}</style>

      {/* ── Backdrop ── */}
      <div style={{
        position: 'fixed', inset: 0, zIndex: 200,
        background: 'radial-gradient(ellipse at 50% 40%, #050d1a 0%, #000508 100%)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        animation: 'flicker 8s infinite',
      }}>

        {/* Scrolling grid */}
        <div style={{
          position: 'absolute', inset: 0, opacity: 0.12,
          backgroundImage: `linear-gradient(${NEON_CYAN}33 1px, transparent 1px),
                            linear-gradient(90deg, ${NEON_CYAN}33 1px, transparent 1px)`,
          backgroundSize: '40px 40px',
          animation: 'grid-scroll 3s linear infinite',
        }} />

        {/* ── Layout: HUD Left | Resume Center | Stats Right ── */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 32, position: 'relative', zIndex: 2 }}>

          {/* ─── LEFT HUD PANEL ─── */}
          <div style={{
            width: 180, color: NEON_CYAN, fontFamily: 'monospace',
            animation: 'hud-slide-in 0.5s ease-out',
          }}>
            <div style={{ fontSize: 9, letterSpacing: 3, color: NEON_PURPLE, marginBottom: 12, textShadow: `0 0 8px ${NEON_PURPLE}` }}>
              ■ HIREAI SCAN ENGINE v2.0
            </div>

            {[
              ['STATUS',   'ACTIVE'],
              ['MODE',     'AI EXTRACT'],
              ['ENGINE',   'NLP + ML'],
              ['BATCH',    'CONCURRENT ×5'],
              ['QUEUE',    'PROCESSING...'],
            ].map(([k, v]) => (
              <div key={k} style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6, fontSize: 9 }}>
                <span style={{ color: '#4488aa' }}>{k}</span>
                <span style={{ color: NEON_GREEN, textShadow: `0 0 6px ${NEON_GREEN}` }}>{v}</span>
              </div>
            ))}

            <div style={{ borderTop: `1px solid ${NEON_CYAN}33`, margin: '12px 0' }} />

            <div style={{ fontSize: 7, color: '#446688', wordBreak: 'break-all', lineHeight: 1.7, letterSpacing: 1 }}>
              {matrixChars}
            </div>

            {/* Mini waveform */}
            <div style={{ display: 'flex', alignItems: 'flex-end', gap: 2, height: 20, marginTop: 12 }}>
              {Array.from({ length: 20 }, (_, i) => (
                <div key={i} style={{
                  width: 5, borderRadius: 1,
                  height: Math.random() > 0.5 ? `${Math.floor(Math.random() * 100)}%` : '20%',
                  background: NEON_CYAN, opacity: 0.6,
                  transition: 'height 0.08s',
                }} />
              ))}
            </div>
          </div>

          {/* ─── CENTER: RESUME DOCUMENT ─── */}
          <div style={{ position: 'relative' }}>
            {/* Corner brackets — targeting reticle style */}
            {[
              { top: -10, left: -10, borderTop: `2px solid ${NEON_CYAN}`, borderLeft: `2px solid ${NEON_CYAN}` },
              { top: -10, right: -10, borderTop: `2px solid ${NEON_CYAN}`, borderRight: `2px solid ${NEON_CYAN}` },
              { bottom: -10, left: -10, borderBottom: `2px solid ${NEON_CYAN}`, borderLeft: `2px solid ${NEON_CYAN}` },
              { bottom: -10, right: -10, borderBottom: `2px solid ${NEON_CYAN}`, borderRight: `2px solid ${NEON_CYAN}` },
            ].map((s, i) => (
              <div key={i} style={{
                position: 'absolute', width: 18, height: 18, ...s,
                animation: 'corner-blink 1.5s ease-in-out infinite',
                animationDelay: `${i * 0.2}s`,
              }} />
            ))}

            {/* The "Resume Paper" */}
            <div style={{
              width: 240, height: 340,
              background: 'linear-gradient(160deg, #0a1628ee 0%, #060f1eee 100%)',
              border: `1px solid ${NEON_CYAN}55`,
              borderRadius: 6,
              overflow: 'hidden',
              position: 'relative',
              boxShadow: `0 0 30px ${NEON_CYAN}22, 0 0 60px #000a`,
            }}>

              {/* Paper texture lines */}
              <ResumeLines candidateName={candidateName?.replace('.pdf', '').replace(/_/g, ' ') || 'Analyzing...'} />

              {/* ── LASER SCAN LINE ── */}
              <div style={{
                position: 'absolute', left: 0, right: 0, height: 3,
                background: `linear-gradient(90deg, transparent 0%, ${NEON_CYAN}aa 20%, ${NEON_CYAN} 50%, ${NEON_CYAN}aa 80%, transparent 100%)`,
                animation: 'laser-sweep 1.8s linear infinite, scan-pulse 1.8s ease-in-out infinite',
                zIndex: 10,
              }} />

              {/* Scan glow behind the laser */}
              <div style={{
                position: 'absolute', left: 0, right: 0, height: 40,
                background: `linear-gradient(to bottom, ${NEON_CYAN}22 0%, transparent 100%)`,
                animation: 'laser-sweep 1.8s linear infinite',
                transform: 'translateY(-37px)',
                zIndex: 9,
                pointerEvents: 'none',
              }} />
            </div>

            {/* Live candidate label below document */}
            <div style={{
              marginTop: 10, textAlign: 'center',
              fontSize: 10, fontFamily: 'monospace', letterSpacing: 2,
              color: NEON_CYAN, textShadow: `0 0 10px ${NEON_CYAN}`,
              textTransform: 'uppercase', whiteSpace: 'nowrap',
              overflow: 'hidden', textOverflow: 'ellipsis', maxWidth: 240,
            }}>
              ▶ {(candidateName || 'Initializing...').replace('.pdf', '').replace(/_/g, ' ')}
            </div>
          </div>

          {/* ─── RIGHT: CIRCULAR PERCENTAGE ─── */}
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 20 }}>
            
            {/* Ring */}
            <div style={{ position: 'relative', width: 140, height: 140, animation: 'pct-glow 2s ease-in-out infinite' }}>
              <svg width="140" height="140" style={{ transform: 'rotate(-90deg)' }}>
                {/* Bg ring */}
                <circle cx="70" cy="70" r="52" fill="none" stroke="#0d2030" strokeWidth="10" />
                {/* Progress ring */}
                <circle cx="70" cy="70" r="52" fill="none"
                  stroke={pctColor}
                  strokeWidth="10"
                  strokeLinecap="round"
                  strokeDasharray={circumference}
                  strokeDashoffset={dashOffset}
                  style={{ transition: 'stroke-dashoffset 0.4s ease, stroke 0.6s ease', filter: `drop-shadow(0 0 6px ${pctColor})` }}
                />
              </svg>
              <div style={{
                position: 'absolute', inset: 0, display: 'flex',
                flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
              }}>
                <span style={{
                  fontSize: 28, fontWeight: 900, fontFamily: 'monospace',
                  color: pctColor, textShadow: `0 0 16px ${pctColor}`,
                  lineHeight: 1,
                }}>{displayPct}%</span>
                <span style={{ fontSize: 8, color: '#4488aa', letterSpacing: 2, marginTop: 4 }}>COMPLETE</span>
              </div>
            </div>

            {/* Status lines */}
            <div style={{ fontFamily: 'monospace', textAlign: 'right', fontSize: 9, color: '#4488aa', lineHeight: 2 }}>
              {[
                ['EXTRACTED', displayPct > 10 ? '✓' : '...'],
                ['SCORED',    displayPct > 50 ? '✓' : '...'],
                ['RANKED',    displayPct > 90 ? '✓' : '...'],
              ].map(([k, v]) => (
                <div key={k} style={{ display: 'flex', justifyContent: 'space-between', gap: 16 }}>
                  <span>{k}</span>
                  <span style={{ color: v === '✓' ? NEON_GREEN : '#2244aa', textShadow: v === '✓' ? `0 0 6px ${NEON_GREEN}` : 'none' }}>{v}</span>
                </div>
              ))}
            </div>

            {/* Pulse dot */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <div style={{
                width: 8, height: 8, borderRadius: '50%',
                background: NEON_GREEN, boxShadow: `0 0 10px ${NEON_GREEN}`,
                animation: 'corner-blink 1s ease-in-out infinite',
              }} />
              <span style={{ fontSize: 9, fontFamily: 'monospace', color: NEON_GREEN, letterSpacing: 2, textShadow: `0 0 6px ${NEON_GREEN}` }}>
                LIVE
              </span>
            </div>
          </div>
        </div>

        {/* ── Bottom status bar ── */}
        <div style={{
          position: 'absolute', bottom: 0, left: 0, right: 0,
          background: `linear-gradient(90deg, transparent, ${NEON_CYAN}11 30%, ${NEON_CYAN}11 70%, transparent)`,
          borderTop: `1px solid ${NEON_CYAN}22`,
          padding: '8px 24px',
          display: 'flex', justifyContent: 'space-between', alignItems: 'center',
          fontFamily: 'monospace', fontSize: 9, color: '#335566',
        }}>
          <span>HIREAI SCREENING ENGINE © 2025</span>
          <span style={{ color: NEON_CYAN, letterSpacing: 2 }}>{matrixChars.slice(0, 20)}</span>
          <span>AI-POWERED RECRUITMENT PLATFORM</span>
        </div>
      </div>
    </>
  );
};

export default ScanningOverlay;
