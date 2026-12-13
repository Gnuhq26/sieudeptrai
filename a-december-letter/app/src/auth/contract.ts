export const PIN_LENGTH = 6;
export const SESSION_DURATION_MS = 60 * 60 * 1000;

export interface AccessSession {
  token: string;
  expiresAt: number;
}

export interface GateWelcome {
  heading: string;
  note: string;
}

export function isPin(value: string): boolean {
  return /^[0-9]{6}$/.test(value);
}
