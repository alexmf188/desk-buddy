const get = id => document.getElementById(id);
const main = document.querySelector('main');
const root = document.documentElement;
const time = document.querySelector('time');
const start = get('start');
const sound = get('sound');
const demo = get('demo');
const face = get('face');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const storageKey = 'desk-buddy.v1';
const palettes = {
  shellColor: {Marfil:'#f7f2ef', Lavanda:'#c7b5fb', Menta:'#a6e2d3', Melocotón:'#ffc4a4'},
  eyeColor: {Menta:'#92ffed', Celeste:'#86cdff', Rosa:'#ffacd8', Ámbar:'#ffda86'}
};
const defaults = {work:25, short:5, long:15, auto:true, dark:false, sound:false, alerts:false,
  nickname:'', shellColor:'Marfil', eyeColor:'Menta', model:'auto', badge:''};
let prefs = {...defaults};
let timer = {phase:'work', state:'idle', remaining:1500000, deadline:0, completed:0};
let audio, reaction, reactionTimeout;
const active = () => ['running','paused','ready'].includes(timer.state);
const resting = () => ['short','long'].includes(timer.phase);
const validMinutes = n => Number.isInteger(n) && n >= 1 && n <= 99;
const buddy = () => prefs.nickname.trim() || 'Buddy';

function save() {
  try {
    localStorage.setItem(storageKey, JSON.stringify({prefs,timer,activity}));
  } catch {
    get('saved').textContent = 'El navegador no permite guardar los cambios.';
  }
}

function restore() {
  try {
    const data = JSON.parse(localStorage.getItem(storageKey));
    if (!data) return;
    restoreActivity(data.activity);
    for (const [key,value] of Object.entries(defaults)) {
      const candidate = data.prefs?.[key];
      if (typeof candidate !== typeof value) continue;
      if (typeof value === 'number' && !validMinutes(candidate)) continue;
      if (palettes[key] && !Object.hasOwn(palettes[key],candidate)) continue;
      prefs[key] = candidate;
    }
    const t = data.timer;
    if (t && ['work','short','long','demo'].includes(t.phase) &&
        ['idle','running','paused','ready','done'].includes(t.state) &&
        Number.isFinite(t.remaining) && t.remaining >= 0 && t.remaining <= 5940000 &&
        Number.isFinite(t.deadline) && Number.isSafeInteger(t.completed) && t.completed >= 0) timer = t;
  } catch {
    get('saved').textContent = 'No se pudo recuperar la sesión anterior.';
  }
}

function showTime() {
  const seconds = Math.ceil(timer.remaining / 1000);
  const two = n => String(n).padStart(2, '0');
  time.textContent = two(Math.floor(seconds / 60)) + ':' + two(seconds % 60);
  time.dateTime = 'PT' + seconds + 'S';
  document.title = time.textContent + ' · ' + (resting() ? 'Descanso' : 'Desk Buddy');
}

function expression() {
  const mood = reaction || (timer.state === 'done' ? 'happy' :
    resting() ? 'sleep' : timer.state === 'paused' ? 'tired' :
    timer.state === 'running' ? 'focus' : 'idle');
  main.dataset.mood = mood;
  if (mood === 'sleep') face.style.transform = '';
}

function react(mood, duration = 1450) {
  clearTimeout(reactionTimeout);
  reaction = mood;
  expression();
  reactionTimeout = setTimeout(() => { reaction = null; render(); }, duration);
}

function render() {
  const {state,phase,completed} = timer;
  const rest = resting();
  const label = phase === 'long' ? 'Descanso largo' : 'Descanso corto';
  main.dataset.state = state;
  const status = {
    idle: prefs.nickname.trim() ? buddy() + ' te acompaña' : 'Listo para empezar',
    running: rest ? label : phase === 'demo' ? 'Prueba rápida' : 'En concentración',
    ready: '¡Buen trabajo! ' + label,
    paused: rest ? label + ' en pausa' : 'En pausa',
    done: phase === 'demo' ? '¡Prueba completada!' : '¡A por otra sesión!'
  };
  get('status').textContent = status[state];
  start.querySelector('span').textContent = {
    idle:'Iniciar concentración', running:'Pausar', paused:'Continuar',
    ready:'Iniciar descanso', done:'Nueva sesión'
  }[state];
  get('skip').hidden = !rest;
  demo.hidden = rest;
  demo.disabled = active();
  get('minus').disabled = active() || prefs.work === 1;
  get('plus').disabled = active() || prefs.work === 99;
  get('hint').textContent = active() ? 'Los cambios se aplican al siguiente bloque.' : 'De 1 a 99 minutos.';
  const count = rest && phase === 'long' ? 4 : completed % 4;
  const cycle = get('cycle');
  cycle.ariaLabel = cycle.title = count + ' de 4 sesiones completadas en este ciclo';
  Array.from(cycle.children).forEach((dot,i) => {
    dot.className = i < count ? 'complete' : i === count && !rest && phase === 'work' ? 'current' : '';
  });
  expression();
  showTime();
}

function update() {
  reaction = null;
  clearTimeout(reactionTimeout);
  render();
  renderActivity();
  save();
}

function reset() {
  Object.assign(timer, {phase:'work',state:'idle',remaining:prefs.work*60000,deadline:0});
  update();
}

function begin(phase, duration) {
  if (phase === 'work' && timer.state !== 'paused') {
    timer.minutes = duration/60000;
    timer.taskId = activity.selected;
  }
  Object.assign(timer, {phase, state:'running', remaining:duration, deadline:Date.now()+duration});
  update();
  chime([523]);
}

function tick() {
  if (timer.state !== 'running') return;
  const now = Date.now();
  const before = Math.ceil(timer.remaining/1000);
  timer.remaining = Math.max(0,timer.deadline-now);
  if (timer.remaining) {
    if (before !== Math.ceil(timer.remaining/1000)) showTime();
    return;
  }
  // Anchor the break to the original deadline, even after a suspended tab.
  const finished = timer.phase;
  const previousLevel = finished === 'work' ? progressData().level : null;
  if (finished === 'work') {
    recordSession(timer.deadline);
    timer.completed++;
    timer.phase = timer.completed % 4 ? 'short' : 'long';
    timer.remaining = prefs[timer.phase]*60000;
    timer.state = prefs.auto ? 'running' : 'ready';
    if (prefs.auto) {
      timer.deadline += timer.remaining;
      timer.remaining = Math.max(0,timer.deadline-now);
    }
  }
  if (!timer.remaining) {
    if (resting()) timer.phase = 'work';
    timer.state = 'done';
  }
  update();
  if (finished !== 'demo') notifyPhase(finished);
  if (resting()) {
    react('happy',1800);
    const level = progressData().level;
    get('status').textContent = level > previousLevel
      ? '¡Nivel '+(level+1)+'! Nuevo modelo: '+models[level].name
      : '¡Buen trabajo! +'+timer.minutes+' XP';
  }
  chime([523,659,784,1047]);
}

start.onclick = () => {
  if (timer.state === 'running') {
    const phase = timer.phase;
    tick();
    if (timer.state !== 'running' || phase !== timer.phase) return;
    timer.state = 'paused';
    update();
  } else if (active()) begin(timer.phase,timer.remaining);
  else begin('work',prefs.work*60000);
};
demo.onclick = () => begin('demo',10000);
get('skip').onclick = get('reset').onclick = reset;
setInterval(tick,250);
document.addEventListener('visibilitychange',tick);

function personalize() {
  root.classList.toggle('dark',prefs.dark);
  document.querySelector('meta[name=theme-color]').content = prefs.dark ? '#1c192d' : '#efeaff';
  get('growthTitle').textContent = 'Evolución de '+buddy();
  const shell = palettes.shellColor[prefs.shellColor];
  root.style.setProperty('--shell',shell);
  root.style.setProperty('--shell-light','color-mix(in srgb,'+shell+' 54%,white)');
  root.style.setProperty('--shell-edge','color-mix(in srgb,'+shell+' 70%,#b4aedf)');
  root.style.setProperty('--eye',palettes.eyeColor[prefs.eyeColor]);
  for (const id of Object.keys(palettes)) {
    for (const button of get(id).children) button.ariaPressed = String(button.title === prefs[id]);
  }
  get('pet').ariaLabel = get('pet').title = 'Saludar a '+buddy();
  get('screen').ariaLabel = get('screen').title = 'Acariciar a '+buddy();
  sound.ariaPressed = String(prefs.sound);
}

function configure() {
  for (const id of ['work','short','long']) {
    const field = get(id);
    field.value = prefs[id];
    field.onchange = () => {
      if (validMinutes(field.valueAsNumber)) prefs[id] = field.valueAsNumber;
      field.value = prefs[id];
      if (!active() && id === 'work') reset();
      else save();
    };
    field.onkeydown = e => { if (e.key === 'Enter') field.blur(); };
  }
  for (const [id,delta] of [['minus',-1],['plus',1]]) {
    get(id).onclick = () => {
      get('work').value = prefs.work + delta;
      get('work').onchange();
    };
  }
  for (const id of ['dark','auto']) {
    get(id).checked = prefs[id];
    get(id).onchange = e => { prefs[id] = e.target.checked; personalize(); save(); };
  }
  get('nickname').value = prefs.nickname;
  get('nickname').oninput = e => { prefs.nickname = e.target.value; personalize(); render(); save(); };
  for (const [id,colors] of Object.entries(palettes)) {
    for (const [name,color] of Object.entries(colors)) {
      const button = document.createElement('button');
      button.className = 'swatch';
      button.title = button.ariaLabel = name;
      button.style.setProperty('--sample',color);
      button.onclick = () => { prefs[id] = name; personalize(); save(); };
      get(id).append(button);
    }
  }
  personalize();
}
function chime(notes) {
  if (!prefs.sound || !audio) return;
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


function unlockAudio() {
  if (!prefs.sound) return;
  try {
    audio ??= new AudioContext();
    if (audio.state === 'suspended') audio.resume().catch(disableSound);
  } catch { disableSound(); }
}
function disableSound() {
  prefs.sound = false;
  personalize();
  save();
  get('status').textContent = 'Sonido no disponible en este navegador';
}
document.addEventListener('click',unlockAudio,true);
sound.onclick = () => {
  prefs.sound = !prefs.sound;
  personalize();
  save();
  if (prefs.sound) { unlockAudio(); chime([659,880]); }
};
get('pet').onclick = () => { react('happy'); chime([784,988]); };
get('antenna').onclick = () => { react('surprise'); chime([988,784]); };
get('screen').onclick = () => { react('love'); chime([659,784]); };

let previous, nextSurprise = 0;
document.addEventListener('pointermove', e => {
  if (reduced.matches || document.querySelector(':popover-open') || main.dataset.mood === 'sleep') return;
  const box = get('screen').getBoundingClientRect();
  const dx = e.clientX - box.left - box.width/2;
  const dy = e.clientY - box.top - box.height/2;
  const scale = Math.max(140,Math.hypot(dx,dy));
  face.style.transform = 'translate('+22*dx/scale+'px,'+15*dy/scale+'px)';
  if (e.target.closest('#screen') && e.buttons) react('love');
  else if (!active() && !reaction && previous && e.timeStamp > nextSurprise &&
    e.timeStamp-previous.timeStamp < 90 &&
    Math.hypot(e.clientX-previous.clientX,e.clientY-previous.clientY) > Math.max(65,(e.timeStamp-previous.timeStamp)*2.5)) {
    react('surprise',850);
    nextSurprise = e.timeStamp+4500;
  }
  previous = e;
});
document.documentElement.onpointerleave = () => { face.style.transform = ''; previous = null; };
reduced.onchange = () => face.style.transform = '';
