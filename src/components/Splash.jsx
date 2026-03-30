import React, { useState, useEffect } from 'react';
import { Terminal } from 'lucide-react';

const Splash = ({ onComplete }) => {
  const [phase, setPhase] = useState('boot');

  useEffect(() => {
    // Stage 1: Boot text
    const t1 = setTimeout(() => setPhase('glow'), 1800);
    // Stage 2: Glow
    const t2 = setTimeout(() => setPhase('exit'), 2800);
    // Stage 3: Exit
    const t3 = setTimeout(() => onComplete(), 3600);

    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      clearTimeout(t3);
    };
  }, [onComplete]);

  return (
    <div className={`splash-overlay ${phase === 'exit' ? 'splash-exit' : ''}`}>
      <div className="splash-content">
        {phase === 'boot' && (
          <div className="hacker-boot">
            <Terminal className="boot-icon" size={24} />
            <span className="typewriter">Booting CodeMentor Core...</span>
            <span className="cursor-blink">_</span>
          </div>
        )}
        
        {(phase === 'glow' || phase === 'exit') && (
          <div className="logo-glow animate-logo-reveal">
            Code<span>Mentor</span> AI
          </div>
        )}
      </div>
    </div>
  );
};

export default Splash;
