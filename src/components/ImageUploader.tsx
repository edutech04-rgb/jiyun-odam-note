'use client';

import { useRef, useState } from 'react';

export function ImageUploader({
  onImageSelected,
}: {
  onImageSelected: (dataUrl: string | null) => void;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [preview, setPreview] = useState<string | null>(null);

  const handleFile = (file: File | undefined) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = String(reader.result);
      setPreview(dataUrl);
      onImageSelected(dataUrl);
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className="flex flex-col gap-3">
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => handleFile(e.target.files?.[0])}
      />
      <button
        type="button"
        className="cute-btn"
        onClick={() => inputRef.current?.click()}
      >
        🖼️ 문제 사진 업로드
      </button>
      {preview && (
        <div className="cute-card p-3">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={preview} alt="업로드한 문제" className="max-h-72 rounded-xl mx-auto" />
          <button
            type="button"
            className="cute-chip mt-3 text-sm"
            onClick={() => {
              setPreview(null);
              onImageSelected(null);
              if (inputRef.current) inputRef.current.value = '';
            }}
          >
            ✕ 삭제
          </button>
        </div>
      )}
    </div>
  );
}
