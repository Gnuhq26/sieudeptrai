import { randomUUID } from 'node:crypto';
import type { IncomingMessage, ServerResponse } from 'node:http';
import type { Plugin } from 'vite';
import { isPin, SESSION_DURATION_MS } from '../app/src/auth/contract.ts';
import type { AccessSession, GateWelcome } from '../app/src/auth/contract.ts';
import type { SurpriseContent } from '../app/src/story/content.ts';

export const DEVELOPMENT_PIN = '042025';
export const DEVELOPMENT_TOKEN_PREFIX = 'development-only-mock-auth-';
export const DEVELOPMENT_GATE_WELCOME = {
  heading: 'Đúng là em rồi.',
  note: 'Anh đợi em nãy giờ đấy :)))',
} satisfies GateWelcome;

export const DEVELOPMENT_SURPRISE = {
  version: 2,
  gateWelcome: DEVELOPMENT_GATE_WELCOME,
  delivery: {
    trackingCode: 'DEMO-25122026',
    sender: 'Người gửi mẫu',
    recipient: 'Người nhận mẫu',
    origin: 'Nhật Bản',
    destination: 'Việt Nam',
    goods: 'Vài thứ bí mật',
    fee: '01 nụ cười',
    note: 'Vận đơn minh họa cho bản duyệt nội bộ.',
  },
  birthday: {
    date: '2026-12-25',
    greeting: ['Lời chúc mẫu cho bản duyệt. Chúc mừng sinh nhật!'],
  },
} satisfies SurpriseContent;

function send(response: ServerResponse, status: number, body: object): void {
  response.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'private, no-store',
    'X-Content-Type-Options': 'nosniff',
  });
  response.end(JSON.stringify(body));
}

async function readPin(request: IncomingMessage): Promise<unknown> {
  if (request.headers['content-type']?.split(';', 1)[0] !== 'application/json') return undefined;
  const chunks: Buffer[] = [];
  let bytes = 0;

  try {
    for await (const chunk of request.iterator({ destroyOnReturn: false })) {
      bytes += chunk.length;
      if (bytes > 1024) {
        request.resume();
        return undefined;
      }
      chunks.push(chunk);
    }
    return JSON.parse(Buffer.concat(chunks).toString('utf8'))?.pin;
  } catch {
    return undefined;
  }
}

export function mockAuth(): Plugin {
  const sessions = new Map<string, number>();

  async function handle(request: IncomingMessage, response: ServerResponse): Promise<void> {
    const { method, url, headers } = request;
    if (headers.origin && headers.origin !== `http://${headers.host}`) {
      send(response, 403, { error: 'origin' });
      return;
    }

    if (url === '/api/unlock' && method === 'POST') {
      const pin = await readPin(request);
      if (typeof pin !== 'string' || !isPin(pin)) {
        send(response, 400, { error: 'invalid' });
        return;
      }
      if (pin !== DEVELOPMENT_PIN) {
        send(response, 401, { error: 'invalid' });
        return;
      }

      const now = Date.now();
      for (const [token, expiresAt] of sessions) {
        if (expiresAt <= now) sessions.delete(token);
      }
      const access: AccessSession = {
        token: DEVELOPMENT_TOKEN_PREFIX + randomUUID(),
        expiresAt: now + SESSION_DURATION_MS,
      };
      sessions.set(access.token, access.expiresAt);
      send(response, 200, access);
      return;
    }

    if (url === '/api/content' && method === 'GET') {
      const token = headers.authorization?.match(/^Bearer (\S+)$/)?.[1];
      const expiresAt = token && sessions.get(token);
      if (!expiresAt || expiresAt <= Date.now()) {
        send(response, 401, { error: 'unauthorized' });
        return;
      }
      send(response, 200, DEVELOPMENT_SURPRISE);
      return;
    }

    const allowedMethod = url === '/api/unlock' ? 'POST' : url === '/api/content' ? 'GET' : undefined;
    if (allowedMethod) response.setHeader('Allow', allowedMethod);
    send(response, allowedMethod ? 405 : 404, { error: 'unavailable' });
  }

  return {
    name: 'development-only-mock-auth',
    apply: 'serve',
    configureServer(server) {
      server.middlewares.use((request, response, next) => {
        if (!request.url?.startsWith('/api/')) {
          next();
          return;
        }
        void handle(request, response).catch(() => {
          if (!response.headersSent && !response.destroyed) send(response, 503, { error: 'unavailable' });
        });
      });
    },
  };
}
