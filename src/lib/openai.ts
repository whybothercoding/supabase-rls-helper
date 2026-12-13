import OpenAI from 'openai';
import { getApiKey, getBaseUrl, getModel, loadConfig } from './config';

export const DEFAULT_MODEL =
  process.env.OPENAI_MODEL || loadConfig()?.model || 'gpt-4.1-mini';

async function getClient(): Promise<OpenAI> {
  const apiKey = await getApiKey();
  const baseURL = getBaseUrl();
  return new OpenAI({
    apiKey,
    ...(baseURL ? { baseURL } : {}),
  });
}

export async function generateRLSPolicies(
  table: string,
  description: string,
  columns?: string,
  model?: string
): Promise<string> {
  const client = await getClient();
  const resolvedModel = getModel(model);

  let userPrompt = `Table name: ${table}\n\nAccess rules: ${description}`;
  if (columns) {
    userPrompt += `\n\nTable columns: ${columns}`;
  }
  userPrompt += '\n\nGenerate complete RLS policies for this table.';

  const response = await client.chat.completions.create({
    model: resolvedModel,
    temperature: 0.1,
    messages: [
      {
        role: 'system',
        content:
          'You are a Supabase/PostgreSQL expert. Generate Row Level Security policies. Always output only valid SQL. Include ALTER TABLE ... ENABLE ROW LEVEL SECURITY and all necessary CREATE POLICY statements. Always wrap auth.uid(), auth.jwt(), and auth.role() calls in a scalar subquery like (select auth.uid()) instead of bare auth.uid() so Postgres caches the result per statement instead of re-evaluating per row. Name policies descriptively. Add SQL comments explaining each policy.',
      },
      {
        role: 'user',
        content: userPrompt,
      },
    ],
  });

  return response.choices[0]?.message?.content ?? '';
}

export async function explainPolicy(sql: string, model?: string): Promise<string> {
  const client = await getClient();
  const resolvedModel = getModel(model);

  const response = await client.chat.completions.create({
    model: resolvedModel,
    temperature: 0.1,
    messages: [
      {
        role: 'system',
        content:
          'You are a Supabase/PostgreSQL expert. Explain RLS policies in plain English. Be concise and practical. Focus on who can do what and under what conditions.',
      },
      {
        role: 'user',
        content: `Explain what these RLS policies do in plain English:\n\n${sql}`,
      },
    ],
  });

  return response.choices[0]?.message?.content ?? '';
}
