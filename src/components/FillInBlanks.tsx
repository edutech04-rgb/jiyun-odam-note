'use client';

import { useState } from 'react';
import type { FillBlank } from '@/types';

export function FillInBlanks({ blanks }: { blanks: FillBlank[] }) {
  const [answers, setAnswers] = useState<string[]>(() => blanks.map(() => ''));
  const [graded, setGraded] = useState(false);

  if (!blanks.length) return null;

  const correctCount = answers.filter(
    (a, i) => a.trim() && a.trim() === blanks[i].answer.trim(),
  ).length;

  return (
    <div className="cute-card p-4">
      <h3 className="text-xl font-bold mb-3 text-amber-200">📝 빈칸 뚫기 ({blanks.length}문제)</h3>
      <ol className="space-y-3 list-decimal ml-5">
        {blanks.map((b, i) => {
          const userAns = answers[i] ?? '';
          const isCorrect = graded && userAns.trim() === b.answer.trim();
          const isWrong = graded && userAns.trim() && !isCorrect;
          return (
            <li key={i}>
              <p className="whitespace-pre-wrap">{b.sentence}</p>
              <div className="mt-2 flex flex-wrap items-center gap-2">
                <input
                  type="text"
                  value={userAns}
                  onChange={(e) => {
                    const next = [...answers];
                    next[i] = e.target.value;
                    setAnswers(next);
                  }}
                  className={`px-3 py-1 rounded-lg border-2 text-violet-100 placeholder:text-violet-300/60 ${
                    isCorrect
                      ? 'border-emerald-400 bg-emerald-900/40'
                      : isWrong
                      ? 'border-rose-400 bg-rose-900/40'
                      : 'border-violet-300 bg-indigo-950/50'
                  }`}
                  placeholder="답 입력"
                />
                {graded && (
                  <span className="text-sm">
                    {isCorrect ? '✅' : '❌'} 정답: <strong>{b.answer}</strong>
                  </span>
                )}
              </div>
            </li>
          );
        })}
      </ol>
      <div className="mt-4 flex flex-wrap gap-2 items-center">
        <button type="button" className="cute-btn" onClick={() => setGraded(true)}>
          채점하기
        </button>
        <button
          type="button"
          className="cute-chip text-sm"
          onClick={() => {
            setAnswers(blanks.map(() => ''));
            setGraded(false);
          }}
        >
          다시 풀기
        </button>
        {graded && (
          <span className="font-bold text-amber-200">
            점수: {correctCount} / {blanks.length}
          </span>
        )}
      </div>
    </div>
  );
}
