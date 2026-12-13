import '@fontsource/cormorant-garamond/latin-500-italic.css';
import '@fontsource/cormorant-garamond/latin-600.css';
import '@fontsource/cormorant-garamond/vietnamese-600.css';
import '@fontsource/lora/latin-400.css';
import '@fontsource/lora/vietnamese-400.css';
import '@fontsource/lora/latin-400-italic.css';
import '@fontsource/lora/vietnamese-400-italic.css';
import './styles/tokens.css';
import './styles/gate.css';
import { mountGate } from './gate/gate';

const gate = document.querySelector<HTMLElement>('[data-gate]');
const story = document.querySelector<HTMLElement>('[data-story]');
if (gate && story) mountGate(gate, story);
