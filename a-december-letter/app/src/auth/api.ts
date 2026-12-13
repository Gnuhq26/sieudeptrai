import { parseSurpriseContent } from '../story/content';
import type { SurpriseContent } from '../story/content';
import type { AccessSession } from './contract';

type Failure = 'invalid' | 'limited' | 'expired' | 'network' | 'unavailable';

export class ApiError extends Error {
  constructor(readonly kind: Failure, readonly retryAfter?: number) {
    super(kind);
  }
}

async function request(path: string, init: RequestInit): Promise<Response> {
  try {
    return await fetch(path, {
      ...init,
      cache: 'no-store',
      credentials: 'omit',
      mode: 'same-origin',
      redirect: 'error',
      // WebKit may otherwise serialize Origin as null under the document's no-referrer policy.
      referrerPolicy: 'origin',
    });
  } catch {
    throw new ApiError('network');
  }
}

async function jsonObject(response: Response): Promise<Record<string, unknown>> {
  const type = response.headers.get('content-type')?.split(';', 1)[0]?.trim();
  if (!response.ok || type !== 'application/json') throw new ApiError('unavailable');

  const value: unknown = await response.json().catch(() => null);
  if (!value || typeof value !== 'object' || Array.isArray(value)) throw new ApiError('unavailable');
  return value as Record<string, unknown>;
}

function retryDelay(header: string | null): number | undefined {
  if (!header) return undefined;
  const seconds = /^\d+$/.test(header) ? Number(header) : Math.ceil((Date.parse(header) - Date.now()) / 1000);
  return Number.isSafeInteger(seconds) && seconds > 0 ? seconds : undefined;
}

export async function unlock(pin: string, signal: AbortSignal): Promise<AccessSession> {
  const response = await request('/api/unlock', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ pin }),
    signal,
  });

  if (response.status === 400 || response.status === 401) throw new ApiError('invalid');
  if (response.status === 429) throw new ApiError('limited', retryDelay(response.headers.get('retry-after')));

  const { token, expiresAt } = await jsonObject(response);
  if (typeof token !== 'string' || !/^[\w.\-~+/]+=*$/.test(token) || token.length > 4096 ||
      typeof expiresAt !== 'number' || !Number.isSafeInteger(expiresAt)) {
    throw new ApiError('unavailable');
  }
  if (expiresAt <= Date.now()) throw new ApiError('expired');

  return { token, expiresAt };
}

export async function loadSurpriseContent(session: AccessSession, signal: AbortSignal): Promise<SurpriseContent> {
  const response = await request('/api/content', {
    headers: { Authorization: `Bearer ${session.token}` },
    signal,
  });

  if (response.status === 401) throw new ApiError('expired');

  const data = await jsonObject(response);
  try {
    return parseSurpriseContent(data);
  } catch {
    throw new ApiError('unavailable');
  }
}
