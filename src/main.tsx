import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { gsap } from 'gsap';
import { Draggable } from 'gsap/Draggable';
import { useGSAP } from '@gsap/react';
import '@fontsource-variable/georama/wght.css';
import '@fontsource-variable/georama/wght-italic.css';
import '@fontsource-variable/roboto-mono/wght.css';
import '@fontsource-variable/inter/wght.css';
import './store/theme';
import './index.css';
import App from './App';

gsap.registerPlugin(Draggable, useGSAP);

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
