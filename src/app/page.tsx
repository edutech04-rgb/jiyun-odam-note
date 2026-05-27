'use client';

import { useState } from 'react';
import { BunnyMascot } from '@/components/BunnyMascot';
import { SubjectSelector } from '@/components/SubjectSelector';
import { ImageUploader } from '@/components/ImageUploader';
import { ProblemCount } from '@/components/ProblemCount';
import { GeneratedProblems } from '@/components/GeneratedProblems';
import { FillInBlanks } from '@/components/FillInBlanks';
import type { AnalyzeResult, SimilarProblem, Subject } from '@/types';

export default function Home() {
  const [subject, setSubject] = useState<Subject | null>(null);
  const [imageDataUrl, setImageDataUrl] = useState<string | null>(null);
  const [count, setCount] = useState<number>(5);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<AnalyzeResult | null>(null);

  // 주제로 만들기 모드
  const [topic, setTopic] = useState('');
  const [genLoading, setGenLoading] = useState(false);
  const [genError, setGenError] = useState<string | null>(null);
  const [generated, setGenerated] = useState<SimilarProblem[] | null>(null);

  const canAnalyze = !!subject && !!imageDataUrl && !loading;
  const canGenerateByTopic = !!subject && !!topic.trim() && !genLoading;

  const handleAnalyze = async () => {
    if (!canAnalyze) return;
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

  const handleGenerateByTopic = async () => {
    if (!canGenerateByTopic) return;
    setGenLoading(true);
    setGenError(null);
    setGenerated(null);
    try {
      const res = await fetch('/api/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ subject, topic: topic.trim(), count, useGpt: true }),
      });
      const data = await res.json();
      if (!res.ok) {
        setGenError(data?.error ?? '오류가 발생했습니다.');
      } else {
        setGenerated(Array.isArray(data.problems) ? data.problems : []);
      }
    } catch (e) {
      setGenError(e instanceof Error ? e.message : '네트워크 오류');
    } finally {
      setGenLoading(false);
    }
  };

  return (
    <>
      {/* 밤하늘 — 별(두 레이어 깜빡임) + 달 */}
      <div className="stars-bg" aria-hidden="true" />
      <div className="stars-bg-2" aria-hidden="true" />
      <div className="moon-bg" aria-hidden="true" />

      {/* 좌우 가장자리 큰 토끼 (큰 화면에서만) */}
      <aside className="fixed left-2 top-24 hidden lg:flex flex-col gap-6 pointer-events-none z-0">
        <div className="bob-float">
          <BunnyMascot size={180} label="토끼 친구" />
        </div>
        <div className="bob-float" style={{ animationDelay: '0.6s' }}>
          <BunnyMascot size={140} label="작은 토끼" />
        </div>
      </aside>
      <aside className="fixed right-2 top-24 hidden lg:flex flex-col gap-6 pointer-events-none z-0">
        <div className="bob-float-flip">
          <BunnyMascot size={180} flip label="토끼 친구" />
        </div>
        <div className="bob-float-flip" style={{ animationDelay: '0.8s' }}>
          <BunnyMascot size={140} flip label="작은 토끼" />
        </div>
      </aside>

      <main className="max-w-3xl mx-auto p-6 space-y-6 relative z-10">
        <section className="cute-card p-5 flex flex-col sm:flex-row items-center gap-5">
          {/* 윤정한 사진 액자 */}
          <div className="jeonghan-frame bob-float">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/jeonghan.png" alt="세븐틴 윤정한" className="jeonghan-img" />
          </div>
          <div className="text-center sm:text-left flex-1 space-y-1">
            <p className="text-xs sm:text-sm font-bold text-pink-300 tracking-widest">
              ✨ SEVENTEEN · 윤정한 ✨
            </p>
            <h2 className="text-lg sm:text-xl font-extrabold text-amber-200">
              정한이가 지윤이를 응원해요!
            </h2>
            <p className="text-sm text-violet-200">
              오늘도 차근차근, 천천히 풀어봐요 🌿
            </p>
          </div>
        </section>

        <header className="cute-card p-5 flex items-center justify-between gap-4">
          <div className="flex-shrink-0 bob-float">
            <BunnyMascot size={88} label="토끼" />
          </div>
          <div className="text-center flex-1">
            <h1 className="text-2xl sm:text-3xl font-extrabold text-amber-200">
              🐰 지윤이의 오답노트
            </h1>
            <p className="text-sm sm:text-base text-violet-200 mt-1">
              밤하늘 토끼가 도와줄게! 사진을 올리거나 주제를 적으면 비슷한 문제를 만들어줘요 ✨🌙
            </p>
          </div>
          <div className="flex-shrink-0 bob-float-flip">
            <BunnyMascot size={88} flip label="토끼" />
          </div>
        </header>

        <section className="cute-card p-5 space-y-3">
          <h2 className="text-xl font-bold text-amber-200">1. 과목 선택</h2>
          <SubjectSelector value={subject} onChange={setSubject} />
        </section>

        <section className="cute-card p-5 space-y-3">
          <h2 className="text-xl font-bold text-amber-200">2. 문제 사진 업로드 <span className="text-sm font-normal text-violet-300">(또는 아래 주제로 만들기)</span></h2>
          <ImageUploader onImageSelected={setImageDataUrl} />
        </section>

        <section className="cute-card p-5 space-y-3">
          <h2 className="text-xl font-bold text-amber-200">3. 문제 개수 선택</h2>
          <ProblemCount value={count} onChange={setCount} />
        </section>

        <section className="flex flex-col items-center gap-3">
          <button
            type="button"
            className="cute-btn text-lg px-8 py-3"
            disabled={!canAnalyze}
            onClick={handleAnalyze}
          >
            {loading ? '🐰 토끼가 사진을 보고 있어요...' : '🖼️ 사진으로 문제 생성하기'}
          </button>
          {!subject && <p className="text-sm text-violet-200">과목을 먼저 선택해주세요.</p>}
          {subject && !imageDataUrl && (
            <p className="text-sm text-violet-200">사진이 없으면 아래 ⬇️ "주제로 만들기"를 사용해도 돼요.</p>
          )}
        </section>

        {/* ── 주제로 만들기 ───────────────────────────── */}
        <section className="cute-card p-5 space-y-3">
          <h2 className="text-xl font-bold text-amber-200">4. 주제로 만들기 <span className="text-sm font-normal text-violet-300">(사진 없이도 OK)</span></h2>
          <p className="text-sm text-violet-200">단원이나 주제를 적어주면 도형까지 자동으로 만들어줘요. (수학은 SVG 도형도 같이!)</p>
          <input
            type="text"
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
            placeholder='예) "정육면체의 부피와 겉넓이", "속담의 의미"'
            className="w-full px-4 py-2 rounded-xl"
          />
          <div className="flex items-center gap-3">
            <button
              type="button"
              className="cute-btn"
              disabled={!canGenerateByTopic}
              onClick={handleGenerateByTopic}
            >
              {genLoading ? '🐰 별을 모으는 중...' : '🌙 주제로 문제 만들기'}
            </button>
            {!subject && <p className="text-sm text-violet-200">과목 먼저 골라줘.</p>}
          </div>
        </section>

        {error && (
          <div className="cute-card p-4 border-rose-400">
            <p className="text-rose-300 font-bold">사진 분석 오류: {error}</p>
          </div>
        )}
        {genError && (
          <div className="cute-card p-4 border-rose-400">
            <p className="text-rose-300 font-bold">주제 생성 오류: {genError}</p>
          </div>
        )}

        {result && (
          <>
            <section className="cute-card p-5 space-y-2">
              <h2 className="text-xl font-bold text-amber-200">📖 주제 & 핵심 개념</h2>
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
              <h2 className="text-xl font-bold text-amber-200">
                ✏️ 사진에서 나온 유사 문제 ({result.similarProblems?.length ?? 0}개)
              </h2>
              <GeneratedProblems problems={result.similarProblems ?? []} />
            </section>

            <section>
              <FillInBlanks blanks={result.fillBlanks ?? []} />
            </section>
          </>
        )}

        {generated && generated.length > 0 && (
          <section className="space-y-3">
            <h2 className="text-xl font-bold text-amber-200">
              🌙 주제로 만든 문제 ({generated.length}개)
              {topic && <span className="text-sm font-normal text-violet-300"> · {topic}</span>}
            </h2>
            <GeneratedProblems problems={generated} />
          </section>
        )}

        <footer className="text-center text-sm text-violet-200 py-6">
          🌿 made for 지윤 · with 🐰🌙✨
        </footer>
      </main>
    </>
  );
}
