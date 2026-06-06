// BrandForge API Configuration
// Keys loaded from environment or hardcoded for hackathon

export const Config = {
  GEMINI_API_KEY: '',
  GEMINI_API_URL: 'https://openrouter.ai/api/v1/chat/completions',

  TAVILY_API_KEY: '',
  TAVILY_API_URL: 'https://api.tavily.com/search',

  TWITTER_CLIENT_ID: '',
  TWITTER_CLIENT_SECRET: '',
  TWITTER_ACCESS_TOKEN: '',
  TWITTER_ACCESS_SECRET: '',

  TWITTER_POST_URL: 'https://api.twitter.com/2/tweets',
} as const;
