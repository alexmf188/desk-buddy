const models = [
  {name:'Clásico', xp:0, art:'<rect x="4" y="12" width="56" height="41" rx="13" fill="#ddd5f9"/><rect x="10" y="17" width="44" height="28" rx="9" fill="#302943"/><path d="M23 27v7m18-7v7" stroke="#92ffed" stroke-width="6" stroke-linecap="round"/>'},
  {name:'Brote', xp:25, art:'<path d="M32 63Q35 36 23 25" fill="none" stroke="#349a7c" stroke-width="6"/><path d="M32 38Q0 42 3 10Q32 8 32 38" fill="#50c5a2"/><path d="M31 43Q29 14 61 14Q65 44 31 43" fill="#81dfae"/><path d="M11 16q9 0 13 9m15 6q4-8 14-10" fill="none" stroke="#d4ffe3" stroke-width="4" stroke-linecap="round"/>'},
  {name:'Felino', xp:100, art:'<path d="M5 56Q2 12 11 8Q18 6 54 46L57 57Z" fill="#ab91ed"/><path d="M14 48 15 21 41 47Z" fill="#ffc4c7"/><path d="M9 34 10 16Q11 10 16 15" fill="none" stroke="#eadfff" stroke-width="4" stroke-linecap="round"/>'},
  {name:'Real', xp:300, art:'<path d="M9 50 3 15 21 28 32 6 43 28 61 15 55 50Z" fill="#ffb041"/><path d="M10 50H54" stroke="#e48137" stroke-width="8" stroke-linecap="round"/><path d="m32 23 7 11-7 9-7-9Z" fill="#fff3ba"/><g fill="#ffc955"><circle cx="5" cy="14" r="5"/><circle cx="32" cy="6" r="5"/><circle cx="59" cy="14" r="5"/></g>'}
];
const achievements = [
  {id:'star', name:'Primer paso', goal:'Completa una sesión', earned:d=>d.sessions>=1, color:'#ffb53b', path:'M12 1 15 8 23 9 17 15 19 23 12 19 5 23 7 15 1 9 9 8Z'},
  {id:'bolt', name:'Con energía', goal:'Acumula 60 minutos', earned:d=>d.minutes>=60, color:'#9572ee', path:'M14 1 3 14h8l-1 9 11-14h-8Z'},
  {id:'heart', name:'Constancia', goal:'Concéntrate 3 días seguidos', earned:d=>d.best>=3, color:'#f77d98', path:'M12 22 3 13C-4 5 7-2 12 6 17-2 28 5 21 13Z'},
  {id:'gem', name:'Imparable', goal:'Completa 20 sesiones', earned:d=>d.sessions>=20, color:'#32bca7', path:'M1 9 6 3H18L23 9 12 22Z M1 9H23M12 3 8 9 12 22 16 9Z'}
];

// Convert local calendar dates to day numbers so a DST change never breaks a streak.
function dayNumber(key) {
  const [year,month,day] = key.split('-').map(Number);
  return Date.UTC(year,month-1,day)/86400000;
}

function progressData() {
  const today = dayNumber(dayKey(new Date(Date.now())));
  let minutes=0, sessions=0, run=0, best=0, last;
  const dates=[];
  for (const [key,day] of Object.entries(activity.days)) {
    if (!day || !Number.isSafeInteger(day.minutes) || !Number.isSafeInteger(day.sessions) || day.sessions<1) continue;
    minutes += day.minutes;
    sessions += day.sessions;
    dates.push(dayNumber(key));
  }
  for (const date of dates.sort((a,b)=>a-b)) {
    run = date === last+1 ? run+1 : 1;
    best = Math.max(run,best);
    last = date;
  }
  const streak = last >= today-1 && last <= today ? run : 0;
  const level = models.filter(m=>minutes>=m.xp).length-1;
  return {minutes,sessions,streak,best,level};
}

function modelArt(model) {
  return '<svg viewBox="0 0 64 64" aria-hidden="true">'+model.art+'</svg>';
}

function pinArt(badge) {
  return '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="'+badge.color+'" stroke="#fff9ee" stroke-linejoin="round" stroke-width="1.3" d="'+badge.path+'"/></svg>';
}

function chooseReward(kind,value) {
  prefs[kind] = value;
  save();
  showGrowth();
  react('happy');
}

for (const [index,model] of models.entries()) {
  const button = document.createElement('button');
  button.innerHTML = modelArt(model)+'<span>'+model.name+'</span><small></small>';
  button.onclick = () => chooseReward('model',index===progressData().level ? 'auto' : model.name);
  get('models').append(button);
}
for (const badge of achievements) {
  const button = document.createElement('button');
  button.innerHTML = pinArt(badge)+'<span>'+badge.name+'<small>'+badge.goal+'</small></span><small></small>';
  button.onclick = () => chooseReward('badge',prefs.badge===badge.id ? '' : badge.id);
  get('badges').append(button);
}

function showGrowth() {
  const data = progressData();
  const {minutes,level,streak,best} = data;
  const next = models[level+1];
  const selected = models.findIndex((model,i)=>model.name===prefs.model && i<=level);
  const equipped = selected<0 ? level : selected;
  const days = count => count+(count===1 ? ' día' : ' días');
  get('growth').dataset.day = dayKey(new Date(Date.now()));
  get('levelText').textContent = 'Nivel '+(level+1);
  get('points').textContent = get('totalXP').textContent = minutes+' XP';
  get('level').ariaLabel = 'Evolución de '+buddy()+', nivel '+(level+1)+', '+minutes+' XP';
  get('stage').textContent = 'Nivel '+(level+1)+' · '+models[level].name;
  get('xp').max = next ? next.xp-models[level].xp : 1;
  get('xp').value = next ? minutes-models[level].xp : 1;
  get('nextLevel').textContent = next ? 'Faltan '+(next.xp-minutes)+' XP para '+next.name+'.' : '¡Has desbloqueado todos los modelos!';
  get('streak').textContent = 'Racha: '+days(streak);
  get('record').textContent = 'Récord: '+days(best);
  const art = get('evolution');
  art.dataset.model = equipped;
  art.innerHTML = equipped ? modelArt(models[equipped]).repeat(equipped===2 ? 2 : 1) : '';
  models.forEach((model,i)=>{
    const button = get('models').children[i];
    button.disabled = i>level;
    button.ariaPressed = String(i===equipped);
    button.lastChild.textContent = i>level ? model.xp+' XP' : i===equipped ? 'En uso' : 'Elegir';
  });
  get('pin').replaceChildren();
  achievements.forEach((badge,i)=>{
    const button = get('badges').children[i];
    button.disabled = !badge.earned(data);
    const worn = !button.disabled && prefs.badge===badge.id;
    button.ariaPressed = String(worn);
    button.lastChild.textContent = button.disabled ? 'Pendiente' : worn ? 'Quitar' : 'Usar';
    if (worn) get('pin').innerHTML = pinArt(badge);
  });
}
get('growth').ontoggle = event => { if (event.newState==='open') showGrowth(); };
