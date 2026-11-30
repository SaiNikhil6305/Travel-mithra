import dotenv from 'dotenv';

if (!process.env.VITEST) {
  dotenv.config();
}

export function getConfig() {
  const openAiKey = (process.env.OPENAI_API_KEY || '').trim();
  const groqApiKey = (process.env.GROQ_API_KEY || '').trim();
  const transportApiKey = (process.env.TRANSPORT_API_KEY || '').trim();
  const transportBaseUrl = (process.env.TRANSPORT_API_BASE_URL || '').trim();

  return {
    port: Number(process.env.PORT) || 5000,
    nodeEnv: process.env.NODE_ENV || 'development',
    corsOrigin: process.env.CORS_ORIGIN || 'http://localhost:5173',
    openAiKey,
    groqApiKey,
    transportApiKey,
    transportBaseUrl,
  };
}

export function getPublicStatus() {
  const cfg = getConfig();
  return {
    whisperConfigured: Boolean(cfg.groqApiKey || cfg.openAiKey),
    sttProvider: cfg.groqApiKey ? 'groq-whisper-free' : cfg.openAiKey ? 'openai-whisper' : 'none',
    llmConfigured: Boolean(cfg.groqApiKey || cfg.openAiKey),
    ttsConfigured: Boolean(cfg.openAiKey),
    transportApiConfigured: Boolean(cfg.transportApiKey && cfg.transportBaseUrl),
    demoMode: !(cfg.transportApiKey && cfg.transportBaseUrl),
    supportedLanguages: ['te', 'hi', 'ta', 'kn', 'ml', 'mr', 'bn', 'gu', 'pa', 'en'],
  };
}
