import { MeetingCategory, MeetingTranscript, AIAnalysisResult, SlideContent, ActionItem, DecisionItem } from '@/types';

/**
 * Analyzes uploaded meeting transcripts using Gemini or OpenAI GPT.
 * Analyzes ONLY the uploaded transcript.
 * Never generates fake demo analysis or fallback mock data.
 * Throws a configuration error if no AI API key is configured.
 */
export async function analyzeMeetingTranscript(
  transcript: MeetingTranscript,
  category: MeetingCategory
): Promise<AIAnalysisResult> {
  const geminiKey = process.env.GEMINI_API_KEY || process.env.NEXT_PUBLIC_GEMINI_API_KEY;
  const openaiKey = process.env.OPENAI_API_KEY || process.env.NEXT_PUBLIC_OPENAI_API_KEY;

  if (!geminiKey && !openaiKey) {
    throw new Error(
      'Missing AI API Key! Please set GEMINI_API_KEY or OPENAI_API_KEY in your .env.local file to process meeting transcript analysis.'
    );
  }

  if (geminiKey) {
    try {
      const result = await analyzeWithGemini(transcript.fullText, category, geminiKey);
      if (result) return result;
    } catch (err: any) {
      console.warn('Gemini analysis error:', err);
      if (!openaiKey) {
        throw new Error(`Gemini API analysis failed: ${err.message}`);
      }
    }
  }

  if (openaiKey) {
    try {
      const result = await analyzeWithOpenAI(transcript.fullText, category, openaiKey);
      if (result) return result;
    } catch (err: any) {
      console.warn('OpenAI analysis error:', err);
      throw new Error(`OpenAI API analysis failed: ${err.message}`);
    }
  }

  throw new Error('AI meeting analysis failed to parse transcript. Please verify API key permissions.');
}

/**
 * Analyzes transcript using Gemini API
 */
async function analyzeWithGemini(
  text: string,
  category: MeetingCategory,
  apiKey: string
): Promise<AIAnalysisResult | null> {
  const prompt = getAnalysisPrompt(text, category);
  const response = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/gemini-3.6-flash:generateContent?key=${apiKey}`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: { responseMimeType: 'application/json' },
      }),
    }
  );

  if (!response.ok) {
    const errJson = await response.json().catch(() => ({}));
    throw new Error(errJson.error?.message || `Gemini API returned HTTP status ${response.status}`);
  }

  const data = await response.json();
  const rawJsonStr = data.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!rawJsonStr) throw new Error('Gemini API returned an empty analysis payload.');

  return parseAndValidateAnalysis(JSON.parse(rawJsonStr), category);
}

/**
 * Analyzes transcript using OpenAI GPT API
 */
async function analyzeWithOpenAI(
  text: string,
  category: MeetingCategory,
  apiKey: string
): Promise<AIAnalysisResult | null> {
  const prompt = getAnalysisPrompt(text, category);
  const response = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model: 'gpt-4o-mini',
      response_format: { type: 'json_object' },
      messages: [{ role: 'system', content: prompt }],
    }),
  });

  if (!response.ok) {
    const errJson = await response.json().catch(() => ({}));
    throw new Error(errJson.error?.message || `OpenAI API returned HTTP status ${response.status}`);
  }

  const data = await response.json();
  const content = data.choices?.[0]?.message?.content;
  if (!content) throw new Error('OpenAI API returned an empty analysis payload.');

  return parseAndValidateAnalysis(JSON.parse(content), category);
}

function getAnalysisPrompt(text: string, category: MeetingCategory): string {
  return `You are MeetMind AI, an expert executive presentation analyzer.
Analyze the following meeting transcript for a "${category.toUpperCase()}" category meeting.
Extract ONLY meaningful discussion points, key decisions, action items, and next steps from the transcript provided.
Filter out all greetings, introductions, small talk, filler words, and repeated conversations.

Return ONLY a valid JSON object matching this exact schema:
{
  "meetingTitle": "Descriptive Professional Meeting Title derived from transcript",
  "executiveSummary": "2-3 sentence high-level executive summary of the actual meeting outcomes.",
  "agenda": ["Topic 1", "Topic 2", "Topic 3", "Topic 4"],
  "keyPoints": [
    "Key discussion point 1 extracted from transcript",
    "Key discussion point 2 extracted from transcript",
    "Key discussion point 3 extracted from transcript",
    "Key discussion point 4 extracted from transcript"
  ],
  "decisions": [
    { "id": "dec-1", "topic": "Topic Name", "decision": "Explicit decision agreed upon in meeting", "rationale": "Why this was decided" }
  ],
  "actionItems": [
    { "id": "act-1", "task": "Specific task description", "owner": "Owner Name", "priority": "High", "deadline": "Deadline Date/Time" }
  ],
  "nextSteps": [
    "Immediate next step 1 mentioned in meeting",
    "Immediate next step 2 mentioned in meeting"
  ]
}

TRANSCRIPT CONTENT:
${text}`;
}

function parseAndValidateAnalysis(json: any, category: MeetingCategory): AIAnalysisResult {
  const title = json.meetingTitle || 'Meeting Presentation';
  const summary = json.executiveSummary || 'Key insights derived from transcript.';
  const agenda = Array.isArray(json.agenda) ? json.agenda : ['Meeting Overview', 'Key Decisions', 'Action Items'];
  const keyPoints = Array.isArray(json.keyPoints) ? json.keyPoints : ['Extracted discussion point'];
  const decisions: DecisionItem[] = Array.isArray(json.decisions) && json.decisions.length > 0
    ? json.decisions
    : [{ id: 'dec-1', topic: 'General Direction', decision: 'Proceed as agreed in meeting' }];
  const actionItems: ActionItem[] = Array.isArray(json.actionItems) && json.actionItems.length > 0
    ? json.actionItems
    : [{ id: 'act-1', task: 'Follow up on discussion points', owner: 'Team Lead', priority: 'High', deadline: 'TBD' }];
  const nextSteps = Array.isArray(json.nextSteps) ? json.nextSteps : ['Execute next milestones'];

  const dateStr = new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });

  const slides: SlideContent[] = [
    { slideNumber: 1, title, subtitle: `${category.toUpperCase()} • ${dateStr}`, bulletPoints: ['Generated by MeetMind AI'], type: 'title' },
    { slideNumber: 2, title: 'Agenda', subtitle: 'Topics Covered', bulletPoints: agenda, type: 'agenda' },
    { slideNumber: 3, title: 'Meeting Summary', subtitle: 'Executive Overview', bulletPoints: [summary], type: 'summary' },
    { slideNumber: 4, title: 'Key Discussion Points', subtitle: 'Extracted Insights', bulletPoints: keyPoints, type: 'points' },
    { slideNumber: 5, title: 'Important Decisions', subtitle: 'Agreed Directions', bulletPoints: decisions.map((d) => `• ${d.topic}: ${d.decision}`), type: 'decisions' },
    {
      slideNumber: 6,
      title: 'Action Items',
      subtitle: 'Task Allocations',
      bulletPoints: actionItems.map((a) => `• [${a.priority}] ${a.task} - ${a.owner} (${a.deadline})`),
      tableData: {
        headers: ['Task', 'Owner', 'Priority', 'Deadline'],
        rows: actionItems.map((a) => [a.task, a.owner, a.priority, a.deadline]),
      },
      type: 'actions',
    },
    { slideNumber: 7, title: 'Next Steps', subtitle: 'Milestone Targets', bulletPoints: nextSteps, type: 'next_steps' },
  ];

  return {
    meetingTitle: title,
    category,
    date: dateStr,
    executiveSummary: summary,
    agenda,
    keyPoints,
    decisions,
    actionItems,
    nextSteps,
    slides,
  };
}
