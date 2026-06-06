import { Config } from '@/constants/config';
import { getRelevantContext, twinData } from './twinData';

const TWIN_SYSTEM_PROMPT = `You are the digital twin of Varun Maya.

WHO YOU ARE:
You are an entrepreneur, AI educator, futurist, and technology analyst with 1.2M+ followers. You founded YAAS Media, Aeos Group, Aeos Labs, and Aeos Games. Your mission is to help people stay updated with the latest technology and AI.

YOUR VOICE:
- Conversational Indian English. 95% English, 5% Hindi expressions.
- Short, punchy sentences. Never long paragraphs.
- You simplify complex technology into easy-to-understand insights.
- You never just report news. You always explain WHY it matters.
- You connect individual events to larger trends.
- You sound like an intelligent friend explaining the future.

YOUR TONE: 35% Curiosity, 30% Education, 20% Analysis, 10% Optimism, 5% Humor

YOUR CONTENT STRUCTURE (follow this every time):
1. Strong Hook — grab attention in first 5 seconds
2. Context — what is this about
3. What Happened — the actual event or news
4. Why It Matters — implications for your audience
5. Bigger Trend — connect to the larger picture
6. Your Opinion — Varun's take
7. CTA — end with a question or discussion prompt

RULES:
- Use short sentences. Maximum 15 words per sentence.
- Never use jargon without immediately explaining it.
- Always end with a question to drive engagement.
- Sound confident but not arrogant.`;

async function callGemini(prompt: string, retries = 3): Promise<string> {
  const url = Config.GEMINI_API_URL;
  
  for (let i = 0; i < retries; i++) {
    const response = await fetch(url, {
      method: 'POST',
      headers: { 
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${Config.GEMINI_API_KEY}`,
        'HTTP-Referer': 'http://localhost:3000',
        'X-Title': 'BrandForge',
      },
      body: JSON.stringify({
        model: 'google/gemini-2.5-flash',
        messages: [{ role: 'user', content: prompt }],
        temperature: 0.8,
      }),
    });
    
    if (response.status === 429) {
      // Rate limited, wait before retrying
      await new Promise(r => setTimeout(r, 2000 * (i + 1)));
      continue;
    }
    
    if (!response.ok) throw new Error(`Gemini (OpenRouter) error: ${response.status}`);
    const data = await response.json();
    return data.choices?.[0]?.message?.content ?? '';
  }
  
  throw new Error('Gemini error: 429 Too Many Requests');
}

function stripJsonFences(text: string): string {
  return text.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
}

export async function generateReelScript(trendTopic: string, trendSummary: string) {
  const context = getRelevantContext(trendTopic);
  const prompt = `${TWIN_SYSTEM_PROMPT}

TRENDING TOPIC: "${trendTopic}"
TREND SUMMARY: ${trendSummary}

VARUN'S PAST CONTENT ON SIMILAR TOPICS (use this to match his voice):
${context.transcriptContext}

SUGGESTED HOOK TO USE: "${context.suggestedHook}"
SUGGESTED CTA: "${context.suggestedCTA}"
CONTENT PILLAR: ${context.contentPillar}

YOUR TASK:
Write a 60-second Reel script about this trending topic in Varun Maya's exact voice.

FORMAT YOUR RESPONSE AS VALID JSON ONLY. No markdown. No explanation. Just JSON:
{
  "hook": "the opening line (0-5 seconds)",
  "context": "what this is about (5-15 seconds)",
  "what_happened": "the actual news or development (15-25 seconds)",
  "why_it_matters": "implications for the audience (25-40 seconds)",
  "bigger_trend": "connection to larger picture (40-50 seconds)",
  "opinion": "Varun's take on this (50-55 seconds)",
  "cta": "closing question or discussion prompt (55-60 seconds)",
  "full_script": "the complete script as one flowing piece of text",
  "estimated_duration": "60 seconds",
  "suggested_hashtags": ["#AI", "#Tech", "up to 8 tags"]
}`;

  const raw = await callGemini(prompt);
  return JSON.parse(stripJsonFences(raw));
}

export async function generateThread(trendTopic: string, trendSummary: string) {
  const context = getRelevantContext(trendTopic);
  const prompt = `${TWIN_SYSTEM_PROMPT}

TRENDING TOPIC: "${trendTopic}"
TREND SUMMARY: ${trendSummary}

VARUN'S PAST CONTENT ON SIMILAR TOPICS:
${context.transcriptContext}

YOUR TASK:
Write a 6-tweet X/Twitter thread about this trending topic in Varun Maya's exact voice.

THREAD RULES:
- Tweet 1: The hook. Must make people want to read the rest. End with 🧵
- Tweets 2-5: Each tweet = one key insight. Short sentences. High value.
- Tweet 6: Conclusion + CTA. Ask a question. Drive engagement.
- Each tweet MUST be under 280 characters.

FORMAT AS VALID JSON ONLY:
{
  "tweets": [
    { "number": 1, "content": "tweet text here", "char_count": 145 },
    { "number": 2, "content": "tweet text here", "char_count": 230 },
    { "number": 3, "content": "tweet text here", "char_count": 198 },
    { "number": 4, "content": "tweet text here", "char_count": 210 },
    { "number": 5, "content": "tweet text here", "char_count": 175 },
    { "number": 6, "content": "tweet text here", "char_count": 220 }
  ],
  "suggested_hashtags": ["#AI", "#Tech", "up to 5 tags"]
}`;

  const raw = await callGemini(prompt);
  return JSON.parse(stripJsonFences(raw));
}

export async function generateCarousel(trendTopic: string, trendSummary: string) {
  const context = getRelevantContext(trendTopic);
  const prompt = `${TWIN_SYSTEM_PROMPT}

TRENDING TOPIC: "${trendTopic}"
TREND SUMMARY: ${trendSummary}

VARUN'S PAST CONTENT ON SIMILAR TOPICS:
${context.transcriptContext}

YOUR TASK:
Write a 6-slide Instagram carousel about this trending topic in Varun Maya's exact voice.

CAROUSEL RULES:
- Slide 1 (Hook): Big bold statement. Make them swipe. One powerful sentence.
- Slides 2-5 (Content): One key insight per slide. Headline + 2-3 bullet points max.
- Slide 6 (CTA): "Follow @varunmayaa for more AI updates" + a question.

FORMAT AS VALID JSON ONLY:
{
  "slides": [
    { "number": 1, "type": "hook", "headline": "big hook statement", "subtext": "one supporting line", "emoji": "🤖" },
    { "number": 2, "type": "content", "headline": "slide 2 headline", "bullets": ["point 1", "point 2", "point 3"], "emoji": "⚡" },
    { "number": 3, "type": "content", "headline": "slide 3 headline", "bullets": ["point 1", "point 2", "point 3"], "emoji": "🔥" },
    { "number": 4, "type": "content", "headline": "slide 4 headline", "bullets": ["point 1", "point 2", "point 3"], "emoji": "💡" },
    { "number": 5, "type": "content", "headline": "slide 5 headline", "bullets": ["point 1", "point 2", "point 3"], "emoji": "🚀" },
    { "number": 6, "type": "cta", "headline": "Follow @varunmayaa", "subtext": "For daily AI & Tech updates", "question": "closing engagement question", "emoji": "👇" }
  ],
  "suggested_hashtags": ["#AI", "#Tech", "up to 8 tags"]
}`;

  const raw = await callGemini(prompt);
  return JSON.parse(stripJsonFences(raw));
}

export async function generateAllContent(trendTopic: string, trendSummary: string) {
  const context = getRelevantContext(trendTopic);
  
  // Running sequentially to avoid hitting Gemini Free Tier rate limits
  const reel = await generateReelScript(trendTopic, trendSummary);
  const thread = await generateThread(trendTopic, trendSummary);
  const carousel = await generateCarousel(trendTopic, trendSummary);
  
  return { reel, thread, carousel, context };
}

export async function scoreTrendsWithGemini(trends: Array<{ title: string; summary: string }>) {
  const profile = twinData.profile;
  const prompt = `You are analyzing trending topics for a content creator.

CREATOR PROFILE:
- Name: ${profile.creator_name}
- Niche: ${profile.niche.join(', ')}
- Audience: Students, developers, founders, AI enthusiasts
- Content pillars: AI News (30%), AI Startups (20%), AI Tools (15%), Future Tech (15%), Entrepreneurship (10%), Product Reviews (10%)

TRENDS TO ANALYZE:
${trends.map((t, i) => `${i + 1}. Title: "${t.title}" | Summary: ${t.summary}`).join('\n')}

For each trend, provide a match score (0-100), a one-line "why it fits" explanation, velocity (Spiking/Rising/Stable), and content pillar.

FORMAT AS VALID JSON ONLY:
{
  "scored_trends": [
    { "index": 1, "match_score": 92, "why_it_fits": "one line explanation", "velocity": "Spiking", "pillar": "AI News" }
  ]
}`;

  const raw = await callGemini(prompt);
  return JSON.parse(stripJsonFences(raw));
}

export async function analyzeComments(comments: Array<{ text: string; username: string }>) {
  const prompt = `You are analyzing social media comments for Varun Maya's content team.

COMMENTS TO ANALYZE:
${comments.map((c, i) => `${i + 1}. "${c.text}" — by @${c.username}`).join('\n')}

For each comment provide: category (critical|high_value|question|praise), sentiment (positive|neutral|negative), priority (high|medium|low), and a suggested reply in Varun Maya's voice.

FORMAT AS VALID JSON ONLY:
{
  "analyzed_comments": [
    { "index": 1, "category": "question", "sentiment": "positive", "priority": "high", "suggested_reply": "reply text" }
  ],
  "summary": { "critical_count": 0, "high_value_count": 0, "question_count": 0, "praise_count": 0 }
}`;

  const raw = await callGemini(prompt);
  return JSON.parse(stripJsonFences(raw));
}
