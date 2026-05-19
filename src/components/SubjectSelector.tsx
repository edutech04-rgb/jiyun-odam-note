'use client';

import type { Subject } from '@/types';

const SUBJECTS: { key: Subject; emoji: string }[] = [
  { key: '국어', emoji: '📚' },
  { key: '영어', emoji: '🔤' },
  { key: '수학', emoji: '➗' },
  { key: '과학', emoji: '🔬' },
  { key: '역사', emoji: '🏯' },
];

export function SubjectSelector({
  value,
  onChange,
}: {
  value: Subject | null;
  onChange: (s: Subject) => void;
}) {
  return (
    <div className="flex flex-wrap gap-2">
      {SUBJECTS.map((s) => (
        <button
          key={s.key}
          type="button"
          className={`cute-chip ${value === s.key ? 'active' : ''}`}
          onClick={() => onChange(s.key)}
        >
          <span className="mr-1">{s.emoji}</span>
          {s.key}
        </button>
      ))}
    </div>
  );
}
