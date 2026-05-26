'use client';

import { useState, useRef } from 'react';

interface DeviceTileProps {
  title: string;
  icon: string;
  onClick: () => void;
}

export default function DeviceTile({ title, icon, onClick }: DeviceTileProps) {
  const [uploading, setUploading] = useState(false);
  const [uploads, setUploads] = useState<string[]>([]);
  const [error, setError] = useState('');
  const fileRef = useRef<HTMLInputElement>(null);

  async function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;

    setUploading(true);
    setError('');
    const names: string[] = [];

    for (const file of files) {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('tileType', title);

      try {
        const res = await fetch('/api/upload', { method: 'POST', body: formData });
        if (res.ok) {
          names.push(file.name);
        } else {
          const data = await res.json();
          setError(data.error || 'Upload failed');
        }
      } catch {
        setError('Upload failed');
      }
    }

    setUploads(prev => [...prev, ...names]);
    setUploading(false);
    if (fileRef.current) fileRef.current.value = '';
  }

  return (
    <div
      data-testid={`device-tile-${title.toLowerCase()}`}
      className="bg-white rounded-xl border border-slate-200 p-5 flex flex-col gap-3 shadow-sm hover:shadow-md hover:border-indigo-300 transition-all cursor-pointer"
      onClick={onClick}
    >
      <div className="flex items-center gap-3">
        <span className="text-3xl" aria-hidden="true">{icon}</span>
        <h3 data-testid={`tile-title-${title.toLowerCase()}`} className="font-semibold text-slate-800 text-lg">{title}</h3>
      </div>

      <p className="text-slate-500 text-sm">Click to start a support session</p>

      <div
        onClick={e => e.stopPropagation()}
        className="mt-auto"
      >
        <button
          data-testid={`tile-upload-btn-${title.toLowerCase()}`}
          onClick={e => { e.stopPropagation(); fileRef.current?.click(); }}
          disabled={uploading}
          className="w-full border border-dashed border-indigo-300 rounded-lg py-2 px-3 text-indigo-600 text-sm hover:bg-indigo-50 transition-colors disabled:opacity-50"
        >
          {uploading ? 'Uploading...' : '+ Upload PDF'}
        </button>
        <input
          ref={fileRef}
          type="file"
          accept=".pdf,application/pdf"
          multiple
          className="hidden"
          data-testid={`tile-file-input-${title.toLowerCase()}`}
          onChange={handleFileChange}
        />
        {error && (
          <p data-testid={`tile-upload-error-${title.toLowerCase()}`} className="text-red-500 text-xs mt-1">{error}</p>
        )}
        {uploads.length > 0 && (
          <ul data-testid={`tile-uploads-list-${title.toLowerCase()}`} className="mt-2 space-y-1">
            {uploads.map((name, i) => (
              <li key={i} className="text-xs text-slate-500 truncate">✓ {name}</li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
