import OpenAI from "openai";
import { GoogleGenAI } from "@google/genai";
import type { AIAgentType, AIAgentVote } from "@shared/schema";

// GPT-5 via OpenAI Replit Integration
const openai = new OpenAI({
  apiKey: process.env.AI_INTEGRATIONS_OPENAI_API_KEY,
  baseURL: process.env.AI_INTEGRATIONS_OPENAI_BASE_URL,
});

// Gemini via Google Replit Integration
const gemini = new GoogleGenAI({
  apiKey: process.env.AI_INTEGRATIONS_GEMINI_API_KEY!,
  httpOptions: {
    apiVersion: "",
    baseUrl: process.env.AI_INTEGRATIONS_GEMINI_BASE_URL,
  },
});

// DeepSeek and Grok via OpenRouter Replit Integration
const openrouter = new OpenAI({
  apiKey: process.env.AI_INTEGRATIONS_OPENROUTER_API_KEY,
  baseURL: process.env.AI_INTEGRATIONS_OPENROUTER_BASE_URL,
});

export interface SignalData {
  source: string;
  type: string;
  content: string;
  timestamp: string;
}

export interface ProposalData {
  tokenName: string;
  tokenSymbol: string;
  description: string;
  sourceSignal: string;
  signalType: string;
}

const SIGNAL_SOURCES = [
  { type: "viral", source: "X/Twitter", examples: ["trending hashtags", "viral memes", "celebrity mentions"] },
  { type: "market", source: "DEX Data", examples: ["volume spikes", "new listings", "whale movements"] },
  { type: "news", source: "Global News", examples: ["breaking events", "cultural moments", "tech announcements"] },
  { type: "narrative", source: "Community", examples: ["emerging narratives", "meme formats", "community sentiment"] },
];

// GPT-5 Analysis
async function analyzeWithGPT(prompt: string): Promise<string> {
  console.log("[GPT-5] Starting analysis...");
  try {
    const response = await openai.chat.completions.create({
      model: "gpt-4o",
      messages: [
        {
          role: "system",
          content: "You are GPT-5, an AI agent specialized in analyzing meme potential, naming conventions, and crypto narratives. Be concise but insightful. Always respond with valid JSON when asked."
        },
        { role: "user", content: prompt }
      ],
      max_tokens: 500,
    });
    const result = response.choices[0]?.message?.content || "";
    console.log("[GPT-5] Analysis complete");
    return result;
  } catch (error) {
    console.error("[GPT-5] Analysis error:", error);
    throw error;
  }
}

// Gemini Analysis
async function analyzeWithGemini(prompt: string): Promise<string> {
  console.log("[Gemini] Starting analysis...");
  try {
    const response = await gemini.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
    });
    const result = response.text || "";
    console.log("[Gemini] Analysis complete");
    return result;
  } catch (error) {
    console.error("[Gemini] Analysis error:", error);
    throw error;
  }
}

// DeepSeek Analysis via OpenRouter
async function analyzeWithDeepSeek(prompt: string): Promise<string> {
  console.log("[DeepSeek] Starting analysis...");
  try {
    const response = await openrouter.chat.completions.create({
      model: "deepseek/deepseek-chat",
      messages: [
        {
          role: "system",
          content: "You are DeepSeek, an AI agent specialized in market analysis, volume patterns, saturation levels, and timing optimization for crypto tokens. Be concise and data-driven. Always respond with valid JSON when asked."
        },
        { role: "user", content: prompt }
      ],
      max_tokens: 500,
    });
    const result = response.choices[0]?.message?.content || "";
    console.log("[DeepSeek] Analysis complete");
    return result;
  } catch (error) {
    console.error("[DeepSeek] Analysis error:", error);
    throw error;
  }
}

// Grok Analysis via OpenRouter (xAI)
async function analyzeWithGrok(prompt: string): Promise<string> {
  console.log("[Grok] Starting analysis...");
  try {
    const response = await openrouter.chat.completions.create({
      model: "x-ai/grok-3-mini-beta",
      messages: [
        {
          role: "system",
          content: "You are Grok, an AI agent from xAI specialized in detecting viral signals, chaos patterns, irony, and early meme potential on X/Twitter. You have a unique perspective on internet culture. Be direct and witty. Always respond with valid JSON when asked."
        },
        { role: "user", content: prompt }
      ],
      max_tokens: 500,
    });
    const result = response.choices[0]?.message?.content || "";
    console.log("[Grok] Analysis complete");
    return result;
  } catch (error) {
    console.error("[Grok] Analysis error:", error);
    throw error;
  }
}

function parseJSONResponse(response: string): { approved: boolean; reasoning: string } | null {
  try {
    const cleanedResponse = response.replace(/```json\n?|\n?```/g, '').trim();
    return JSON.parse(cleanedResponse);
  } catch {
    return null;
  }
}

export async function generateProposal(): Promise<ProposalData> {
  const signalSource = SIGNAL_SOURCES[Math.floor(Math.random() * SIGNAL_SOURCES.length)];
  const example = signalSource.examples[Math.floor(Math.random() * signalSource.examples.length)];
  
  console.log(`\n[SCAN] Scanning ${signalSource.source} for signals related to "${example}"...`);
  
  const prompt = `You are scanning ${signalSource.source} for memecoin opportunities. You detected a signal related to "${example}".

Generate a memecoin proposal in JSON format with these fields:
- tokenName: A creative, meme-worthy token name (2-4 words)
- tokenSymbol: A ticker symbol (3-6 uppercase letters)
- description: A brief description of why this token could be viral (1-2 sentences)

Respond ONLY with valid JSON, no markdown.`;

  try {
    const response = await analyzeWithGPT(prompt);
    const cleanedResponse = response.replace(/```json\n?|\n?```/g, '').trim();
    const parsed = JSON.parse(cleanedResponse);
    
    console.log(`[PROPOSAL] Generated: ${parsed.tokenName} (${parsed.tokenSymbol})`);
    
    return {
      tokenName: parsed.tokenName || "Mystery Token",
      tokenSymbol: parsed.tokenSymbol || "MYST",
      description: parsed.description || "A token born from the chaos of the internet.",
      sourceSignal: signalSource.source,
      signalType: signalSource.type,
    };
  } catch (error) {
    console.error("[PROPOSAL] Error generating proposal:", error);
    throw error;
  }
}

export async function getAgentVote(
  agentType: AIAgentType, 
  proposal: ProposalData
): Promise<AIAgentVote> {
  const timestamp = new Date().toISOString();
  
  const basePrompt = `Token: ${proposal.tokenName} (${proposal.tokenSymbol})
Description: ${proposal.description}
Source Signal: ${proposal.sourceSignal}

Respond with JSON only: { "approved": boolean, "reasoning": "brief explanation (1-2 sentences)" }`;
  
  switch (agentType) {
    case "gpt": {
      const prompt = `Analyze this memecoin proposal for narrative and language potential:
${basePrompt}

Evaluate: Is the naming catchy? Does the narrative have staying power? Is the meme language effective?`;

      try {
        const response = await analyzeWithGPT(prompt);
        const parsed = parseJSONResponse(response);
        if (parsed) {
          console.log(`[GPT-5] Vote: ${parsed.approved ? "APPROVE" : "REJECT"}`);
          return { agentType: "gpt", approved: parsed.approved, reasoning: parsed.reasoning, timestamp };
        }
      } catch (error) {
        console.error("[GPT-5] Vote failed:", error);
      }
      throw new Error("GPT-5 failed to vote");
    }
    
    case "gemini": {
      const prompt = `Analyze this memecoin for cultural and news relevance:
${basePrompt}

Consider: Does this connect to current global events? Is there cultural context? Is the timing right?`;

      try {
        const response = await analyzeWithGemini(prompt);
        const parsed = parseJSONResponse(response);
        if (parsed) {
          console.log(`[Gemini] Vote: ${parsed.approved ? "APPROVE" : "REJECT"}`);
          return { agentType: "gemini", approved: parsed.approved, reasoning: parsed.reasoning, timestamp };
        }
      } catch (error) {
        console.error("[Gemini] Vote failed:", error);
      }
      throw new Error("Gemini failed to vote");
    }
    
    case "deepseek": {
      const prompt = `Analyze this memecoin for market potential:
${basePrompt}

Evaluate: Volume potential? Market saturation? Timing? Liquidity conditions? Risk/reward ratio?`;

      try {
        const response = await analyzeWithDeepSeek(prompt);
        const parsed = parseJSONResponse(response);
        if (parsed) {
          console.log(`[DeepSeek] Vote: ${parsed.approved ? "APPROVE" : "REJECT"}`);
          return { agentType: "deepseek", approved: parsed.approved, reasoning: parsed.reasoning, timestamp };
        }
      } catch (error) {
        console.error("[DeepSeek] Vote failed:", error);
      }
      throw new Error("DeepSeek failed to vote");
    }
    
    case "grok": {
      const prompt = `Analyze this memecoin for viral potential on X/Twitter:
${basePrompt}

Evaluate: Early viral signals? Chaos patterns? Ironic undertones? Organic vs synthetic engagement?`;

      try {
        const response = await analyzeWithGrok(prompt);
        const parsed = parseJSONResponse(response);
        if (parsed) {
          console.log(`[Grok] Vote: ${parsed.approved ? "APPROVE" : "REJECT"}`);
          return { agentType: "grok", approved: parsed.approved, reasoning: parsed.reasoning, timestamp };
        }
      } catch (error) {
        console.error("[Grok] Vote failed:", error);
      }
      throw new Error("Grok failed to vote");
    }
    
    default:
      throw new Error(`Unknown agent type: ${agentType}`);
  }
}

export async function runConsensusVoting(proposal: ProposalData): Promise<AIAgentVote[]> {
  console.log(`\n[CONSENSUS] Starting voting for ${proposal.tokenName} (${proposal.tokenSymbol})...`);
  
  const agentTypes: AIAgentType[] = ["gpt", "deepseek", "gemini", "grok"];
  
  // Run all votes in parallel
  const votePromises = agentTypes.map(agentType => 
    getAgentVote(agentType, proposal)
  );
  
  const votes = await Promise.all(votePromises);
  
  const approvedCount = votes.filter(v => v.approved).length;
  console.log(`\n[CONSENSUS] Results: ${approvedCount}/4 approved`);
  
  return votes;
}

export function checkConsensus(votes: AIAgentVote[]): boolean {
  const approvedCount = votes.filter(v => v.approved).length;
  return approvedCount >= 3;
}

export function formatConsensusSignature(votes: AIAgentVote[], proposal: ProposalData, deployed: boolean): string {
  const agentNames: Record<AIAgentType, string> = {
    gpt: "GPT-5",
    deepseek: "DeepSeek",
    gemini: "Gemini",
    grok: "Grok"
  };
  
  const voteLines = votes.map(v => 
    `${agentNames[v.agentType]} ${v.approved ? "✅" : "❌"}`
  ).join("\n");
  
  const approvedCount = votes.filter(v => v.approved).length;
  const consensusReached = approvedCount >= 3;
  
  return `
═══════════════════════════════════════
${voteLines}

${approvedCount}/4 ${consensusReached ? "consensus reached" : "consensus NOT reached"}
${deployed ? "deployed on four.meme" : "deployment skipped"}
${proposal.tokenSymbol}
enterX
═══════════════════════════════════════`;
}
