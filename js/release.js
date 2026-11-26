// Release page demos. The HTML is each demo's end state, so it reads fine without JS.
import { runDemo } from './demo.js';

const pop = (node) => {
  node.classList.remove('is-new');
  void node.offsetWidth;
  node.classList.add('is-new');
};

// Demo: fields fill in, then the note shows up as a row.
{
  const frame = document.querySelector('[data-demo="fields"]');
  const author = frame.querySelector('[data-author]');
  const caret = frame.querySelector('[data-caret]');
  const status = frame.querySelector('[data-status]');
  const rating = frame.querySelector('[data-rating]');
  const row = frame.querySelector('[data-row]');
  runDemo(frame, async ({ wait, type }) => {
    author.textContent = '';
    status.textContent = '—';
    status.className = '';
    rating.textContent = '—';
    row.hidden = true;
    row.classList.remove('is-new');
    caret.hidden = true;
    await wait(900);
    caret.hidden = false;
    await type(author, 'Susanna Clarke', 70);
    caret.hidden = true;
    await wait(500);
    status.textContent = 'Finished';
    status.className = 'opt opt-green';
    pop(status);
    await wait(600);
    rating.textContent = '5';
    await wait(700);
    row.hidden = false;
    pop(row);
    await wait(3600);
  });
}

// Demo: an agent's calls arrive one by one and the new note fills in.
{
  const frame = document.querySelector('[data-demo="agents"]');
  const steps = [...frame.querySelectorAll('[data-step]')];
  const lines = [...frame.querySelectorAll('[data-lines] li')];
  const note = frame.querySelector('.pane-b');
  runDemo(frame, async ({ wait }) => {
    steps.forEach((s) => { s.hidden = true; });
    lines.forEach((l) => { l.hidden = true; });
    note.style.opacity = '0.35';
    await wait(800);
    for (const step of steps) {
      step.hidden = false;
      pop(step);
      await wait(1100);
    }
    note.style.opacity = '';
    for (const line of lines) {
      line.hidden = false;
      pop(line);
      await wait(450);
    }
    await wait(3600);
  });
}
