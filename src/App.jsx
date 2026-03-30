import { useState, useCallback } from 'react';
import CodeInput from './components/CodeInput';
import AnalysisReport from './components/AnalysisReport';
import Splash from './components/Splash';
import { analyzeCode } from './lib/aiService';

const EMPTY_REPORT = {
  bugs: '', performance: '', bestPractices: '',
  suggestions: '', rating: '', fixedCode: '',
};

function App() {
  const [isLoaded, setIsLoaded] = useState(false);
  const [code, setCode] = useState('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [report, setReport] = useState(null);

  const handleAnalyze = useCallback(async () => {
    if (!code.trim() || isAnalyzing) return;

    setIsAnalyzing(true);
    setReport({ ...EMPTY_REPORT });

    await analyzeCode(
      code,
      // onStream: append each character to the right section
      (key, char) => {
        setReport(prev => ({ ...prev, [key]: (prev[key] || '') + char }));
      },
      // onComplete
      () => setIsAnalyzing(false)
    );
  }, [code, isAnalyzing]);

  return (
    <>
      {!isLoaded && <Splash onComplete={() => setIsLoaded(true)} />}

      {/* Perspective Animated Grid */}
      <div className="grid-background"></div>

      <div className="app-container" style={{ display: isLoaded ? 'flex' : 'none' }}>
        <header className="header animate-stagger-1">
          <div style={{ textAlign: 'center' }}>
            <h1 className="header-title">
              Code<span>Mentor</span> AI
            </h1>
            <p className="header-sub">
              Intelligent code review powered by AI · Paste your code and get instant feedback
            </p>
          </div>
        </header>

        <main className="workspace">
          <div className="animate-stagger-2" style={{ width: '100%' }}>
            <CodeInput
              code={code}
              setCode={setCode}
              onAnalyze={handleAnalyze}
              isAnalyzing={isAnalyzing}
            />
          </div>
          <div className="animate-stagger-3" style={{ width: '100%', height: '100%' }}>
            <AnalysisReport
              report={report}
              isAnalyzing={isAnalyzing}
            />
          </div>
        </main>

        <footer className="app-footer">
          <span>Built with React + Vite · </span>
          <span style={{ color: 'var(--accent-cyan)' }}>CodeMentor AI</span>
          <span> · Connect to OpenAI / Gemini API for live analysis</span>
        </footer>
      </div>
    </>
  );
}

export default App;
