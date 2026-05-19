import { NextRequest, NextResponse } from 'next/server';
import OpenAI from 'openai';
import { logger } from '@/utils/logger';
import type { AnalyzeResult, Subject } from '@/types';

export const runtime = 'nodejs';
export const maxDuration = 60;

const SUBJECTS: Subject[] = ['국어', '영어', '수학', '과학', '역사'];

function buildSystemPrompt(subject: Subject, count: number): string {
  return `너는 한국 중학교 ${subject} 선생님이자 문제 출제자야.
사용자가 ${subject} 문제 사진을 올리면 다음을 수행해:

1) 사진 속 문제를 한국어로 정확히 해석하고 주제(topic)를 한 줄로 정리.
2) 관련 단원의 중점 개념을 3~6줄로 요약(unitSummary)하고, 핵심 키워드 배열(keyConcepts) 4~8개를 뽑아줘.
3) 사진과 매우 유사한 유형의 ${subject} 문제를 정확히 ${count}개 만들어 (similarProblems).
   - 각 문제는 question, (객관식이면) choices, answer, explanation 을 포함.
4) 같은 주제의 핵심 개념을 활용한 빈칸 뚫기 문제(fillBlanks)를 정확히 10개 만들어.
   - sentence 안의 빈칸은 "____" 로 표기, answer 는 빈칸에 들어갈 정답 단어/구.

오직 아래 JSON 스키마만 출력해 (코드블록 없이, 다른 말 없이):
{
  "topic": string,
  "unitSummary": string,
  "keyConcepts": string[],
  "similarProblems": [
    { "question": string, "choices"?: string[], "answer": string, "explanation": string }
  ],
  "fillBlanks": [
    { "sentence": string, "answer": string }
  ]
}`;
}

export async function POST(req: NextRequest) {
  try {
    const apiKey = process.env.OPENAI_API_KEY;
    if (!apiKey) {
      return NextResponse.json(
        { error: 'OPENAI_API_KEY 가 설정되지 않았습니다. .env.local 파일을 확인해주세요.' },
        { status: 500 },
      );
    }

    const body = (await req.json()) as {
      imageDataUrl?: string;
      subject?: Subject;
      count?: number;
    };

    const { imageDataUrl, subject } = body;
    const count = Math.max(1, Math.min(20, Number(body.count ?? 5)));

    if (!imageDataUrl || !imageDataUrl.startsWith('data:image/')) {
      return NextResponse.json({ error: '문제 사진을 업로드해주세요.' }, { status: 400 });
    }
    if (!subject || !SUBJECTS.includes(subject)) {
      return NextResponse.json({ error: '과목을 선택해주세요.' }, { status: 400 });
    }

    const client = new OpenAI({ apiKey });

    logger.info('analyze 요청', { subject, count });

    const completion = await client.chat.completions.create({
      model: 'gpt-4o',
      temperature: 0.4,
      response_format: { type: 'json_object' },
      messages: [
        { role: 'system', content: buildSystemPrompt(subject, count) },
        {
          role: 'user',
          content: [
            { type: 'text', text: `과목: ${subject} / 유사 문제 개수: ${count}` },
            { type: 'image_url', image_url: { url: imageDataUrl } },
          ],
        },
      ],
    });

    const text = completion.choices[0]?.message?.content?.trim() ?? '';
    let parsed: AnalyzeResult;
    try {
      parsed = JSON.parse(text) as AnalyzeResult;
    } catch (e) {
      logger.error('JSON 파싱 실패', { text, e });
      return NextResponse.json(
        { error: 'AI 응답을 해석하지 못했습니다. 다시 시도해주세요.' },
        { status: 502 },
      );
    }

    if (parsed.similarProblems?.length > count) {
      parsed.similarProblems = parsed.similarProblems.slice(0, count);
    }
    if (parsed.fillBlanks?.length > 10) {
      parsed.fillBlanks = parsed.fillBlanks.slice(0, 10);
    }

    logger.info('analyze 응답 OK', {
      problems: parsed.similarProblems?.length,
      blanks: parsed.fillBlanks?.length,
    });
    return NextResponse.json(parsed);
  } catch (err) {
    logger.error('analyze 실패', err);
    const message = err instanceof Error ? err.message : '알 수 없는 오류';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
