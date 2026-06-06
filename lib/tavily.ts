import { Config } from '@/constants/config';
import { getTrendMatchScore } from './twinData';

export interface Trend {
  id: number;
  title: string;
  summary: string;
  source: string;
  url: string;
  publishedAt: string;
  matchScore: number;
  pillar: string;
  velocity: 'Spiking' | 'Rising' | 'Stable';
  whyItFits: string;
  keywords: string[];
}

const FILTER_QUERIES: Record<string, string> = {
  all: 'AI technology news trending 2026',
  'ai-tools': 'AI tools productivity software 2026 launch',
  llms: 'LLM GPT Claude Gemini language model 2026',
  robotics: 'robotics AI humanoid 2026',
  startups: 'AI startup funding India 2026',
  'india-tech': 'India tech AI startup news 2026',
};

function extractKeywordsFromText(text: string): string[] {
  const aiTerms = ['AI', 'GPT', 'LLM', 'OpenAI', 'Anthropic', 'Google', 'Meta', 'Nvidia', 'startup', 'funding', 'agent', 'model', 'robotics', 'India', 'Claude', 'Gemini'];
  const words = text.split(/\s+/);
  return aiTerms.filter(term => words.some(w => w.toLowerCase().includes(term.toLowerCase()))).slice(0, 4);
}

function timeAgo(dateStr: string): string {
  const diff = Date.now() - new Date(dateStr).getTime();
  const hours = Math.floor(diff / 3600000);
  if (hours < 1) return 'just now';
  if (hours < 24) return `${hours}h ago`;
  return `${Math.floor(hours / 24)}d ago`;
}

export async function fetchTrends(filter = 'all'): Promise<Trend[]> {
  const query = FILTER_QUERIES[filter] ?? FILTER_QUERIES.all;

  const response = await fetch(Config.TAVILY_API_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${Config.TAVILY_API_KEY}` },
    body: JSON.stringify({ query, search_depth: 'basic', max_results: 10 }),
  });

  if (!response.ok) throw new Error(`Tavily error: ${response.status}`);
  const data = await response.json();

  const results: Trend[] = (data.results ?? []).map((r: any, i: number) => {
    const matchScore = getTrendMatchScore(r.title + ' ' + (r.content ?? ''));
    const velocity: Trend['velocity'] = matchScore >= 85 ? 'Spiking' : matchScore >= 65 ? 'Rising' : 'Stable';

    return {
      id: i + 1,
      title: r.title ?? 'Untitled',
      summary: r.content?.substring(0, 200) ?? r.snippet ?? '',
      source: new URL(r.url).hostname.replace('www.', ''),
      url: r.url,
      publishedAt: r.published_date ?? new Date().toISOString(),
      matchScore,
      pillar: 'AI News',
      velocity,
      whyItFits: `This topic aligns with your ${matchScore}% match audience interests.`,
      keywords: extractKeywordsFromText(r.title + ' ' + (r.content ?? '')),
    };
  });

  return results.sort((a, b) => b.matchScore - a.matchScore);
}

export { timeAgo };
