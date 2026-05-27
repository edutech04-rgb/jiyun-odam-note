// 우리 render2D/render3D가 생성하는 제한적 TikZ를 SVG로 변환.
// 지원하는 명령:
//   \coordinate (NAME) at (x, y);
//   \draw[opts]? (A) -- (B) -- ... [-- cycle];   // opts에 dashed 인식
//   \node[POS] at (NAME) {TEXT};                  // POS: left/right/above/below
//   \node[POS] at ($(A)!0.5!(B)$) {TEXT};         // 중점
// 그 외 명령(\begin/end{tikzpicture} 등)은 무시.

type Coord = [number, number];

type ParsedDraw = { from: string; to: string; dashed: boolean };

type ParsedLabelTarget = { kind: 'name'; name: string } | { kind: 'mid'; a: string; b: string };
type ParsedLabel = { pos: string; target: ParsedLabelTarget; text: string };

function parseCoordinates(tikz: string): Record<string, Coord> {
  const out: Record<string, Coord> = {};
  const re = /\\coordinate\s*\(([^)]+)\)\s*at\s*\(\s*([-+\d.eE]+)\s*,\s*([-+\d.eE]+)\s*\);?/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(tikz)) !== null) {
    const name = m[1].trim();
    const x = parseFloat(m[2]);
    const y = parseFloat(m[3]);
    if (Number.isFinite(x) && Number.isFinite(y)) {
      out[name] = [x, y];
    }
  }
  return out;
}

function parseDraws(tikz: string): ParsedDraw[] {
  const out: ParsedDraw[] = [];
  // \draw[opts]? (A) -- (B) [-- (C)... [-- cycle]] ;
  const re = /\\draw(\[[^\]]*\])?\s+((?:\([^)]+\)\s*--\s*)+(?:\([^)]+\)|cycle))\s*;/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(tikz)) !== null) {
    const opts = m[1] ?? '';
    const dashed = /dashed/.test(opts);
    const path = m[2];
    const tokens: string[] = [];
    const tre = /\(([^)]+)\)|cycle/g;
    let tm: RegExpExecArray | null;
    while ((tm = tre.exec(path)) !== null) {
      tokens.push(tm[1] ? tm[1].trim() : 'cycle');
    }
    for (let i = 0; i < tokens.length - 1; i++) {
      const from = tokens[i] === 'cycle' ? tokens[0] : tokens[i];
      const to = tokens[i + 1] === 'cycle' ? tokens[0] : tokens[i + 1];
      out.push({ from, to, dashed });
    }
  }
  return out;
}

function parseLabels(tikz: string): ParsedLabel[] {
  const out: ParsedLabel[] = [];
  const re = /\\node\[([^\]]+)\]\s*at\s*\(([^)]+(?:\([^)]+\)[^)]*)*)\)\s*\{([^}]*)\}\s*;?/g;
  // \node[POS] at (INSIDE) {TEXT};  INSIDE는 이름 또는 $(A)!0.5!(B)$
  let m: RegExpExecArray | null;
  while ((m = re.exec(tikz)) !== null) {
    const pos = m[1].trim();
    const inside = m[2].trim();
    const text = m[3];
    const mid = inside.match(/^\$\(\s*([^)]+?)\s*\)\s*!\s*0\.5\s*!\s*\(\s*([^)]+?)\s*\)\s*\$$/);
    if (mid) {
      out.push({ pos, target: { kind: 'mid', a: mid[1], b: mid[2] }, text });
    } else {
      out.push({ pos, target: { kind: 'name', name: inside }, text });
    }
  }
  return out;
}

function resolveLabelPoint(
  target: ParsedLabelTarget,
  coords: Record<string, Coord>,
): Coord | null {
  if (target.kind === 'name') return coords[target.name] ?? null;
  const A = coords[target.a];
  const B = coords[target.b];
  if (!A || !B) return null;
  return [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2];
}

function escapeXml(s: string): string {
  return s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function tikzToSvg(tikz: string): string {
  const coords = parseCoordinates(tikz);
  const draws = parseDraws(tikz);
  const labels = parseLabels(tikz);

  const allPts: Coord[] = Object.values(coords);
  // 중점 라벨 위치도 bbox에 반영
  for (const lab of labels) {
    const p = resolveLabelPoint(lab.target, coords);
    if (p) allPts.push(p);
  }

  if (allPts.length === 0) {
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 100"><text x="10" y="50" font-family="sans-serif" font-size="12">empty figure</text></svg>';
  }

  const scale = 40;
  const padding = 24;
  const labelPad = 18;

  const xs = allPts.map(([x]) => x);
  const ys = allPts.map(([, y]) => y);
  const minX = Math.min(...xs);
  const maxX = Math.max(...xs);
  const minY = Math.min(...ys);
  const maxY = Math.max(...ys);

  const W = (maxX - minX) * scale + (padding + labelPad) * 2;
  const H = (maxY - minY) * scale + (padding + labelPad) * 2;

  const tx = (x: number) => (x - minX) * scale + padding + labelPad;
  const ty = (y: number) => (maxY - y) * scale + padding + labelPad;

  const parts: string[] = [];
  parts.push(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W.toFixed(1)} ${H.toFixed(1)}" width="${W.toFixed(0)}" height="${H.toFixed(0)}" font-family="sans-serif" font-size="13">`,
  );

  // 선 (그리는 순서: 실선 먼저, dashed 나중에 — 위에 보이도록)
  const orderedDraws = [...draws].sort((a, b) => Number(a.dashed) - Number(b.dashed));
  for (const d of orderedDraws) {
    const A = coords[d.from];
    const B = coords[d.to];
    if (!A || !B) continue;
    const dashAttr = d.dashed ? ' stroke-dasharray="5 4"' : '';
    parts.push(
      `  <line x1="${tx(A[0]).toFixed(1)}" y1="${ty(A[1]).toFixed(1)}" x2="${tx(B[0]).toFixed(1)}" y2="${ty(B[1]).toFixed(1)}" stroke="#1a1a2e" stroke-width="1.6" stroke-linecap="round"${dashAttr} />`,
    );
  }

  // 꼭짓점 점 (라벨이 붙는 좌표만)
  const labelNames = new Set<string>();
  for (const lab of labels) {
    if (lab.target.kind === 'name') labelNames.add(lab.target.name);
  }
  for (const name of labelNames) {
    const p = coords[name];
    if (!p) continue;
    parts.push(
      `  <circle cx="${tx(p[0]).toFixed(1)}" cy="${ty(p[1]).toFixed(1)}" r="2.6" fill="#1a1a2e" />`,
    );
  }

  // 라벨
  for (const lab of labels) {
    const at = resolveLabelPoint(lab.target, coords);
    if (!at) continue;
    let dx = 0;
    let dy = 4;
    let anchor = 'middle';
    switch (lab.pos) {
      case 'left':
        dx = -7;
        anchor = 'end';
        dy = 4;
        break;
      case 'right':
        dx = 7;
        anchor = 'start';
        dy = 4;
        break;
      case 'above':
        dy = -7;
        anchor = 'middle';
        break;
      case 'below':
        dy = 15;
        anchor = 'middle';
        break;
    }
    parts.push(
      `  <text x="${(tx(at[0]) + dx).toFixed(1)}" y="${(ty(at[1]) + dy).toFixed(1)}" text-anchor="${anchor}" fill="#0a0820">${escapeXml(lab.text)}</text>`,
    );
  }

  parts.push('</svg>');
  return parts.join('\n');
}
