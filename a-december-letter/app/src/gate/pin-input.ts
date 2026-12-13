import { isPin, PIN_LENGTH } from '../auth/contract';

export function connectPinInput(root: HTMLElement, onEdit: () => void) {
  const input = root.querySelector('input')!;
  const slots = root.querySelectorAll<HTMLElement>('.pin__slots span');

  function paint(): void {
    const caret = Math.min(input.selectionStart ?? input.value.length, PIN_LENGTH - 1);

    for (const [index, slot] of slots.entries()) {
      slot.toggleAttribute('data-filled', index < input.value.length);
      slot.toggleAttribute('data-active', index === caret);
    }
  }

  function edited(): void {
    input.removeAttribute('aria-invalid');
    paint();
    onEdit();
  }

  input.addEventListener('input', () => {
    const value = input.value;
    const caret = input.selectionStart ?? value.length;
    const digits = value.replace(/[^0-9]/g, '').slice(0, PIN_LENGTH);

    if (value !== digits) {
      input.value = digits;
      const next = value.slice(0, caret).replace(/[^0-9]/g, '').length;
      input.setSelectionRange(next, next);
    }
    edited();
  });

  input.addEventListener('paste', (event) => {
    const text = event.clipboardData?.getData('text/plain');
    if (!text || input.readOnly) return;

    if (isPin(text)) {
      event.preventDefault();
      input.value = text;
      input.setSelectionRange(PIN_LENGTH, PIN_LENGTH);
      edited();
    } else if (/[^0-9]/.test(text) || text.length > PIN_LENGTH) {
      event.preventDefault();
    }
  });

  input.addEventListener('focus', paint);
  input.addEventListener('click', paint);
  input.addEventListener('select', paint);
  input.addEventListener('keyup', paint);
  paint();

  return {
    input,
    clear() {
      input.value = '';
      input.removeAttribute('aria-invalid');
      paint();
    },
  };
}
