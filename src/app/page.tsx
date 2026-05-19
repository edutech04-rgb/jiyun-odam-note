'use client';

import { useState } from 'react';
import { ChickMascot } from '@/components/ChickMascot';
import { SubjectSelector } from '@/components/SubjectSelector';
import { ImageUploader } from '@/components/ImageUploader';
import { ProblemCount } from '@/components/ProblemCount';
import { GeneratedProblems } from '@/components/GeneratedProblems';
import { FillInBlanks } from '@/components/FillInBlanks';
import type { AnalyzeResult, Subject } from '@/types';

export default function Home() {
  const [subject, setSubject] = useState<Subject | null>(null);
  const [imageDataUrl, setImageDataUrl] = useState<string | null>(null);
  const [count, setCount] = useState<number>(5);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<AnalyzeResult | null>(null);

  const canGenerate = !!subject && !!imageDataUrl && !loading;

  const handleGenerate = async () => {
    if (!canGenerate) return;
    setLoading(true);
    setError(null);
    setResult(null);
    try {
      const res = await fetch('/api/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ imageDataUrl, subject, count }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data?.error ?? '오류가 발생했습니다.');
      } else {
        setResult(data as AnalyzeResult);
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : '네트워크 오류');
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      {/* 둥실둥실 떠다니는 구름 배경 */}
      <div className="cloud-bg" aria-hidden="true" />

      {/* 좌우 가장자리 큰 병아리 (큰 화면에서만 보임) */}
      <aside className="fixed left-2 top-24 hidden lg:flex flex-col gap-6 pointer-events-none z-0">
        <div className="bob-float">
          <ChickMascot size={180} label="병아리 친구" />
        </div>
        <div className="bob-float" style={{ animationDelay: '0.6s' }}>
          <ChickMascot size={140} label="작은 병아리" />
        </div>
      </aside>
      <aside className="fixed right-2 top-24 hidden lg:flex flex-col gap-6 pointer-events-none z-0">
        <div className="bob-float-flip">
          <ChickMascot size={180} flip label="병아리 친구" />
        </div>
        <div className="bob-float-flip" style={{ animationDelay: '0.8s' }}>
          <ChickMascot size={140} flip label="작은 병아리" />
        </div>
      </aside>

      <main className="max-w-3xl mx-auto p-6 space-y-6 relative z-10">
        <header className="cute-card p-5 flex items-center justify-between gap-4">
          <div className="flex-shrink-0 bob-float">
            <ChickMascot size={88} label="병아리" />
          </div>
          <div className="text-center flex-1">
            <h1 className="text-2xl sm:text-3xl font-extrabold text-sky-800">
              🐤 세음이의 오답노트
            </h1>
            <p className="text-sm sm:text-base text-sky-700 mt-1">
              병아리가 도와줄게! 문제 사진을 올리면 비슷한 문제와 빈칸 뚫기를 만들어줘요 💛
            </p>
          </div>
          <div className="flex-shrink-0 bob-float-flip">
            <ChickMascot size={88} flip label="병아리" />
          </div>
        </header>

        <section className="cute-card p-5 space-y-3">
          <h2 className="text-xl font-bold text-sky-800">1. 과목 선택</h2>
          <SubjectSelector value={subject} onChange={setSubject} />
        </section>

        <section className="cute-card p-5 space-y-3">
          <h2 className="text-xl font-bold text-sky-800">2. 문제 사진 업로드</h2>
          <ImageUploader onImageSelected={setImageDataUrl} />
        </section>

        <section className="cute-card p-5 space-y-3">
          <h2 className="text-xl font-bold text-sky-800">3. 문제 개수 선택</h2>
          <ProblemCount value={count} onChange={setCount} />
        </section>

        <section className="flex flex-col items-center gap-3">
          <button
            type="button"
            className="cute-btn text-lg px-8 py-3"
            disabled={!canGenerate}
            onClick={handleGenerate}
          >
            {loading ? '🐤 병아리가 문제 만드는 중...' : '✨ 문제 생성하기'}
          </button>
          {!subject && <p className="text-sm text-sky-700">과목을 먼저 선택해주세요.</p>}
          {subject && !imageDataUrl && (
            <p className="text-sm text-sky-700">문제 사진을 업로드해주세요.</p>
          )}
        </section>

        {error && (
          <div className="cute-card p-4 border-red-400 bg-red-50">
            <p className="text-red-700 font-bold">오류: {error}</p>
          </div>
        )}

        {result && (
          <>
            <section className="cute-card p-5 space-y-2">
              <h2 className="text-xl font-bold text-sky-800">📖 주제 & 핵심 개념</h2>
              <p><strong>주제:</strong> {result.topic}</p>
              <p className="whitespace-pre-wrap"><strong>단원 요약:</strong> {result.unitSummary}</p>
              {result.keyConcepts?.length > 0 && (
                <div className="flex flex-wrap gap-2 mt-1">
                  {result.keyConcepts.map((k, i) => (
                    <span key={i} className="cute-chip text-sm">#{k}</span>
                  ))}
                </div>
              )}
            </section>

            <section className="space-y-3">
              <h2 className="text-xl font-bold text-sky-800">
                ✏️ 유사 문제 ({result.similarProblems?.length ?? 0}개)
              </h2>
              <GeneratedProblems problems={result.similarProblems ?? []} />
            </section>

            <section>
              <FillInBlanks blanks={result.fillBlanks ?? []} />
            </section>
          </>
        )}

        <footer className="text-center text-sm text-sky-700 py-6">
          💛 made for 세음 · with 🐤
        </footer>
      </main>
    </>
  );
}
