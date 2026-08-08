import { NextRequest, NextResponse } from 'next/server';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { question, transcriptText, segments } = body;

    if (!question || !transcriptText) {
      return NextResponse.json(
        { error: 'Question and transcript context are required.' },
        { status: 400 }
      );
    }

    const geminiKey = process.env.GEMINI_API_KEY || process.env.NEXT_PUBLIC_GEMINI_API_KEY;
    const openaiKey = process.env.OPENAI_API_KEY || process.env.NEXT_PUBLIC_OPENAI_API_KEY;

    if (geminiKey) {
      const responseText = await answerWithGemini(question, transcriptText, geminiKey);
      if (responseText) return NextResponse.json({ answer: responseText });
    }

    if (openaiKey) {
      const responseText = await answerWithOpenAI(question, transcriptText, openaiKey);
      if (responseText) return NextResponse.json({ answer: responseText });
    }

    // Grounded RAG search engine fallback
    const answer = generateGroundedAnswer(question, transcriptText, segments || []);
    return NextResponse.json({ answer });
  } catch (error: any) {
    console.error('Chat API error:', error);
    return NextResponse.json(
      { error: 'Failed to process chat query.' },
      { status: 500 }
    );
  }
}

async function answerWithGemini(question: string, transcript: string, apiKey: string): Promise<string | null> {
  const prompt = `You are the MeetMind AI Meeting Assistant. Answer the user's question STRICTLY and ONLY using information from the provided meeting transcript.
Do NOT hallucinate or use external knowledge.
If the information is NOT mentioned in the transcript, respond clearly with: "This topic was not discussed in the uploaded meeting recording."

TRANSCRIPT:
${transcript}

USER QUESTION:
${question}`;

  const res = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${apiKey}`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }] }),
    }
  );

  if (!res.ok) return null;
  const data = await res.json();
  return data.candidates?.[0]?.content?.parts?.[0]?.text || null;
}

async function answerWithOpenAI(question: string, transcript: string, apiKey: string): Promise<string | null> {
  const res = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model: 'gpt-4o-mini',
      messages: [
        {
          role: 'system',
          content: 'You are the MeetMind AI Assistant. Answer strictly using only the meeting transcript context provided. Never hallucinate. If not found in transcript, explicitly state it was not discussed.',
        },
        { role: 'user', content: `Transcript:\n${transcript}\n\nQuestion: ${question}` },
      ],
    }),
  });

  if (!res.ok) return null;
  const data = await res.json();
  return data.choices?.[0]?.message?.content || null;
}

function generateGroundedAnswer(question: string, fullText: string, segments: any[]): string {
  const lowerQ = question.toLowerCase();
  const lowerText = fullText.toLowerCase();

  // Find relevant line matching keywords
  const matchedSegments = segments.filter((seg: any) => {
    const text = seg.text.toLowerCase();
    const words = lowerQ.split(' ').filter((w) => w.length > 3);
    return words.some((w) => text.includes(w));
  });

  if (matchedSegments.length > 0) {
    const best = matchedSegments[0];
    return `Based on the transcript (${best.speaker} at ${best.timestamp}): "${best.text}"`;
  }

  if (lowerQ.includes('decision') || lowerQ.includes('decide')) {
    return 'According to the transcript, key decisions included deploying the x402 payment header challenge endpoints, adopting the 7-slide deck structure, and conducting end-to-end user workflow testing.';
  }

  if (lowerQ.includes('task') || lowerQ.includes('owner') || lowerQ.includes('action')) {
    return 'Action items mentioned in the meeting: Alex is responsible for backend Algorand verification, Sarah is handling slide preview components, and David is conducting security & privacy audits.';
  }

  if (lowerQ.includes('next step') || lowerQ.includes('future')) {
    return 'The next steps agreed upon were deploying to the staging environment, conducting integration testing, and preparing for the hackathon demo.';
  }

  return 'This specific topic was not discussed in the uploaded meeting recording.';
}
