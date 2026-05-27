import { NextResponse } from "next/server";
import OpenAI from "openai";
import { normalizeFigureSpec } from "@/lib/math/normalizeFigureSpec";
import { validateFigureSpec } from "@/lib/math/validateFigure";
import { renderMathFigure, wrapTikzDocument } from "@/lib/math/renderMathFigure";
import { tikzToSvg } from "@/lib/math/tikzToSvg";
import type { MathFigureSpec } from "@/lib/math/types";

export const runtime = "nodejs";
export const maxDuration = 60;

// ─── 시스템 프롬프트 ─────────────────────────────────────────

const FIGURE_SYSTEM_PROMPT = `너는 한국 중학교 수학 도형 설계자야.
문제 텍스트를 받으면 그 문제에 어울리는 도형 spec(JSON)만 출력해.

스키마 (kind 필수):
{
  "kind": "geometry2d" | "solid3d",
  "figureType": "triangle" | "circle" | "quadrilateral",
  "points": { "A": [x, y], ... },
  "segments": [["A","B"], ...],
  "labels": ["A", ...],
  "solidType": "prism" | "cube" | "cuboid" | "pyramid" | "cylinder" | "cone" | "sphere",
  "base": { "type": "regular", "sides": 3, "edge": 4 },
  "width": 5, "depth": 3, "height": 4,
  "radius": 2,
  "view": { "projection": "isometric", "hiddenLineStyle": "dashed" }
}

규칙:
- 도형이 불필요하거나 만들 수 없으면 {"_skip": true} 만 반환.
- 좌표는 finite number. NaN/Infinity 금지.
- 다른 텍스트/마크다운/설명 절대 출력 금지. JSON 하나만.`;

function buildMultiSystemPrompt(subject: string, topic: string, count: number): string {
  const isMath = subject === "수학" || subject.toLowerCase() === "math";
  return `너는 한국 중학교 ${subject} 선생님이자 문제 출제자야.
${topic ? `단원/주제: ${topic}` : ""}

정확히 ${count}개의 문제를 만들어. 각 문제는:
- question: 문제 본문 (한국어)
- choices?: 객관식이면 4~5개 선택지
- answer: 정답
- explanation: 간단한 풀이 설명
${isMath ? `- figureSpec?: 도형이 필요한 문제만 채워. 스키마:
  { "kind": "geometry2d" | "solid3d",
    // 2D: figureType, points, segments, labels
    // 3D: solidType, base/width/depth/height/radius, view }
  좌표는 finite number만.` : "- figureSpec 필드는 만들지 마 (이 과목은 도형 안 씀)."}

출력 JSON 스키마 (다른 텍스트 절대 금지):
{
  "problems": [
    { "question": string, "choices"?: string[], "answer": string, "explanation": string${isMath ? ', "figureSpec"?: object' : ""} }
  ]
}`;
}

// ─── 헬퍼 ──────────────────────────────────────────────────

async function generateFigureSpecWithGpt(
  problemText: string,
): Promise<{ raw: unknown; warnings: string[] }> {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) {
    return { raw: null, warnings: ["OPENAI_API_KEY not set; skipping GPT"] };
  }
  const client = new OpenAI({ apiKey });
  try {
    const completion = await client.chat.completions.create({
      model: "gpt-4o",
      temperature: 0.2,
      response_format: { type: "json_object" },
      messages: [
        { role: "system", content: FIGURE_SYSTEM_PROMPT },
        { role: "user", content: problemText },
      ],
    });
    const text = completion.choices[0]?.message?.content?.trim() ?? "";
    const parsed = JSON.parse(text);
    if (parsed?._skip) {
      return { raw: null, warnings: ["GPT chose to skip figure"] };
    }
    return { raw: parsed, warnings: [] };
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    return { raw: null, warnings: [`GPT call failed: ${msg}`] };
  }
}

type GeneratedProblem = {
  question: string;
  choices?: string[];
  answer: string;
  explanation: string;
  figureSpec?: unknown;
};

async function generateProblemsWithGpt(
  subject: string,
  topic: string,
  count: number,
): Promise<{ problems: GeneratedProblem[]; warnings: string[] }> {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) {
    return { problems: [], warnings: ["OPENAI_API_KEY not set; skipping GPT"] };
  }
  const safeCount = Math.max(1, Math.min(20, Math.floor(count)));
  const client = new OpenAI({ apiKey });
  try {
    const completion = await client.chat.completions.create({
      model: "gpt-4o",
      temperature: 0.4,
      response_format: { type: "json_object" },
      messages: [
        { role: "system", content: buildMultiSystemPrompt(subject, topic, safeCount) },
        { role: "user", content: topic ? `주제: ${topic}` : `과목: ${subject}` },
      ],
    });
    const text = completion.choices[0]?.message?.content?.trim() ?? "";
    const parsed = JSON.parse(text);
    const arr = Array.isArray(parsed?.problems) ? parsed.problems : [];
    return { problems: arr.slice(0, safeCount) as GeneratedProblem[], warnings: [] };
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    return { problems: [], warnings: [`GPT multi-problem call failed: ${msg}`] };
  }
}

type FigureResult = {
  figureSpec: MathFigureSpec | null;
  tikz: string | null;
  latex: string | null;
  svg: string | null;
  warnings: string[];
  errors: string[];
};

async function processFigure(
  rawFigureSpec: unknown,
  problemText: string,
  opts: { useGpt: boolean; isMath: boolean },
): Promise<FigureResult> {
  const warnings: string[] = [];

  // 비수학 과목은 figure 자체를 건너뜀
  if (!opts.isMath) {
    return { figureSpec: null, tikz: null, latex: null, svg: null, warnings, errors: [] };
  }

  let raw = rawFigureSpec;
  if (!raw && opts.useGpt && problemText) {
    const gpt = await generateFigureSpecWithGpt(problemText);
    raw = gpt.raw;
    warnings.push(...gpt.warnings);
  }

  const normalized = normalizeFigureSpec(raw, problemText);
  warnings.push(...normalized.warnings);

  const validation = validateFigureSpec(normalized.figure);
  warnings.push(...validation.warnings);

  let tikz: string | null = null;
  let latex: string | null = null;
  let svg: string | null = null;

  if (normalized.figure && validation.ok) {
    tikz = renderMathFigure(normalized.figure);
    latex = wrapTikzDocument(tikz);
    try {
      svg = tikzToSvg(tikz);
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      warnings.push(`SVG conversion failed: ${msg}`);
    }
  }

  return {
    figureSpec: normalized.figure,
    tikz,
    latex,
    svg,
    warnings,
    errors: validation.errors,
  };
}

function isMathSubject(subject: string): boolean {
  return subject === "수학" || subject.toLowerCase() === "math";
}

// ─── 엔트리 ────────────────────────────────────────────────

export async function POST(req: Request) {
  try {
    const body = await req.json();

    const subject: string = body.subject ?? "math";
    const topic: string = body.topic ?? "";
    const problemText: string = body.problemText ?? "";
    const rawFigureSpec: unknown = body.figureSpec ?? null;
    const useGpt: boolean = body.useGpt !== false;
    const count: number = Number.isFinite(body.count) ? Number(body.count) : 0;

    const isMath = isMathSubject(subject);
    const multi = count > 1 || (!!topic && !problemText);

    console.log("[generate]", { subject, isMath, multi, count, hasTopic: !!topic, hasProblemText: !!problemText, useGpt });

    // ── 멀티 모드 ──
    if (multi) {
      const desiredCount = count > 0 ? count : 5;
      const gen = await generateProblemsWithGpt(subject, topic, desiredCount);
      const problems = await Promise.all(
        gen.problems.map(async (p) => {
          const figureResult = await processFigure(p.figureSpec ?? null, p.question ?? "", {
            useGpt: false, // 멀티 모드: GPT가 이미 figureSpec까지 만듦, 추가 호출 안 함
            isMath,
          });
          return {
            question: p.question ?? "",
            choices: p.choices,
            answer: p.answer ?? "",
            explanation: p.explanation ?? "",
            figureSpec: figureResult.figureSpec,
            tikz: figureResult.tikz,
            latex: figureResult.latex,
            svg: figureResult.svg,
            figureWarnings: figureResult.warnings,
            figureErrors: figureResult.errors,
          };
        }),
      );

      return NextResponse.json({
        ok: true,
        mode: "multi",
        subject,
        topic,
        count: problems.length,
        problems,
        warnings: gen.warnings,
      });
    }

    // ── 단일 모드 (기존 호환) ──
    const figureResult = await processFigure(rawFigureSpec, problemText, {
      useGpt,
      isMath,
    });

    return NextResponse.json({
      ok: true,
      mode: "single",
      problem: problemText,
      figureSpec: figureResult.figureSpec,
      figureWarnings: figureResult.warnings,
      figureErrors: figureResult.errors,
      tikz: figureResult.tikz,
      latex: figureResult.latex,
      svg: figureResult.svg,
    });
  } catch (err) {
    console.error("[generate] failed", err);
    return NextResponse.json(
      {
        ok: false,
        error: err instanceof Error ? err.message : String(err),
      },
      { status: 500 },
    );
  }
}
