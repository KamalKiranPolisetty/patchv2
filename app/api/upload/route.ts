import { NextRequest, NextResponse } from 'next/server';
import getDb from '@/lib/db';
import { getSessionUserFromRequest } from '@/lib/auth';

const MAX_SIZE = 10 * 1024 * 1024; // 10MB

export async function POST(req: NextRequest) {
  const user = await getSessionUserFromRequest(req);

  const formData = await req.formData();
  const file = formData.get('file') as File | null;
  const tileType = formData.get('tileType') as string | null;

  if (!file || !tileType) {
    return NextResponse.json({ error: 'File and tileType are required' }, { status: 400 });
  }

  if (!file.name.toLowerCase().endsWith('.pdf') && file.type !== 'application/pdf') {
    return NextResponse.json({ error: 'Only PDF files are accepted' }, { status: 400 });
  }

  if (file.size > MAX_SIZE) {
    return NextResponse.json({ error: 'File exceeds 10MB limit' }, { status: 400 });
  }

  const arrayBuffer = await file.arrayBuffer();
  const buffer = Buffer.from(arrayBuffer);

  let extractedText = '';
  try {
    // Dynamic import to avoid build-time issues
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const pdfParse = (await import('pdf-parse') as any).default ?? (await import('pdf-parse'));
    const result = await pdfParse(buffer);
    extractedText = result.text || '';
  } catch {
    return NextResponse.json(
      { error: 'Unable to extract text from this PDF' },
      { status: 422 }
    );
  }

  const db = getDb();
  const result = db.prepare(
    'INSERT INTO documents (user_id, tile_type, file_name, file_size, extracted_text) VALUES (?, ?, ?, ?, ?)'
  ).run(user?.id ?? null, tileType, file.name, file.size, extractedText);

  return NextResponse.json({ id: result.lastInsertRowid, fileName: file.name }, { status: 201 });
}
