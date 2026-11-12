import { pgTable, text, serial, timestamp, integer, jsonb, boolean } from 'drizzle-orm/pg-core';
import { relations } from 'drizzle-orm';

// Users table authenticated via Firebase Auth
export const users = pgTable('users', {
  id: serial('id').primaryKey(),
  uid: text('uid').notNull().unique(), // Firebase Auth UID
  email: text('email').notNull(),
  name: text('name'),
  avatarUrl: text('avatar_url'),
  createdAt: timestamp('created_at').defaultNow(),
});

// User relations
export const usersRelations = relations(users, ({ many }) => ({
  projects: many(researchProjects),
  chatMessages: many(chatMessages),
}));

// Research Projects table
export const researchProjects = pgTable('research_projects', {
  id: text('id').primaryKey(),
  userId: text('user_id'),
  title: text('title').notNull(),
  originalQuery: text('original_query').notNull(),
  category: text('category').notNull(),
  depth: text('depth').notNull(),
  outputFormat: text('output_format').notNull(),
  geographicScope: text('geographic_scope').notNull(),
  timeRange: text('time_range').notNull(),
  competitorCount: integer('competitor_count').default(5),
  additionalInstructions: text('additional_instructions'),
  status: text('status').notNull(),
  stats: jsonb('stats'),
  plan: jsonb('plan'),
  marketIntel: jsonb('market_intel'),
  report: jsonb('report'),
  isDemo: boolean('is_demo').default(false),
  createdAt: timestamp('created_at').defaultNow(),
  completedAt: timestamp('completed_at'),
});

// Research Projects relations
export const researchProjectsRelations = relations(researchProjects, ({ one, many }) => ({
  user: one(users, {
    fields: [researchProjects.userId],
    references: [users.uid],
  }),
  sources: many(researchSources),
  claims: many(evidenceClaims),
}));

// Sources table
export const researchSources = pgTable('research_sources', {
  id: text('id').primaryKey(),
  projectId: text('project_id').notNull(),
  title: text('title').notNull(),
  publisher: text('publisher').notNull(),
  url: text('url').notNull(),
  publicationDate: text('publication_date'),
  category: text('category').notNull(),
  relevanceScore: text('relevance_score'),
  reliability: text('reliability').notNull(),
  extractedContent: text('extracted_content').notNull(),
  keyFacts: jsonb('key_facts'),
  retrievedAt: timestamp('retrieved_at').defaultNow(),
});

// Claims table
export const evidenceClaims = pgTable('evidence_claims', {
  id: text('id').primaryKey(),
  projectId: text('project_id').notNull(),
  claim: text('claim').notNull(),
  dimension: text('dimension').notNull(),
  sourceIds: jsonb('source_ids'),
  sourceTitles: jsonb('source_titles'),
  evidenceStatus: text('evidence_status').notNull(),
  confidenceLevel: text('confidence_level').notNull(),
  verificationNotes: text('verification_notes').notNull(),
  discrepancyDetails: text('discrepancy_details'),
});

// Chatbot messages table
export const chatMessages = pgTable('chat_messages', {
  id: serial('id').primaryKey(),
  userId: text('user_id'),
  role: text('role').notNull(), // 'user' | 'assistant'
  content: text('content').notNull(),
  model: text('model').notNull(),
  sources: jsonb('sources'),
  createdAt: timestamp('created_at').defaultNow(),
});
