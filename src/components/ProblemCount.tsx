'use client';

const COUNTS = [3, 5, 7, 10, 15] as const;

export function ProblemCount({
  value,
  onChange,
}: {
  value: number;
  onChange: (n: number) => void;
}) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <span className="font-bold text-amber-200">문제 개수:</span>
      {COUNTS.map((n) => (
        <button
          key={n}
          type="button"
          className={`cute-chip ${value === n ? 'active' : ''}`}
          onClick={() => onChange(n)}
        >
          {n}개
        </button>
      ))}
    </div>
  );
}
