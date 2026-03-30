// ============================================================
//  CodeMentor AI Service
//  ─────────────────────────────────────────────────────────
//  To connect to a REAL LLM, replace the `analyzeCode`
//  function body with a real API call, for example:
//
//  const response = await fetch('https://api.openai.com/v1/chat/completions', {
//    method: 'POST',
//    headers: {
//      'Authorization': `Bearer YOUR_OPENAI_API_KEY`,
//      'Content-Type': 'application/json',
//    },
//    body: JSON.stringify({
//      model: 'gpt-4o',
//      stream: true,
//      messages: [
//        { role: 'system', content: SYSTEM_PROMPT },
//        { role: 'user', content: code }
//      ],
//    }),
//  });
//
//  For Gemini:
//  import { GoogleGenerativeAI } from "@google/generative-ai";
//  const genAI = new GoogleGenerativeAI("YOUR_GEMINI_API_KEY");
//  ============================================================

const MOCK_DELAY_MS = 40; // ms per character stream tick

/**
 * Generates a smart mock code review based on patterns found in code.
 * @param {string} code - The raw code string submitted by the user.
 * @returns {Object} The structured analysis report.
 */
function generateMockReport(code) {
  const hasConsoleLog = code.includes('console.log');
  const hasLet = /\blet\b/.test(code);
  const hasVar = /\bvar\b/.test(code);
  const hasCallback = /callback|\.then\(/.test(code);
  const hasAsyncAwait = /async|await/.test(code);
  const hasAny = /: any/.test(code);
  const lineCount = code.split('\n').length;
  const hasNoComments = !code.includes('//') && !code.includes('/*');
  const hasNestedLoops = /for.*\n.*for|while.*\n.*while/.test(code);

  const bugs = [
    hasConsoleLog && '• `console.log` statements left in production code — these leak internal data and slow down the console.',
    hasVar && '• Use of `var` detected — `var` is function-scoped and can cause unpredictable hoisting bugs. Replace with `let` or `const`.',
    !hasAsyncAwait && hasCallback && '• Callback-based async code detected — prone to "Callback Hell". Refactor with `async/await` for clarity.',
  ].filter(Boolean).join('\n') || '✅ No critical bugs detected in this snippet.';

  const performance = [
    hasNestedLoops && '• Nested loops detected — O(n²) complexity. Consider flattening with a Hash Map for O(n) lookups.',
    `• Snippet is ${lineCount} lines. ${lineCount > 80 ? 'Consider splitting into smaller, single-responsibility modules.' : 'Module size is reasonable.'}`,
    hasCallback && !hasAsyncAwait && '• Callbacks block the event loop when chained. Use `Promise.all()` for parallel async operations.',
  ].filter(Boolean).join('\n') || '⚡ No major performance concerns spotted.';

  const bestPractices = [
    hasVar && '❌ WRONG: `var` is legacy JS. Always use `const` (preferred) or `let`.',
    hasLet && '⚠️  WARN: Replace `let` with `const` for variables that are never reassigned.',
    hasAny && '❌ WRONG: `any` type defeats TypeScript\'s purpose. Define a proper interface instead.',
    hasNoComments && '⚠️  WARN: No comments found. Add JSDoc above all public functions.',
    '✅ RIGHT: Prefer small, single-responsibility functions you can unit test in isolation.',
    '✅ RIGHT: Name variables descriptively (`userAuthToken`, not just `t`).',
  ].filter(Boolean).join('\n');

  const suggestions = [
    '💡 Add a `try/catch` block around all async operations to handle network failures gracefully.',
    '💡 Consider extracting magic numbers/strings into named constants at the top of the file.',
    hasConsoleLog && '💡 Replace `console.log` with a structured logger (e.g. `pino`, `winston`) in production.',
    '💡 Write unit tests for each function using Jest or Vitest — aim for 80%+ coverage.',
    '💡 Consider extracting repeated logic into a reusable utility function.',
  ].filter(Boolean).join('\n');

  const score = 10
    - (hasVar ? 2 : 0)
    - (hasConsoleLog ? 1 : 0)
    - (hasAny ? 1 : 0)
    - (hasNestedLoops ? 1.5 : 0)
    - (hasNoComments ? 0.5 : 0);

  const rating = `${Math.max(score, 3).toFixed(1)} / 10 — ${
    score >= 8 ? 'Excellent code quality. Minor polish needed.' :
    score >= 6 ? 'Good foundation. Several improvements recommended.' :
    'Needs refactoring. Address the bugs and best practices above.'
  }`;

  const fixedCode = code
    .replace(/\bvar\b/g, 'const')
    .replace(/\blet\b(?=\s+\w+\s*=(?!=))/g, 'const')
    .replace(/console\.log/g, '// [REMOVED] console.log')
    .replace(/: any/g, ': unknown');

  return { bugs, performance, bestPractices, suggestions, rating, fixedCode };
}

/**
 * Analyzes code and streams results character-by-character via a callback.
 * @param {string} code - Source code to analyze.
 * @param {function} onStream - Called with (sectionKey, char) as text streams in.
 * @param {function} onComplete - Called when all sections are fully streamed.
 */
export async function analyzeCode(code, onStream, onComplete) {
  const report = generateMockReport(code);

  const sections = [
    { key: 'bugs', text: report.bugs },
    { key: 'performance', text: report.performance },
    { key: 'bestPractices', text: report.bestPractices },
    { key: 'suggestions', text: report.suggestions },
    { key: 'rating', text: report.rating },
    { key: 'fixedCode', text: report.fixedCode },
  ];

  for (const section of sections) {
    for (const char of section.text) {
      await new Promise(resolve => setTimeout(resolve, MOCK_DELAY_MS));
      onStream(section.key, char);
    }
    // Pause between sections
    await new Promise(resolve => setTimeout(resolve, 120));
  }

  onComplete();
}
