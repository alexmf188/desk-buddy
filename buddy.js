const get = id => document.getElementById(id);
const main = document.querySelector('main');
const time = document.querySelector('time');
const start = get('start');
const sound = get('sound');
const demo = get('demo');
const labels = {
  idle: ['Listo para empezar', 'Iniciar concentración'],
  running: ['En concentración', 'Pausar'],
  paused: ['En pausa', 'Continuar'],
  done: ['¡Sesión completada!', 'Nueva sesión']
};
let minutes = 25, remaining = minutes * 60000, deadline, interval, greeting, audio;
let state = 'idle';

function showTime() {
  const seconds = Math.ceil(remaining / 1000);
  const two = n => String(n).padStart(2, '0');
  time.textContent = two(Math.floor(seconds / 60)) + ':' + two(seconds % 60);
  time.dateTime = 'PT' + seconds + 'S';
  document.title = time.textContent + ' · Desk Buddy';
}

function render(next) {
  state = main.dataset.state = next;
  main.classList.remove('greet');
  get('status').textContent = labels[state][0];
  start.querySelector('span').textContent = labels[state][1];
  demo.disabled = state === 'running' || state === 'paused';
  get('minus').disabled = demo.disabled || minutes === 1;
  get('plus').disabled = demo.disabled || minutes === 99;
  showTime();
}

function chime(notes) {
  if (sound.ariaPressed !== 'true') return;
  notes.forEach((hz, index) => {
    const at = audio.currentTime + index * .16;
    const oscillator = audio.createOscillator(), gain = audio.createGain();
    oscillator.frequency.value = hz;
    gain.gain.setValueAtTime(0, at);
    gain.gain.linearRampToValueAtTime(.09, at + .015);
    gain.gain.exponentialRampToValueAtTime(.0001, at + .45);
    oscillator.connect(gain).connect(audio.destination);
    oscillator.start(at);
    oscillator.stop(at + .46);
  });
}

sound.onclick = async () => {
  if (sound.ariaPressed === 'true') {
    sound.ariaPressed = 'false';
    return;
  }
  try {
    audio ??= new AudioContext();
    await audio.resume();
    sound.ariaPressed = 'true';
    chime([659, 880]);
  } catch {
    get('status').textContent = 'Sonido no disponible en este navegador';
  }
};

function tick() {
  const before = Math.ceil(remaining / 1000);
  remaining = Math.max(0, deadline - Date.now());
  if (!remaining) {
    clearInterval(interval);
    render('done');
    chime([523, 659, 784, 1047]);
  } else if (before !== Math.ceil(remaining / 1000)) showTime();
}

function begin(duration) {
  remaining = duration;
  deadline = Date.now() + remaining;
  render('running');
  interval = setInterval(tick, 150);
  chime([523]);
}

function reset() {
  clearInterval(interval);
  remaining = minutes * 60000;
  render('idle');
}

start.onclick = () => {
  if (state === 'running') {
    clearInterval(interval);
    tick();
    if (remaining) render('paused');
  } else begin(state === 'paused' ? remaining : minutes * 60000);
};
demo.onclick = () => begin(10000);
get('minus').onclick = () => { minutes--; reset(); };
get('plus').onclick = () => { minutes++; reset(); };
get('reset').onclick = reset;
document.addEventListener('visibilitychange', () => {
  if (state === 'running') tick();
});

get('pet').onclick = () => {
  clearTimeout(greeting);
  main.classList.add('greet');
  greeting = setTimeout(() => main.classList.remove('greet'), 1450);
  chime([784, 988]);
};
const face = get('face');
const screenArea = document.querySelector('.screen');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
document.addEventListener('pointermove', event => {
  if (reduced.matches) return;
  const box = screenArea.getBoundingClientRect();
  const dx = event.clientX - box.left - box.width / 2;
  const dy = event.clientY - box.top - box.height / 2;
  const scale = Math.max(140, Math.hypot(dx, dy));
  face.style.transform = 'translate(' + 22 * dx / scale + 'px,' + 15 * dy / scale + 'px)';
});
document.documentElement.onpointerleave = () => face.style.transform = '';
render('idle');
