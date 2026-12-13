import { ApiError, loadSurpriseContent, unlock } from '../auth/api';
import { isPin } from '../auth/contract';
import type { AccessSession } from '../auth/contract';
import { connectPinInput } from './pin-input';

type GateState = 'locked' | 'verifying' | 'loading-content' | 'retry-content' | 'unlocked';

const expired = 'Phiên mở quà đã hết hạn. Bạn nhập lại mã nhé.';

export function mountGate(root: HTMLElement, storyHost: HTMLElement): void {
  const form = root.querySelector<HTMLFormElement>('[data-form]')!;
  const invitation = root.querySelector<HTMLElement>('[data-invitation]')!;
  const submit = root.querySelector<HTMLButtonElement>('[data-submit]')!;
  const submitLabel = root.querySelector<HTMLElement>('[data-submit-label]')!;
  const submitHeart = root.querySelector<HTMLElement>('[data-submit-heart]')!;
  const status = root.querySelector<HTMLElement>('[data-status]')!;
  const retryActions = root.querySelector<HTMLElement>('[data-content-retry]')!;
  const retry = root.querySelector<HTMLButtonElement>('[data-retry]')!;
  const heading = root.querySelector<HTMLElement>('#gate-heading')!;
  let state: GateState = 'locked';
  let activeRequest: AbortController | undefined;
  let session: AccessSession | undefined;
  let expiryTimer: number | undefined;
  let disposeStory: (() => void) | undefined;

  const pin = connectPinInput(root.querySelector('[data-pin]')!, () => {
    if (state === 'locked') showStatus();
  });

  function showStatus(message = '', error = false): void {
    status.toggleAttribute('data-error', error);
    status.textContent = message;
  }

  function setState(next: GateState): void {
    state = next;
    root.dataset.state = next;
    const pending = next === 'verifying' || next === 'loading-content';
    const hideForm = next === 'unlocked' || next === 'retry-content';

    pin.input.readOnly = pending;
    submit.setAttribute('aria-disabled', String(pending));
    submitLabel.textContent = pending ? 'Đang mở món quà…' : 'Mở món quà';
    submitHeart.hidden = pending;
    invitation.hidden = hideForm;
    form.hidden = hideForm;
    form.setAttribute('aria-busy', String(pending));
    retryActions.hidden = next !== 'retry-content';
    root.hidden = next === 'unlocked';
  }

  function lock(message = '', focus = false): void {
    const request = activeRequest;
    activeRequest = undefined;
    session = undefined;
    request?.abort();
    window.clearTimeout(expiryTimer);
    disposeStory?.();
    disposeStory = undefined;
    pin.clear();
    setState('locked');
    showStatus(message);
    if (focus) heading.focus();
  }

  function currentSession(): AccessSession | undefined {
    if (session && Date.now() >= session.expiresAt) {
      lock(expired, state === 'unlocked' || state === 'retry-content');
    }
    return session;
  }

  function watchExpiry(access: AccessSession): void {
    expiryTimer = window.setTimeout(() => {
      if (currentSession() === access) watchExpiry(access);
    }, Math.max(0, Math.min(access.expiresAt - Date.now(), 2_147_483_647)));
  }

  function handleError(error: unknown): void {
    const failure = error instanceof ApiError ? error.kind : 'unavailable';

    if (failure === 'expired') {
      lock(expired, true);
      return;
    }

    if (session) {
      if (!currentSession()) return;
      setState('retry-content');
      showStatus('Chưa tải được món quà. Bạn thử tải lại nhé.', true);
      retry.focus();
      return;
    }

    pin.clear();
    setState('locked');
    if (failure === 'invalid') {
      pin.input.setAttribute('aria-invalid', 'true');
      showStatus('Mã mở quà chưa đúng. Bạn thử lại nhé.', true);
      pin.input.focus();
    } else if (failure === 'limited') {
      const seconds = error instanceof ApiError ? error.retryAfter : undefined;
      showStatus(seconds
        ? `Bạn đã thử nhiều lần. Vui lòng thử lại sau ${seconds} giây.`
        : 'Bạn đã thử nhiều lần. Vui lòng đợi một chút rồi thử lại.', true);
    } else if (failure === 'network') {
      showStatus('Chưa kết nối được. Bạn kiểm tra mạng rồi thử lại nhé.', true);
    } else {
      showStatus('Tạm thời chưa thể mở món quà. Bạn thử lại sau nhé.', true);
    }
  }

  async function open(code?: string): Promise<void> {
    const request = new AbortController();
    activeRequest = request;
    showStatus();

    try {
      if (code !== undefined) {
        setState('verifying');
        showStatus('Đang kiểm tra mã mở quà…');
        const access = await unlock(code, request.signal);
        if (activeRequest !== request) return;
        pin.clear();
        session = access;
        watchExpiry(access);
      }

      const access = currentSession();
      if (!access) return;

      setState('loading-content');
      showStatus('Đang tải món quà…');
      const content = await loadSurpriseContent(access, request.signal);
      if (activeRequest !== request || !currentSession()) return;

      const { mountStory } = await import('../story/story');
      if (activeRequest !== request || !currentSession()) return;
      disposeStory = mountStory(storyHost, content, {
        canInteract: () => Boolean(currentSession()),
        lock: () => lock('Món quà đã được khóa lại.', true),
      });
      setState('unlocked');
      showStatus();
      window.scrollTo(0, 0);
      storyHost.querySelector<HTMLElement>('h1')?.focus({ preventScroll: true });
    } catch (error) {
      if (activeRequest === request) handleError(error);
    } finally {
      if (activeRequest === request) activeRequest = undefined;
    }
  }

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    if (state !== 'locked' || activeRequest) return;

    if (!isPin(pin.input.value)) {
      pin.input.setAttribute('aria-invalid', 'true');
      showStatus('Bạn nhập đủ 6 chữ số nhé.', true);
      pin.input.focus();
      return;
    }
    void open(pin.input.value);
  });

  retry.addEventListener('click', () => {
    if (state === 'retry-content' && currentSession()) void open();
  });
  root.querySelector('[data-cancel]')?.addEventListener('click', () => lock('Món quà đã được khóa lại.', true));

  window.addEventListener('pagehide', () => lock());
  window.addEventListener('pageshow', (event) => {
    if (event.persisted) lock();
  });
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) currentSession();
  });

  pin.clear();
  setState('locked');
  submit.disabled = false;
  root.setAttribute('data-entrance', '');
}
