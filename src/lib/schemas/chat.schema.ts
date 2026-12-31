import { z } from "zod";
import { searchFiltersSchema } from "./car.schema";

export const MAX_USER_MESSAGE_LENGTH = 500;
export const MAX_HISTORY_TURNS = 10;

export const intentKindSchema = z.enum([
  "search",
  "compare",
  "qa",
  "off_topic",
]);
export type IntentKind = z.infer<typeof intentKindSchema>;

export const chatRoleSchema = z.enum(["user", "assistant"]);
export type ChatRole = z.infer<typeof chatRoleSchema>;

export const chatMessageStatusSchema = z.enum([
  "streaming",
  "complete",
  "error",
]);
export type ChatMessageStatus = z.infer<typeof chatMessageStatusSchema>;

/**
 * Single persisted chat message. Stores `intent`, current `filters`, and
 * initial `originalFilters` so search cards hydrate and restore cleanly from
 * saved history without storing full result arrays (Decisions 0011 & 0017).
 */
export const chatMessageSchema = z.object({
  id: z.string().trim().min(1),
  role: chatRoleSchema,
  content: z.string(),
  createdAt: z.iso.datetime(),
  status: chatMessageStatusSchema.default("complete"),
  intent: intentKindSchema.optional(),
  filters: searchFiltersSchema.optional(),
  originalFilters: searchFiltersSchema.optional(),
});
export type ChatMessage = z.infer<typeof chatMessageSchema>;

/**
 * Persisted chat session stored via ChatHistoryRepository (PRD FR-4 / Decision D2).
 */
export const chatSessionSchema = z.object({
  id: z.string().trim().min(1),
  title: z.string().trim().min(1).max(120),
  createdAt: z.iso.datetime(),
  updatedAt: z.iso.datetime(),
  messages: z.array(chatMessageSchema),
});
export type ChatSession = z.infer<typeof chatSessionSchema>;

export const chatSessionListSchema = z.array(chatSessionSchema);

/**
 * Slim conversation turn sent from client to POST /api/chat for follow-up context (PRD FR-13).
 */
export const chatHistoryTurnSchema = z.object({
  role: chatRoleSchema,
  content: z.string().trim().min(1).max(2000),
});
export type ChatHistoryTurn = z.infer<typeof chatHistoryTurnSchema>;

/**
 * API request boundary contract for POST /api/chat.
 */
export const chatRequestSchema = z.object({
  message: z.string().trim().min(1).max(MAX_USER_MESSAGE_LENGTH),
  history: z.array(chatHistoryTurnSchema).max(MAX_HISTORY_TURNS).default([]),
});
export type ChatRequest = z.infer<typeof chatRequestSchema>;
