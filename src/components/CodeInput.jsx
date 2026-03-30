import React, { useState, useRef, useEffect } from 'react';
import { Code2, Wand2, Copy, Check, Trash2 } from 'lucide-react';

const LANGUAGES = ['JavaScript', 'TypeScript', 'Python', 'CSS', 'Other'];

const ESC = (s) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

// Regex-based tokenizer: returns safe HTML string with colored spans
function tokenize(code, lang) {
  if (!code) return '';

  // Token rules: [ className, regex ]
  const jsRules = [
    ['comment',    /(\/\/[^\n]*|\/\*[\s\S]*?\*\/)/g],
    ['string',     /(`[^`]*`|"(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*')/g],
    ['keyword',    /\b(const|let|var|function|return|if|else|for|while|switch|case|break|continue|new|class|extends|import|export|default|from|async|await|try|catch|finally|typeof|instanceof|void|delete|in|of|this|super|static|get|set|null|undefined|true|false|throw|yield|do)\b/g],
    ['number',     /\b(\d+\.?\d*)\b/g],
    ['class-name', /\b([A-Z][a-zA-Z0-9_]*)\b/g],
    ['function',   /\b([a-z_$][a-zA-Z0-9_$]*)\s*(?=\s*[({])/g],
  ];

  const pyRules = [
    ['comment',    /(#[^\n]*)/g],
    ['string',     /("""[\s\S]*?"""|\'\'\'[\s\S]*?\'\'\'|"(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*')/g],
    ['keyword',    /\b(def|class|import|from|return|if|elif|else|for|while|in|not|and|or|is|None|True|False|pass|break|continue|with|as|try|except|finally|lambda|yield|async|await)\b/g],
    ['number',     /\b(\d+\.?\d*)\b/g],
    ['class-name', /\b([A-Z][a-zA-Z0-9_]*)\b/g],
    ['function',   /\b([a-z_][a-zA-Z0-9_]*)\s*(?=\s*\()/g],
  ];

  const rules = lang === 'Python' ? pyRules : jsRules;

  // Split code into labelled segments
  const segments = [{ text: code, cls: null }];

  for (const [cls, re] of rules) {
    const next = [];
    for (const seg of segments) {
      if (seg.cls !== null) { next.push(seg); continue; }
      let last = 0;
      re.lastIndex = 0;
      let m;
      while ((m = re.exec(seg.text)) !== null) {
        if (m.index > last) next.push({ text: seg.text.slice(last, m.index), cls: null });
        next.push({ text: m[0], cls });
        last = m.index + m[0].length;
      }
      if (last < seg.text.length) next.push({ text: seg.text.slice(last), cls: null });
    }
    segments.length = 0;
    segments.push(...next);
  }

  return segments
    .map(s => s.cls
      ? `<span class="token ${s.cls}">${ESC(s.text)}</span>`
      : ESC(s.text))
    .join('');
}

const CodeInput = ({ code, setCode, onAnalyze, isAnalyzing }) => {
  const [copied, setCopied] = useState(false);
  const [language, setLanguage] = useState('JavaScript');
  const textareaRef = useRef(null);
  const highlightRef = useRef(null);

  // Restore from localStorage on mount
  useEffect(() => {
    try {
      const saved = localStorage.getItem('codementor_last_code');
      if (saved) setCode(saved);
    } catch (e) { /* ignore */ }
  }, []);

  // Save to localStorage
  useEffect(() => {
    try {
      if (code) localStorage.setItem('codementor_last_code', code);
    } catch (e) { /* ignore */ }
  }, [code]);

  // Sync scroll between textarea and highlight layer
  const syncScroll = () => {
    if (highlightRef.current && textareaRef.current) {
      highlightRef.current.scrollTop = textareaRef.current.scrollTop;
      highlightRef.current.scrollLeft = textareaRef.current.scrollLeft;
    }
  };

  const handleTab = (e) => {
    if (e.key === 'Tab') {
      e.preventDefault();
      const start = e.target.selectionStart;
      const end = e.target.selectionEnd;
      const newCode = code.substring(0, start) + '  ' + code.substring(end);
      setCode(newCode);
      setTimeout(() => {
        if (textareaRef.current) {
          textareaRef.current.selectionStart = start + 2;
          textareaRef.current.selectionEnd = start + 2;
        }
      }, 0);
    }
  };

  const handleCopy = () => {
    if (!code) return;
    navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const lineCount = code ? code.split('\n').length : 1;

  return (
    <div className="glass-panel editor-container">
      <div className="editor-header">
        <div className="editor-title">
          <Code2 size={20} style={{ color: 'var(--accent-cyan)' }} />
          <span>Source Code</span>
        </div>
        <div className="editor-toolbar">
          <select
            className="lang-select"
            value={language}
            onChange={(e) => setLanguage(e.target.value)}
          >
            {LANGUAGES.map(l => (
              <option key={l} value={l}>{l}</option>
            ))}
          </select>
          <button className="icon-btn" onClick={handleCopy} title="Copy code">
            {copied
              ? <Check size={16} style={{ color: 'var(--accent-green)' }} />
              : <Copy size={16} />}
          </button>
          <button className="icon-btn" onClick={() => setCode('')} title="Clear">
            <Trash2 size={16} />
          </button>
        </div>
      </div>

      {/* Custom syntax-highlighting editor */}
      <div className="editor-wrapper">
        {/* Highlighted backdrop */}
        <pre
          ref={highlightRef}
          className="highlight-layer font-mono"
          aria-hidden="true"
          dangerouslySetInnerHTML={{
            __html: tokenize(code || '', language) + '\n'
          }}
        />
        {/* Invisible-text textarea sits on top */}
        <textarea
          ref={textareaRef}
          className="code-textarea-overlay font-mono"
          value={code}
          onChange={(e) => setCode(e.target.value)}
          onScroll={syncScroll}
          onKeyDown={handleTab}
          placeholder="// Paste your code here for CodeMentor AI to review..."
          spellCheck={false}
          autoComplete="off"
          autoCorrect="off"
          autoCapitalize="off"
        />
      </div>

      <div className="line-count">
        {lineCount} {lineCount === 1 ? 'line' : 'lines'} · {code.length} chars
      </div>

      <button
        className="btn-primary"
        onClick={onAnalyze}
        disabled={isAnalyzing || !code.trim()}
      >
        <Wand2 size={18} />
        {isAnalyzing ? 'Analyzing...' : 'Mentor Me →'}
      </button>
    </div>
  );
};

export default CodeInput;
