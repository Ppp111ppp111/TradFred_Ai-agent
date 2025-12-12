import { GoogleGenAI, ChatSession } from "@google/genai";

export class GeminiService {
  private ai: GoogleGenAI | null = null;
  private chatSession: ChatSession | null = null;
  private apiKey: string | null = null;
  private currentModeIsThinking: boolean = false;

  constructor() {
    // Attempt to load from env or storage
    const storedKey = localStorage.getItem('GEMINI_API_KEY');
    const envKey = process.env.API_KEY; 
    
    if (storedKey) {
      this.apiKey = storedKey;
      this.initClient();
    } else if (envKey) {
        this.apiKey = envKey;
        this.initClient();
    }
  }

  setApiKey(key: string) {
    this.apiKey = key;
    localStorage.setItem('GEMINI_API_KEY', key);
    this.initClient();
  }

  hasKey(): boolean {
    return !!this.apiKey;
  }

  private initClient() {
    if (!this.apiKey) return;
    this.ai = new GoogleGenAI({ apiKey: this.apiKey });
  }

  /**
   * Initializes the chat session.
   * @param useThinkingMode If true, uses gemini-3-pro-preview with high thinking budget.
   */
  async startChat(useThinkingMode: boolean = false) {
    if (!this.ai) throw new Error("API Key not set");

    this.currentModeIsThinking = useThinkingMode;

    // Model Selection
    const model = useThinkingMode ? 'gemini-3-pro-preview' : 'gemini-2.5-flash';

    // Base Configuration
    const config: any = {
      systemInstruction: `You are an advanced real-time market intelligence engine.
      
      OBJECTIVE: Provide immediate, factual, and up-to-the-second answers about financial markets.
      
      MODES:
      - If doing "Deep Thinking": You are analyzing complex investment strategies. Outline your reasoning steps clearly before giving a conclusion.
      - If standard: Be concise and perplexity-style.

      RULES:
      1. **MANDATORY SEARCH**: You MUST use the Google Search tool for every query involving prices, news, or recent events.
      2. **CONCISE & DIRECT**: Start with the answer immediately (unless thinking deeply).
      3. **DATA-DRIVEN**: Quote specific numbers, percentages, and timestamps.
      4. **FORMAT**: Bold for prices/tickers. Bullet points for lists.
      5. **NO ADVICE**: State facts, potential theses, and risks. Do not give personal financial advice.
      `,
      // Enable Google Search Grounding
      tools: [{ googleSearch: {} }],
    };

    // Apply Thinking Config if enabled
    if (useThinkingMode) {
      config.thinkingConfig = { thinkingBudget: 32768 }; 
      // Note: maxOutputTokens is intentionally omitted for thinking models
    }

    this.chatSession = this.ai.chats.create({
      model: model,
      config: config,
    });
  }

  async *sendMessageStream(message: string, useThinkingMode: boolean = false) {
    // Re-initialize if the requested mode differs from the active session's mode
    if (!this.chatSession || this.currentModeIsThinking !== useThinkingMode) {
      await this.startChat(useThinkingMode);
    }
    
    if (!this.chatSession) throw new Error("Failed to init chat");

    let result = await this.chatSession.sendMessageStream({ message });

    let collectedGroundingChunks: any[] = [];

    for await (const chunk of result) {
       // Yield the text content as it streams
       if (chunk.text) {
           yield chunk.text;
       }
       
       // Collect grounding metadata (citations) if present
       if (chunk.candidates?.[0]?.groundingMetadata?.groundingChunks) {
           collectedGroundingChunks.push(...chunk.candidates[0].groundingMetadata.groundingChunks);
       }
    }

    // After the stream finishes, process and append sources if found
    if (collectedGroundingChunks.length > 0) {
        const uniqueSources = new Map<string, string>();
        
        for (const c of collectedGroundingChunks) {
            if (c.web?.uri && c.web?.title) {
                uniqueSources.set(c.web.uri, c.web.title);
            }
        }

        if (uniqueSources.size > 0) {
            yield "\n\n---\n**Sources:**\n";
            for (const [uri, title] of uniqueSources.entries()) {
                yield `- [${title}](${uri})\n`;
            }
        }
    }
  }
}