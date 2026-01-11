import { sql } from "drizzle-orm";
import { pgTable, text, varchar, integer, boolean, timestamp, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
});

export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  password: true,
});

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;

export type AIAgentType = "gpt" | "deepseek" | "gemini" | "grok";

export type AIAgentVote = {
  agentType: AIAgentType;
  approved: boolean;
  reasoning: string;
  timestamp: string;
};

export type ProposalStatus = "pending" | "approved" | "rejected" | "deployed";

export const proposals = pgTable("proposals", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  tokenName: text("token_name").notNull(),
  tokenSymbol: text("token_symbol").notNull(),
  description: text("description").notNull(),
  sourceSignal: text("source_signal").notNull(),
  signalType: text("signal_type").notNull(),
  votes: jsonb("votes").$type<AIAgentVote[]>().default([]),
  status: text("status").$type<ProposalStatus>().default("pending").notNull(),
  consensusReached: boolean("consensus_reached").default(false),
  deploymentTxHash: text("deployment_tx_hash"),
  fourMemeUrl: text("four_meme_url"),
  createdAt: timestamp("created_at").default(sql`CURRENT_TIMESTAMP`).notNull(),
  updatedAt: timestamp("updated_at").default(sql`CURRENT_TIMESTAMP`).notNull(),
});

export const insertProposalSchema = createInsertSchema(proposals).omit({
  id: true,
  votes: true,
  status: true,
  consensusReached: true,
  deploymentTxHash: true,
  fourMemeUrl: true,
  createdAt: true,
  updatedAt: true,
});

export type InsertProposal = z.infer<typeof insertProposalSchema>;
export type Proposal = typeof proposals.$inferSelect;

export const deployments = pgTable("deployments", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  proposalId: varchar("proposal_id").notNull(),
  tokenName: text("token_name").notNull(),
  tokenSymbol: text("token_symbol").notNull(),
  tokenAddress: text("token_address"),
  txHash: text("tx_hash"),
  fourMemeUrl: text("four_meme_url"),
  votes: jsonb("votes").$type<AIAgentVote[]>().default([]),
  deployedAt: timestamp("deployed_at").default(sql`CURRENT_TIMESTAMP`).notNull(),
});

export const insertDeploymentSchema = createInsertSchema(deployments).omit({
  id: true,
  deployedAt: true,
});

export type InsertDeployment = z.infer<typeof insertDeploymentSchema>;
export type Deployment = typeof deployments.$inferSelect;

export const scanLogs = pgTable("scan_logs", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  agentType: text("agent_type").$type<AIAgentType>().notNull(),
  source: text("source").notNull(),
  signalFound: boolean("signal_found").default(false),
  signalDetails: text("signal_details"),
  createdAt: timestamp("created_at").default(sql`CURRENT_TIMESTAMP`).notNull(),
});

export const insertScanLogSchema = createInsertSchema(scanLogs).omit({
  id: true,
  createdAt: true,
});

export type InsertScanLog = z.infer<typeof insertScanLogSchema>;
export type ScanLog = typeof scanLogs.$inferSelect;

export const aiAgents = [
  {
    type: "gpt" as AIAgentType,
    name: "GPT-5",
    role: "Narrative & Language",
    description: "Analyzes meme language, naming conventions, and narrative potential",
    icon: "brain",
    color: "#10a37f",
  },
  {
    type: "deepseek" as AIAgentType,
    name: "DeepSeek",
    role: "Market & Data",
    description: "Evaluates market volume, saturation, and optimal timing",
    icon: "chart-line",
    color: "#6366f1",
  },
  {
    type: "gemini" as AIAgentType,
    name: "Gemini",
    role: "News & Culture",
    description: "Monitors global events, cultural trends, and context",
    icon: "globe",
    color: "#4285f4",
  },
  {
    type: "grok" as AIAgentType,
    name: "Grok",
    role: "X & Viral Signals",
    description: "Detects early viral signals, chaos patterns, and irony",
    icon: "zap",
    color: "#f97316",
  },
] as const;
