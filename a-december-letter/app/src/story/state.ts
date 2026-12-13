export type Scene = 'delivery' | 'unbox' | 'wish';
export type Gift = 'cake' | 'camera' | 'film' | 'letter';
export type StoryAction = 'receive' | 'next' | 'back' | 'untie' | 'open-box' | 'skip' | 'blow' | 'replay'
  | `pick-${Gift}` | 'light-1' | 'light-2' | 'light-3';

export interface StoryState {
  readonly scene: Scene;
  readonly delivered: boolean;
  readonly box: 'tied' | 'untied' | 'open';
  readonly selectedGift: Gift | null;
  readonly candles: number;
  readonly celebrated: boolean;
}

export const ALL_CANDLES = 0b111;
export const initialStory: StoryState = {
  scene: 'delivery', delivered: false, box: 'tied', selectedGift: null, candles: 0, celebrated: false,
};

export function reduceStory(state: StoryState, action: StoryAction): StoryState {
  const { scene, box, candles, celebrated } = state;
  switch (action) {
    case 'receive':
      return scene === 'delivery' && !state.delivered ? { ...state, delivered: true } : state;
    case 'next':
      if (scene === 'delivery' && state.delivered) return { ...state, scene: 'unbox' };
      if (scene === 'unbox' && box === 'open') return { ...state, scene: 'wish' };
      return state;
    case 'back':
      if (scene === 'wish') return { ...state, scene: 'unbox' };
      if (scene === 'unbox') return { ...state, scene: 'delivery' };
      return state;
    case 'untie':
      return scene === 'unbox' && box === 'tied' ? { ...state, box: 'untied' } : state;
    case 'open-box':
      return scene === 'unbox' && box === 'untied' ? { ...state, box: 'open' } : state;
    case 'pick-cake':
    case 'pick-camera':
    case 'pick-film':
    case 'pick-letter': {
      const gift = action.slice(5) as Gift;
      return scene === 'unbox' && box === 'open' && state.selectedGift !== gift
        ? { ...state, selectedGift: gift } : state;
    }
    case 'light-1':
    case 'light-2':
    case 'light-3': {
      const lit = candles | (1 << (Number(action.at(-1)) - 1));
      return scene === 'wish' && !celebrated && candles !== lit ? { ...state, candles: lit } : state;
    }
    case 'skip':
      if (scene === 'unbox' && box !== 'open') return { ...state, box: 'open' };
      if (scene === 'wish' && !celebrated) return { ...state, celebrated: true, candles: 0 };
      return state;
    case 'blow':
      return scene === 'wish' && candles === ALL_CANDLES && !celebrated
        ? { ...state, celebrated: true, candles: 0 } : state;
    case 'replay':
      return scene === 'wish' && celebrated ? { ...state, celebrated: false, candles: 0 } : state;
    default:
      return state;
  }
}
