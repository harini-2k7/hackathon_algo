import { NextRequest, NextResponse } from 'next/server';
import { transcribeAudioFile } from '@/lib/whisper-service';

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    const file = formData.get('file') as File | null;

    if (!file) {
      return NextResponse.json(
        { error: 'No audio file provided. Please upload an MP3, WAV, or M4A meeting recording.' },
        { status: 400 }
      );
    }

    // Transcribe actual uploaded audio file
    const transcript = await transcribeAudioFile(file);

    return NextResponse.json({ success: true, transcript });
  } catch (error: any) {
    console.error('Transcription API error:', error);
    return NextResponse.json(
      { error: error.message || 'Unable to transcribe audio recording.' },
      { status: error.message?.includes('Missing OpenAI API Key') ? 500 : 400 }
    );
  }
}
