import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: '지윤이의 오답노트',
  description: '문제 사진을 올리면 비슷한 문제와 빈칸 뚫기 문제를 만들어주는 AI 오답노트 (민트색 + 무지개 + 토끼 테마)',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ko">
      <body>{children}</body>
    </html>
  );
}
