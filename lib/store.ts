import { create } from 'zustand';
import { Trend } from './tavily';

interface TwinProfile {
  creator_name: string;
  handle: string;
  followers: string;
  creator_type: string;
  bio: string;
  twin_confidence: number;
  stats: { transcripts: number; hooks: number; pillars: number; totalWords: number };
}

interface GeneratedContent {
  reel?: any;
  thread?: any;
  carousel?: any;
  context?: any;
  generatedAt: number;
}

interface PostedThread {
  id: string;
  trendTopic: string;
  tweets: string[];
  postedAt: number;
  threadUrl?: string;
}

interface BrandForgeStore {
  // Auth
  isAuthenticated: boolean;
  setAuthenticated: (v: boolean) => void;

  // Twin
  twinProfile: TwinProfile | null;
  setTwinProfile: (p: TwinProfile) => void;

  // Trends
  trends: Trend[];
  setTrends: (t: Trend[]) => void;
  trendsLastFetched: number | null;
  setTrendsLastFetched: (t: number) => void;

  // Generated content cache
  generatedContent: Record<string, GeneratedContent>;
  setGeneratedContent: (key: string, content: GeneratedContent) => void;

  // Post history
  postedThreads: PostedThread[];
  addPostedThread: (t: PostedThread) => void;

  // Active tab
  activeTab: string;
  setActiveTab: (t: string) => void;

  // Toast
  toast: { message: string; type: 'success' | 'error' | 'info' } | null;
  showToast: (message: string, type?: 'success' | 'error' | 'info') => void;
  hideToast: () => void;
}

export const useStore = create<BrandForgeStore>((set) => ({
  isAuthenticated: false,
  setAuthenticated: (v) => set({ isAuthenticated: v }),

  twinProfile: null,
  setTwinProfile: (p) => set({ twinProfile: p }),

  trends: [],
  setTrends: (t) => set({ trends: t }),
  trendsLastFetched: null,
  setTrendsLastFetched: (t) => set({ trendsLastFetched: t }),

  generatedContent: {},
  setGeneratedContent: (key, content) =>
    set((s) => ({ generatedContent: { ...s.generatedContent, [key]: content } })),

  postedThreads: [],
  addPostedThread: (t) => set((s) => ({ postedThreads: [t, ...s.postedThreads] })),

  activeTab: 'index',
  setActiveTab: (t) => set({ activeTab: t }),

  toast: null,
  showToast: (message, type = 'info') => set({ toast: { message, type } }),
  hideToast: () => set({ toast: null }),
}));
