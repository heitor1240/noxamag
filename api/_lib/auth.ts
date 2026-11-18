import { createClient, type User } from '@supabase/supabase-js';
import type { IncomingMessage, ServerResponse } from 'node:http';
import type { Database } from '../../src/integrations/supabase/types.js';

export interface ApiRequest extends IncomingMessage {
  body?: unknown;
}

export interface ApiResponse extends ServerResponse {
  status(code: number): this;
  json(body: unknown): this;
}

export class ApiError extends Error {
  constructor(
    message: string,
    public readonly status: number,
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

export async function requireAuthenticatedUser(
  req: Pick<ApiRequest, 'headers'>,
): Promise<{ supabase: ReturnType<typeof createClient<Database>>; user: User }> {
  const authorization = req.headers.authorization;
  const token =
    typeof authorization === 'string' ? authorization.match(/^Bearer\s+(.+)$/i)?.[1] : null;

  if (!token) {
    throw new ApiError('Autenticação necessária.', 401);
  }

  const supabaseUrl = process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL;
  const supabaseKey = process.env.SUPABASE_ANON_KEY || process.env.VITE_SUPABASE_PUBLISHABLE_KEY;
  if (!supabaseUrl || !supabaseKey) {
    throw new ApiError('Configuração do Supabase ausente no servidor.', 500);
  }

  const supabase = createClient<Database>(supabaseUrl, supabaseKey, {
    auth: { persistSession: false, autoRefreshToken: false },
    global: { headers: { Authorization: `Bearer ${token}` } },
  });
  const { data, error } = await supabase.auth.getUser(token);

  if (error) {
    if (error.status && error.status >= 400 && error.status < 500) {
      throw new ApiError('Sessão inválida ou expirada.', 401);
    }
    throw error;
  }
  if (!data.user) {
    throw new ApiError('Sessão inválida ou expirada.', 401);
  }

  return { supabase, user: data.user };
}

export function sendApiError(res: ApiResponse, error: unknown): void {
  const apiError = error instanceof ApiError ? error : null;
  const status = apiError?.status ?? 500;

  if (status >= 500) {
    console.error('Company API request failed:', error);
  }

  res.status(status).json({
    error: apiError?.message ?? 'Erro interno ao processar a solicitação.',
  });
}
