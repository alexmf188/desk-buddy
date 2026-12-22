let activity = {tasks:[], selected:null, days:{}, nextId:1};
let removedTask;
const working = () => timer.phase === 'work' && active();
const taskById = id => activity.tasks.find(task => task.id === id);
const sessionsText = n => n === 1 ? '1 sesión' : n+' sesiones';

function restoreActivity(data) {
  if (!data) return;
  activity = {tasks:[], selected:null, days:{}, nextId:1};
  if (Array.isArray(data.tasks)) {
    activity.tasks = data.tasks.filter(task => task && Number.isSafeInteger(task.id) &&
      typeof task.title === 'string' && Number.isSafeInteger(task.minutes));
    if (Number.isSafeInteger(data.nextId)) activity.nextId = data.nextId;
    for (const task of activity.tasks) activity.nextId = Math.max(activity.nextId,task.id+1);
    if (taskById(data.selected)) activity.selected = data.selected;
  }
  if (data.days && typeof data.days === 'object') activity.days = data.days;
}

// Use local calendar dates, including across daylight saving changes.
function dayKey(date) {
  return [date.getFullYear(),date.getMonth()+1,date.getDate()].join('-');
}

function recordSession(end) {
  const key = dayKey(new Date(end));
  const day = activity.days[key] ??= {minutes:0,sessions:0};
  const minutes = validMinutes(timer.minutes) ? timer.minutes : prefs.work;
  timer.minutes = minutes;
  day.minutes += minutes;
  day.sessions++;
  const task = taskById(timer.taskId);
  if (task) task.minutes += minutes;
}

function durationText(minutes) {
  if (minutes < 60) return minutes+' min';
  return Math.floor(minutes/60)+' h'+(minutes%60 ? ' '+minutes%60+' min' : '');
}

function showStats() {
  const today = new Date(Date.now());
  get('stats').dataset.day = dayKey(today);
  const chart = get('chart');
  chart.replaceChildren();
  const week = [];
  let total = 0, sessions = 0;
  for (let offset=6; offset>=0; offset--) {
    const date = new Date(today);
    date.setDate(today.getDate()-offset);
    const day = activity.days[dayKey(date)] || {minutes:0,sessions:0};
    week.push({date,...day});
    total += day.minutes;
    sessions += day.sessions;
  }
  get('todayTime').textContent = durationText(week[6].minutes);
  get('todaySessions').textContent = sessionsText(week[6].sessions);
  get('weekTime').textContent = durationText(total);
  get('weekSessions').textContent = sessionsText(sessions);
  const max = Math.max(1,...week.map(d=>d.minutes));
  for (const {date,minutes,sessions} of week) {
    const bar = document.createElement('div');
    bar.setAttribute('role','listitem');
    bar.ariaLabel = bar.title = date.toLocaleDateString('es',{dateStyle:'long'})+
      ' · '+durationText(minutes)+' · '+sessionsText(sessions);
    const fill = document.createElement('i');
    fill.style.height = (minutes/max*92)+'px';
    if (!minutes) fill.className = 'empty';
    bar.append(String(minutes),fill,date.toLocaleDateString('es',{weekday:'short'}));
    chart.append(bar);
  }
}

function taskChanged() {
  save();
  showTasks();
}

function showTasks() {
  const list = get('taskList');
  const current = taskById(working() ? timer.taskId : activity.selected);
  const caption = get('currentTask');
  caption.hidden = !current || resting() || (timer.phase === 'demo' && active());
  caption.title = caption.textContent = current?.title || '';
  const pending = activity.tasks.filter(t => !t.done).length;
  get('taskHint').textContent = working() ? 'La tarea de esta sesión se mantiene hasta el final.' :
    pending ? 'Selecciona una tarea para dedicarle la próxima sesión.' :
    activity.tasks.length ? '¡Todo listo! Has terminado tus tareas.' : 'Añade una tarea para asociarla al temporizador.';
  list.replaceChildren();
  for (const task of activity.tasks) {
    const item = document.createElement('li');
    const check = document.createElement('input');
    check.type = 'checkbox';
    check.checked = task.done;
    check.ariaLabel = (task.done ? 'Reabrir ' : 'Completar ')+task.title;
    check.onchange = () => {
      task.done = check.checked;
      if (task.done && activity.selected === task.id) activity.selected = null;
      taskChanged();
      list.children[activity.tasks.indexOf(task)].firstChild.focus();
      if (task.done) react('happy');
    };
    const choose = document.createElement('button');
    choose.className = 'task-title';
    choose.disabled = task.done || working();
    choose.ariaPressed = String(task === current);
    const name = document.createElement('span');
    name.textContent = task.title;
    const detail = document.createElement('small');
    detail.textContent = (task === current ? (working() ? 'En curso · ' : 'Seleccionada · ') : '')+
      durationText(task.minutes);
    choose.append(name,detail);
    choose.onclick = () => {
      activity.selected = task === current ? null : task.id;
      taskChanged();
      list.children[activity.tasks.indexOf(task)].querySelector('button').focus();
    };
    const remove = document.createElement('button');
    remove.ariaLabel = 'Eliminar '+task.title;
    remove.innerHTML = '<svg viewBox="0 0 24 24"><path d="M3 6h18M9 6V3h6v3M5 6l1 15h12l1-15M10 10v7m4-7v7"/></svg>';
    remove.disabled = working() && task === current;
    remove.onclick = () => {
      removedTask = {task,index:activity.tasks.indexOf(task),selected:task.id === activity.selected};
      activity.tasks.splice(removedTask.index,1);
      if (removedTask.selected) activity.selected = null;
      get('undoRow').hidden = false;
      taskChanged();
      get('undo').focus();
    };
    item.append(check,choose,remove);
    list.append(item);
  }
}

get('undo').onclick = () => {
  activity.tasks.splice(removedTask.index,0,removedTask.task);
  if (removedTask.selected && !activity.selected && !working()) activity.selected = removedTask.task.id;
  removedTask = null;
  get('undoRow').hidden = true;
  taskChanged();
  get('taskName').focus();
};

get('addTask').onsubmit = event => {
  event.preventDefault();
  const field = get('taskName');
  const title = field.value.trim();
  if (!title) { field.focus(); return; }
  const task = {id:activity.nextId++,title,done:false,minutes:0};
  activity.tasks.unshift(task);
  if (!activity.selected && !working()) activity.selected = task.id;
  field.value = '';
  taskChanged();
  field.focus();
};

function renderActivity() {
  showTasks();
  showStats();
  showGrowth();
}
get('stats').ontoggle = event => { if (event.newState === 'open') showStats(); };
setInterval(() => {
  const stats = get('stats');
  if (stats.matches(':popover-open') && stats.dataset.day !== dayKey(new Date(Date.now()))) showStats();
  if (get('growth').matches(':popover-open') && get('growth').dataset.day !== dayKey(new Date(Date.now()))) showGrowth();
}, 10000);

const alerts = get('alerts');
get('settings').ontoggle = event => { if (event.newState === 'open') syncAlerts(); };
function syncAlerts(note) {
  const supported = window.isSecureContext && 'Notification' in window;
  const blocked = supported && Notification.permission === 'denied';
  alerts.disabled = !supported || blocked;
  alerts.checked = prefs.alerts && supported && Notification.permission === 'granted';
  get('alertHint').textContent = note || (!supported ? 'Este navegador no admite avisos de escritorio aquí.' :
    blocked ? 'Permite las notificaciones en los ajustes del navegador para activarlas.' :
    'Recibe avisos al terminar una sesión o un descanso con la página abierta.');
}

function sendAlert(message) {
  const notification = new Notification('Desk Buddy',{body:message,tag:'desk-buddy'});
  notification.onclick = () => { window.focus(); notification.close(); };
  notification.onerror = alertFailed;
}
function alertFailed() {
  prefs.alerts = false;
  save();
  syncAlerts('No se pudo mostrar el aviso. Comprueba los permisos del navegador y del sistema.');
}

alerts.onchange = async () => {
  if (!alerts.checked) {
    prefs.alerts = false;
    save();
    syncAlerts();
    return;
  }
  alerts.disabled = true;
  try {
    const permission = await Notification.requestPermission();
    prefs.alerts = permission === 'granted';
    save();
    syncAlerts(permission === 'default' ? 'Puedes activar los avisos cuando quieras.' : '');
    if (prefs.alerts) sendAlert('Notificaciones activadas.');
  } catch { alertFailed(); }
};

function notifyPhase(finished) {
  if (!prefs.alerts || !('Notification' in window) || Notification.permission !== 'granted') return;
  try {
    sendAlert(finished === 'work' && resting() ? '¡Sesión completada! Toca descansar.' :
      'Descanso terminado. Inicia otra sesión cuando quieras.');
  } catch { alertFailed(); }
}

// Keep a second tab from overwriting the first tab's tasks or replaying an old timer.
window.addEventListener('storage', event => {
  if (event.key !== storageKey || !event.newValue) return;
  restore();
  removedTask = null;
  get('undoRow').hidden = true;
  for (const id of ['work','short','long','nickname']) get(id).value = prefs[id];
  for (const id of ['dark','auto']) get(id).checked = prefs[id];
  personalize();
  syncAlerts();
  render();
  renderActivity();
});

restore();
configure();
syncAlerts();
tick();
render();
renderActivity();
