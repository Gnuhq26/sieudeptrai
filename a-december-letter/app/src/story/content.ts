import type { GateWelcome } from '../auth/contract';

export interface Delivery {
  trackingCode: string;
  sender: string;
  recipient: string;
  origin: string;
  destination: string;
  goods: string;
  fee: string;
  note?: string;
}

export interface SurpriseContent {
  version: 2;
  gateWelcome?: GateWelcome;
  delivery: Delivery;
  birthday: { date: '2026-12-25'; greeting: string[] };
}

function record(value: unknown): Record<string, unknown> {
  if (!value || typeof value !== 'object' || Array.isArray(value)) throw new Error('Expected content object');
  return value as Record<string, unknown>;
}

function line(value: unknown, maxLength = 200): string {
  if (typeof value !== 'string' || !value.trim() || value.length > maxLength) throw new Error('Invalid content text');
  return value.trim();
}

export function parseSurpriseContent(value: unknown): SurpriseContent {
  const manifest = record(value);
  if (manifest.version !== 2) throw new Error('Unsupported content version');
  const source = record(manifest.delivery);
  const birthday = record(manifest.birthday);
  const date = birthday.date;
  if (date !== '2026-12-25' || !Array.isArray(birthday.greeting) ||
      birthday.greeting.length < 1 || birthday.greeting.length > 6) throw new Error('Invalid birthday content');
  const welcome = manifest.gateWelcome == null ? undefined : record(manifest.gateWelcome);

  return {
    version: 2,
    gateWelcome: welcome && { heading: line(welcome.heading), note: line(welcome.note, 400) },
    delivery: {
      trackingCode: line(source.trackingCode, 40),
      sender: line(source.sender),
      recipient: line(source.recipient),
      origin: line(source.origin),
      destination: line(source.destination),
      goods: line(source.goods),
      fee: line(source.fee),
      note: source.note == null ? undefined : line(source.note, 400),
    },
    birthday: { date, greeting: birthday.greeting.map((paragraph) => line(paragraph, 600)) },
  };
}
