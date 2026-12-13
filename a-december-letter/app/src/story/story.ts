import './story.css';
import parcel from './art/parcel.svg?url';
import boxBody from './art/box-body.svg?url';
import boxLid from './art/box-lid.svg?url';
import boxRibbon from './art/box-ribbon.svg?url';
import cake from './art/cake.svg?url';
import camera from './art/camera.svg?url';
import film from './art/film-roll.svg?url';
import bow from '../assets/bow.webp?url';
import flowers from '../assets/white-lilies.webp?url';
import lily from '../assets/single-lily.webp?url';
import sprig from '../assets/dried-flowers.webp?url';
import ribbon from '../assets/ribbon.webp?url';
import envelope from '../assets/envelope-closed.webp?url';
import type { SurpriseContent } from './content';
import { ALL_CANDLES, initialStory, reduceStory } from './state';
import type { Gift, Scene, StoryAction, StoryState } from './state';

const titles: Record<Scene, string> = {
  delivery: 'Special Delivery', unbox: 'Unbox Your Gift', wish: 'Make a Wish',
};

const gifts: Record<Gift, { title: string; description: string; asset: string }> = {
  cake: { title: 'Chiếc bánh', description: 'Ba ngọn nến đang chờ được thắp lên.', asset: cake },
  camera: { title: 'Máy ảnh', description: 'Một chiếc máy ảnh lấy liền.', asset: camera },
  film: { title: 'Cuộn phim', description: 'Một cuộn phim nhỏ trong hộp quà.', asset: film },
  letter: { title: 'Lá thư', description: 'Một lá thư được niêm bằng sáp.', asset: envelope },
};

const image = (src: string, className: string) => `<img class="${className}" src="${src}" alt="" draggable="false">`;
const actionButton = (action: StoryAction, label: string, primary = false, disabled = false) =>
  `<button type="button" class="${primary ? 'plate-button' : 'story-link'}" data-action="${action}" ${disabled ? 'disabled' : ''}>${label}</button>`;

function deliveryScene(state: StoryState) {
  return {
    art: `<div class="story-prop parcel" aria-hidden="true">
      ${image(sprig, 'parcel-sprig')}${image(parcel, 'prop-layer')}
      <span class="kraft-texture parcel-texture"></span>
      <span class="parcel-band parcel-band--across"></span><span class="parcel-band parcel-band--down"></span>
      ${image(bow, 'parcel-bow')}${image(lily, 'parcel-lily')}
      <span class="parcel-tag" lang="en">With care.</span>
      <span class="parcel-postmark" lang="en">DECEMBER<br>EXPRESS</span>
    </div>`,
    details: `<div class="waybill">
      <header class="waybill-head"><span aria-hidden="true" class="waybill-mark">✦</span>
        <div><h2 lang="en">December Express</h2><p lang="en">A Special Delivery</p></div>
        <span class="waybill-stamp" lang="en" aria-hidden="true"><span data-stamp-day></span><br>DEC</span>
      </header>
      <dl class="waybill-fields">
        <div class="waybill-wide"><dt>Mã vận đơn</dt><dd data-field="trackingCode"></dd></div>
        <div><dt>Gửi từ</dt><dd data-field="sender"></dd></div><div><dt>Gửi đến</dt><dd data-field="recipient"></dd></div>
        <div><dt>Hàng hóa</dt><dd data-field="goods"></dd></div><div><dt>Phí giao</dt><dd data-field="fee"></dd></div>
      </dl>
      <p class="waybill-note" data-field="note" hidden></p>
      ${state.delivered ? '<div class="delivered-stamp" lang="en">DELIVERED <span aria-hidden="true">♡</span></div>' : ''}
    </div>`,
    actions: state.delivered
      ? `<p class="story-status" role="status">Bưu kiện đã giao đến em.</p>${actionButton('next', 'Mở bưu kiện →', true)}`
      : actionButton('receive', 'Nhận bưu kiện này ♡', true),
  };
}

function unboxScene(state: StoryState, effect: string) {
  const open = state.box === 'open';
  const untiedNow = effect === 'untie';
  const selected = state.selectedGift && gifts[state.selectedGift];
  const tokens = open ? (Object.entries(gifts) as [Gift, (typeof gifts)[Gift]][]).map(([id, gift]) => `
    <button type="button" class="gift-token gift-token--${id}" data-action="pick-${id}" aria-pressed="${state.selectedGift === id}">
      ${image(gift.asset, 'gift-image')}<span>${gift.title}</span>
    </button>`).join('') : '';
  return {
    art: `<div class="story-prop gift-box" data-box="${state.box}">
      ${image(sprig, 'box-sprig')}${image(boxBody, 'prop-layer box-tray')}
      ${image(boxLid, 'prop-layer box-lid')}<span class="kraft-texture box-texture"></span>
      ${tokens}
      ${state.box === 'tied' || untiedNow
        ? `<div class="prop-layer box-ribbon" aria-hidden="true">${image(boxRibbon, 'prop-layer')}${image(bow, 'box-bow')}</div>` : ''}
    </div>`,
    details: open
      ? `<div class="gift-note" role="status"><p>${selected ? selected.title : 'Bốn món quà nhỏ'}</p>
        <span>${selected ? selected.description : 'Chạm vào từng món để xem gần hơn.'}</span></div>`
      : `<p class="story-instruction">${state.box === 'tied'
        ? 'Tháo chiếc nơ để bắt đầu nhé.'
        : 'Chiếc nơ đã được tháo. Mở nắp hộp nào.'}</p>`,
    actions: `${actionButton(open ? 'next' : state.box === 'tied' ? 'untie' : 'open-box',
      open ? 'Đến bánh sinh nhật →' : state.box === 'tied' ? 'Tháo nơ ♡' : 'Mở nắp hộp ♡', true)}
      <div class="story-secondary">${actionButton('back', '← Quay lại')}${open ? '' : actionButton('skip', 'Bỏ qua nghi thức mở hộp')}</div>`,
  };
}

function wishScene(state: StoryState, effect: string) {
  const ready = state.candles === ALL_CANDLES;
  const candles = [1, 2, 3].map((number, i) => {
    const lit = Boolean(state.candles & (1 << i));
    const interior = `<span class="candle-wick"></span><span class="candle-wax"></span>
      ${lit ? '<span class="candle-flame"></span>' : ''}`;
    return state.celebrated
      ? `<span class="candle candle--${number}" aria-hidden="true">${interior}</span>`
      : `<button type="button" class="candle candle--${number}" data-action="light-${number}"
          aria-label="Nến ${number}" aria-pressed="${lit}">${interior}</button>`;
  }).join('');
  return {
    art: `<div class="story-prop cake-scene">
      <span class="cake-halo" aria-hidden="true"></span>${image(cake, 'prop-layer cake-img')}${candles}
      ${effect === 'blow' ? '<span class="confetti" aria-hidden="true"></span>' : ''}
    </div>`,
    details: state.celebrated
      ? '<div class="wish-card" data-greeting><h2 lang="en" tabindex="-1">Happy Birthday! ♡</h2></div>'
      : `<p class="story-instruction" role="status">${ready
        ? 'Nhắm mắt và ước một điều nhé.'
        : 'Chạm vào ba ngọn nến để thắp sáng.'}</p>`,
    actions: `${state.celebrated ? '' : actionButton('blow', 'Thổi nến ♡', true, !ready)}
      <div class="story-secondary">${actionButton('back', '← Quay lại')}
      ${state.celebrated ? actionButton('replay', 'Thắp nến lại') : actionButton('skip', 'Bỏ qua nghi thức thổi nến')}</div>`,
  };
}

function populateContent(host: HTMLElement, content: SurpriseContent, state: StoryState): void {
  function set(selector: string, value: string): void {
    const target = host.querySelector<HTMLElement>(selector);
    if (target) target.textContent = value;
  }
  if (state.scene === 'delivery') {
    const { delivery, gateWelcome } = content;
    const fields = {
      trackingCode: delivery.trackingCode,
      sender: `${delivery.sender} · ${delivery.origin}`,
      recipient: `${delivery.recipient} · ${delivery.destination}`,
      goods: delivery.goods,
      fee: delivery.fee,
      note: delivery.note ?? '',
    };
    for (const [field, value] of Object.entries(fields)) set(`[data-field="${field}"]`, value);
    set('[data-stamp-day]', content.birthday.date.slice(-2));
    const note = host.querySelector<HTMLElement>('[data-field="note"]');
    if (note) note.hidden = !delivery.note;
    if (gateWelcome) {
      set('[data-welcome-heading]', gateWelcome.heading);
      set('[data-welcome-note]', gateWelcome.note);
    }
  }
  if (state.scene !== 'wish') return;
  const date = host.querySelector<HTMLTimeElement>('time');
  const [year, month, day] = content.birthday.date.split('-');
  if (date) {
    date.dateTime = content.birthday.date;
    date.textContent = `${day} · ${month} · ${year}`;
  }
  const greeting = host.querySelector('[data-greeting]');
  for (const message of content.birthday.greeting) {
    if (!greeting) break;
    const paragraph = document.createElement('p');
    paragraph.textContent = message;
    greeting.append(paragraph);
  }
}

export function mountStory(
  host: HTMLElement,
  content: SurpriseContent,
  callbacks: { canInteract: () => boolean; lock: () => void },
): () => void {
  let state = initialStory;

  function render(effect: string): void {
    const view = state.scene === 'delivery' ? deliveryScene(state)
      : state.scene === 'unbox' ? unboxScene(state, effect) : wishScene(state, effect);
    const chapter = state.scene === 'wish' ? 2 : 1;
    host.dataset.scene = state.scene;
    host.dataset.effect = effect;
    host.dataset.tone = state.scene === 'wish' && state.candles === ALL_CANDLES ? 'candlelight' : 'paper';
    host.innerHTML = `
      <header class="story-masthead"><span class="story-brand" lang="en">A December Letter</span>
        <span class="story-masthead-ornament" aria-hidden="true">✦</span>
        <button type="button" class="story-link story-lock" data-story-lock>Khóa lại</button></header>
      <div class="story-spread">
        <div class="story-heading">
          ${state.scene === 'wish' ? '<time class="story-date"></time>' : ''}
          <h1 id="story-heading" lang="en" tabindex="-1">${titles[state.scene]}</h1>
          ${state.scene === 'delivery' && content.gateWelcome
            ? '<p class="story-welcome"><strong data-welcome-heading></strong><br><span data-welcome-note></span></p>'
            : ''}
        </div>
        <div class="story-art">${view.art}</div>
        <div class="story-details">${view.details}</div>
        <div class="story-actions">${view.actions}</div>
      </div>
      <div class="story-progress" role="img" aria-label="Chương ${chapter} trên 6">
        ${Array.from({ length: 6 }, (_, i) => `<span aria-hidden="true" class="${i + 1 === chapter ? 'current' : ''}"></span>`).join('')}
      </div>
      ${image(flowers, 'story-corner')}${image(ribbon, 'story-edge-ribbon')}`;
    populateContent(host, content, state);
  }

  function onClick(event: MouseEvent): void {
    const target = event.target;
    if (!(target instanceof Element) || !callbacks.canInteract()) return;
    const button = target.closest<HTMLButtonElement>('button');
    if (!button || !host.contains(button) || button.disabled || event.detail > 1) return;
    if (button.hasAttribute('data-story-lock')) {
      callbacks.lock();
      return;
    }
    const action = button.dataset.action as StoryAction | undefined;
    if (!action) return;
    const next = reduceStory(state, action);
    if (next === state) return;
    const sceneChanged = state.scene !== next.scene;
    state = next;
    render(sceneChanged ? 'enter' : action);
    if (sceneChanged) window.scrollTo(0, 0);

    const focus = sceneChanged ? 'h1'
      : ['receive', 'open-box', 'skip', 'untie'].includes(action) ? '.story-actions .plate-button:not(:disabled), [data-greeting] h2'
      : action === 'blow' ? '[data-greeting] h2'
      : action === 'replay' ? '[data-action="light-1"]'
      : `[data-action="${action}"]`;
    host.querySelector<HTMLElement>(focus)?.focus({ preventScroll: sceneChanged });
  }

  function preventKeyRepeat(event: KeyboardEvent): void {
    if (event.repeat && (event.key === 'Enter' || event.key === ' ') &&
        event.target instanceof HTMLButtonElement) event.preventDefault();
  }

  render('enter');
  host.hidden = false;
  host.addEventListener('click', onClick);
  host.addEventListener('keydown', preventKeyRepeat);
  return () => {
    host.removeEventListener('click', onClick);
    host.removeEventListener('keydown', preventKeyRepeat);
    host.hidden = true;
    host.replaceChildren();
    delete host.dataset.scene;
    delete host.dataset.effect;
    delete host.dataset.tone;
  };
}
