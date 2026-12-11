import { render } from '@solidjs/web';
import { App } from './App.tsx';
import './styles/tokens.css';
import './styles/base.css';
import './styles/print.css';

// Vor dem Drucken alle aufklappbaren Bereiche öffnen.
window.addEventListener('beforeprint', () => {
  document.querySelectorAll('details').forEach((d) => (d.open = true));
});

const wurzel = document.getElementById('app');
if (wurzel) render(() => <App />, wurzel);
