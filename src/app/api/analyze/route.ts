import { NextRequest, NextResponse } from 'next/server';
import { analyzeMeetingTranscript } from '@/lib/ai-analyzer';
import { MeetingCategory, MeetingTranscript } from '@/types';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { transcript, category } = body as {
      transcript: MeetingTranscript;
      category: MeetingCategory;
    };

    if (!transcript || !category) {
      return NextResponse.json(
        { error: 'Missing transcript content or meeting category.' },
        { status: 400 }
      );
    }

    const analysis = await analyzeMeetingTranscript(transcript, category);
    return NextResponse.json({ success: true, analysis });
  } catch (error: any) {
    console.error('AI Analysis API error:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to analyze meeting transcript.' },
      { status: 500 }
    );
  }
}
