'use client';

import { useState } from 'react';
import type { SimilarProblem } from '@/types';

export function GeneratedProblems({ problems }: { problems: SimilarProblem[] }) {
  const [openIdx, setOpenIdx] = useState<Set<number>>(new Set());

  const toggle = (i: number) => {
    setOpenIdx((prev) => {
      const next = new Set(prev);
      if (next.has(i)) next.delete(i);
      else next.add(i);
      return next;
    });
  };

  if (!problems.length) return null;

  return (
    <ol className="space-y-4">
      {problems.map((p, i) => (
        <li key={i} className="cute-card p-4">
          <div className="flex items-start gap-2">
            <span className="cute-chip text-sm">문제 {i + 1}</span>
          </div>
          <p className="mt-3 whitespace-pre-wrap">{p.question}</p>
          {p.svg && (
            <div
              className="mt-3 flex justify-center bg-indigo-950/40 p-2 rounded-xl border border-violet-300/40"
              dangerouslySetInnerHTML={{ __html: p.svg }}
            />
          )}
          {p.choices && p.choices.length > 0 && (
            <ul className="mt-2 ml-4 list-decimal">
              {p.choices.map((c, j) => (
                <li key={j}>{c}</li>
              ))}
            </ul>
          )}
          <button
            type="button"
            className="cute-btn mt-3 text-sm"
            onClick={() => toggle(i)}
          >
            {openIdx.has(i) ? '정답 닫기' : '정답 보기'}
          </button>
          {openIdx.has(i) && (
            <div className="mt-3 p-3 rounded-xl bg-indigo-950/60 border border-violet-300/50 text-violet-100">
              <p><strong className="text-amber-200">정답:</strong> {p.answer}</p>
              <p className="mt-1"><strong className="text-amber-200">해설:</strong> {p.explanation}</p>
            </div>
          )}
        </li>
      ))}
    </ol>
  );
}
