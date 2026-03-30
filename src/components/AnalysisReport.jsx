import React, { useState } from 'react';
import { Bug, Zap, CheckCircle2, Lightbulb, Star, Wrench, Sparkles, Copy, Check } from 'lucide-react';

const SECTIONS = [
  { key: 'bugs', label: 'BUGS FOUND', Icon: Bug, cls: 'bugs' },
  { key: 'performance', label: 'PERFORMANCE', Icon: Zap, cls: 'perf' },
  { key: 'bestPractices', label: 'BEST PRACTICES', Icon: CheckCircle2, cls: 'best' },
  { key: 'suggestions', label: 'SUGGESTIONS', Icon: Lightbulb, cls: 'sugg' },
  { key: 'rating', label: 'CODE RATING', Icon: Star, cls: 'rating' },
  { key: 'fixedCode', label: 'FIXED CODE', Icon: Wrench, cls: 'fixed' },
];

const CopyButton = ({ text }) => {
  const [copied, setCopied] = useState(false);
  const handle = () => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };
  return (
    <button className="icon-btn copy-section-btn" onClick={handle} title="Copy">
      {copied
        ? <Check size={14} style={{ color: 'var(--accent-green)' }} />
        : <Copy size={14} />}
    </button>
  );
};

const StreamText = ({ text, isCode }) => {
  if (!text) return null;
  if (isCode) {
    return (
      <div style={{ position: 'relative' }}>
        <div className="copy-float">
          <CopyButton text={text} />
        </div>
        <pre className="code-block font-mono"><code>{text}</code></pre>
      </div>
    );
  }
  return (
    <p style={{ whiteSpace: 'pre-wrap', wordBreak: 'break-word' }}>{text}</p>
  );
};

const RatingBar = ({ ratingText }) => {
  const match = ratingText.match(/(\d+(?:\.\d+)?)\s*\/\s*10/);
  if (!match) return <p style={{ whiteSpace: 'pre-wrap' }}>{ratingText}</p>;
  const score = parseFloat(match[1]);
  const pct = (score / 10) * 100;
  const color = score >= 8 ? 'var(--accent-green)' : score >= 6 ? 'var(--accent-yellow)' : 'var(--accent-red)';
  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
        <span style={{ color, fontWeight: 700, fontSize: '1.5rem' }}>{score.toFixed(1)}</span>
        <span style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>/10</span>
      </div>
      <div className="rating-bar-track">
        <div className="rating-bar-fill" style={{ width: `${pct}%`, background: color }} />
      </div>
      <p style={{ marginTop: '0.5rem', color: 'var(--text-secondary)', fontSize: '0.85rem' }}>
        {ratingText.replace(match[0], '').replace(/^[\s—–-]+/, '')}
      </p>
    </div>
  );
};

const AnalysisReport = ({ report, isAnalyzing }) => {
  if (isAnalyzing && !Object.values(report || {}).some(v => v)) {
    return (
      <div className="glass-panel" style={{ height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div className="loader">
          <div className="loader-spinner"></div>
          <p>CodeMentor AI is warming up...</p>
        </div>
      </div>
    );
  }

  if (!report || !Object.values(report).some(v => v)) {
    return (
      <div className="glass-panel" style={{ height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div className="empty-state">
          <Sparkles size={48} style={{ color: 'var(--accent-purple)', opacity: 0.5 }} />
          <h3>Ready for Analysis</h3>
          <p>Paste your snippet and click <strong>Mentor Me →</strong></p>
          <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: '0.25rem' }}>
            Supports JS, JSX, TS, Python, CSS
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="glass-panel report-container" style={{ height: '100%', overflowY: 'auto' }}>
      <div className="editor-header">
        <div className="editor-title">
          <Sparkles size={20} style={{ color: 'var(--accent-purple)' }} />
          <span>Mentor AI Report</span>
        </div>
        {isAnalyzing && (
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--accent-cyan)', fontSize: '0.85rem' }}>
            <div className="stream-dot" />
            Streaming...
          </div>
        )}
      </div>

      {SECTIONS.map(({ key, label, Icon, cls }) => {
        const text = report[key];
        if (!text) return null;
        return (
          <div key={key} className={`report-section ${cls} animate-fade-in`}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
              <h3 style={{ marginBottom: 0 }}>
                <Icon size={18} /> {label}
              </h3>
              {key !== 'fixedCode' && key !== 'rating' && <CopyButton text={text} />}
            </div>
            {key === 'rating'
              ? <RatingBar ratingText={text} />
              : <StreamText text={text} isCode={key === 'fixedCode'} />
            }
          </div>
        );
      })}
    </div>
  );
};

export default AnalysisReport;
