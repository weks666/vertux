import { WIDTH, round, serve, move, step } from './blocks-engine.js';
import { progress } from './blocks-progress.js';

const $ = selector => document.querySelector(selector);
const game = $('.game');
const board = $('#board');
const play = $('#play');
const bricks = $('#bricks');
const ball = $('#ball');
const paddle = $('#paddle');
const small = matchMedia('(max-width: 600px)');
const touch = matchMedia('(pointer: coarse)');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const nexus = /^\/nexus(?:\/|$)/.test(location.pathname);
const copy = {
  page: ['Страница','Page'], missing:['не найдена','not found'],
  error:['Ошибка 404','Error 404'], account:['Кабинет','Account'],
  description:['Возможно, ссылка устарела или в адресе есть опечатка.','The link may be outdated or the address may contain a typo.'],
  home:['Вернуться в Nexus','Back to Nexus'], studio:['На главную Vertux','Vertux home'],
  level:['Уровень','Level'], cleared:['Разбито блоков','Bricks cleared'],
  label:['Разбей 404','Break 404'], retry:['Повторить','Retry'],
  ready:['Играть','Play'], playing:['Пауза','Pause'], paused:['Продолжить','Resume'],
  lost:['Заново','Try again'], won:['Дальше','Next level'],
  goal:['Разбейте все блоки мячом','Break all the bricks with the ball'],
  pointer:['Мышь или клавиши ← →','Mouse or ← → keys'],
  finger:['Ведите пальцем по полю','Slide your finger across the board'],
  pauseHint:['Игра на паузе','Game paused'],
  lossHint:['Мяч упал. Уровень начнётся заново.','Ball lost. This level will restart.'],
  winHint:['Уровень % пройден','Level % complete'],
  loading:['Загружаем прогресс…','Loading progress…'], saving:['Сохраняем…','Saving…'],
  accountSave:['Прогресс сохраняется в аккаунте','Progress saves to your account'],
  local:['Прогресс сохраняется в этом браузере','Progress saves in this browser'],
  temporary:['Прогресс доступен до закрытия страницы','Progress lasts until you close the page'],
  offline:['Нет связи с кабинетом. Прогресс временный.','Account unavailable. Progress is temporary.'],
  unsaved:['Не удалось сохранить уровень','Could not save level'],
};
const icons = {
  start:'M6 4q0-2 2-1l13 8q1 1 0 2L8 21q-2 1-2-1Z',
  pause:'M5 4h5v16H5zM14 4h5v16h-5z',
};
let en = false;
try { en = localStorage.getItem('vertux-nexus-lang') === 'en'; } catch {}
const t = key => copy[key][en ? 1 : 0];
let mode = 'ready', saveState = 'loading';
let state = round(1,small.matches);
let animation, last, left = false, right = false;
let art = [];
const trail = Array.from({length:6}, (_,i) => {
  const dot = document.createElementNS(board.namespaceURI,'circle');
  dot.setAttribute('opacity', .42 - i * .065);
  $('#trail').append(dot);
  return dot;
});

function labels() {
  const hint = {ready:'goal',playing:touch.matches?'finger':'pointer',paused:'pauseHint',lost:'lossHint',won:'winHint'};
  $('#hint').textContent = t(hint[mode]).replace('%',String(state.level - 1));
  $('#play span').textContent = t(mode);
  $('#symbol').setAttribute('d', mode === 'playing' ? icons.pause : icons.start);
  $('#save-state').textContent = t(saveState);
  $('#retry').hidden = !['offline','unsaved'].includes(saveState);
  play.disabled = saveState === 'loading' && mode !== 'playing';
}

function language() {
  document.documentElement.lang = en ? 'en' : 'ru';
  document.title = '404 · ' + t('page') + ' ' + t('missing') + ' — Vertux';
  document.querySelectorAll('[data-text]').forEach(node => {node.textContent = t(node.dataset.text);});
  $('#language').setAttribute('aria-label', en ? 'Переключить на русский' : 'Switch to English');
  game.setAttribute('aria-label',t('label'));
  $('#destination').textContent = t(nexus ? 'home' : 'studio');
  $('.home').href = nexus ? '/nexus/' : '/';
  labels();
}
$('#language').addEventListener('click', () => {
  en = !en;
  try { localStorage.setItem('vertux-nexus-lang', en ? 'en' : 'ru'); } catch {}
  language();
});

function position() {
  const {paddle:p,ball:b} = state;
  paddle.setAttribute('transform','translate('+p.x+' '+p.y+')');
  ball.setAttribute('transform','translate('+b.x+' '+b.y+')');
  if (mode === 'playing' && !reduced.matches) {
    for (let i = trail.length - 1; i >= 0; i--) {
      const dot = trail[i];
      dot.setAttribute('cx',i ? trail[i-1].getAttribute('cx') : b.x);
      dot.setAttribute('cy',i ? trail[i-1].getAttribute('cy') : b.y);
    }
  }
}

function setMode(next) {
  cancelAnimationFrame(animation);
  mode = game.dataset.mode = next;
  left = right = false;
  $('#aim').style.display = ['ready','lost','won'].includes(mode) ? '' : 'none';
  $('#trail').style.display = mode === 'playing' && !reduced.matches ? '' : 'none';
  labels();
  if (mode === 'playing') {
    last = performance.now();
    animation = requestAnimationFrame(tick);
  }
}

function setup(level, next = 'ready') {
  state = round(level,small.matches);
  const {paddle:p,ball:b} = state;
  board.setAttribute('viewBox','0 0 '+WIDTH+' '+state.height);
  $('#number').textContent = String(level).padStart(2,'0');
  $('#hits').textContent = '0';
  $('#total').textContent = '/ ' + state.total;
  art = state.blocks.map(block => {
    const rect = document.createElementNS(board.namespaceURI,'rect');
    for (const [key,value] of Object.entries({x:block.x,y:block.y,width:block.w,height:block.h,rx:Math.min(5,block.w/5),opacity:1-block.row*.052})) {
      rect.setAttribute(key,value);
    }
    return rect;
  });
  bricks.replaceChildren(...art);
  $('#core').setAttribute('r',b.radius);
  $('#paddle rect').setAttribute('x',-p.w/2);
  $('#paddle rect').setAttribute('width',p.w);
  $('#paddle rect').setAttribute('height',p.h);
  const sign = level % 2 ? 1 : -1;
  $('#aim').setAttribute('d','M'+(b.x+sign*11)+' '+(b.y-24)+'l'+(sign*40)+' -86');
  trail.forEach((dot,i)=>{
    dot.setAttribute('cx',b.x);
    dot.setAttribute('cy',b.y);
    dot.setAttribute('r',b.radius * (.83-i*.11));
  });
  setMode(next);
  position();
}

const saves = progress(value => {saveState = value; labels();}, (level,changed) => {
  if (changed || state.level !== level) setup(level);
});

function remove(block) {
  const el = art[block.id];
  if (reduced.matches || !el.animate) el.remove();
  else {
    el.style.transformBox = 'fill-box';
    el.style.transformOrigin = 'center';
    const fade = el.animate([{transform:'scale(1)'},{transform:'scale(.45)',opacity:0}],{duration:135});
    fade.onfinish = () => el.remove();
  }
  $('#hits').textContent = String(state.total - state.blocks.length);
}
function tick(now) {
  const delta = Math.max(0,Math.min(.05,(now-last)/1000));
  last = now;
  move(state,state.paddle.x+(Number(right)-Number(left))*delta*660);
  const result = step(state,delta,remove);
  if (result === 'lost') {
    setup(state.level,'lost');
    return;
  }
  if (result === 'won') {
    setup(saves.win(state.level),'won');
    return;
  }
  position();
  animation = requestAnimationFrame(tick);
}
function pause() { if (mode === 'playing') setMode('paused'); }
function toggle() {
  if (mode === 'playing') return pause();
  if (play.disabled) return;
  if (mode !== 'paused') serve(state);
  setMode('playing');
}
play.addEventListener('click',toggle);
function steer(event) {
  if (mode !== 'playing' || !event.isPrimary) return;
  const bounds = board.getBoundingClientRect();
  move(state,(event.clientX - bounds.left) * WIDTH / bounds.width);
  position();
}
board.addEventListener('pointerdown',event => {
  if (!event.isPrimary || event.button !== 0 || play.disabled) return;
  play.focus({preventScroll:true});
  board.setPointerCapture(event.pointerId);
  if (mode !== 'playing') toggle();
  steer(event);
});
board.addEventListener('pointermove',steer);
window.addEventListener('keydown',event => {
  if (event.altKey || event.ctrlKey || event.metaKey) return;
  if (event.repeat && event.code === 'Space') { event.preventDefault(); return; }
  if (event.code === 'Escape') return pause();
  if (event.code === 'Space' && !event.target.closest('a,button')) {
    event.preventDefault();
    toggle();
    return;
  }
  if (mode !== 'playing' || !['ArrowRight','ArrowLeft'].includes(event.code)) return;
  event.preventDefault();
  if (event.code === 'ArrowLeft') left = true;
  else right = true;
});
window.addEventListener('keyup',event => {
  if (event.code === 'ArrowLeft') left = false;
  if (event.code === 'ArrowRight') right = false;
});
window.addEventListener('blur',pause);
window.addEventListener('pagehide',pause);
document.addEventListener('visibilitychange', () => {
  if (document.hidden) pause();
  else void saves.refresh();
});
window.addEventListener('pageshow',event=>{if(event.persisted) void saves.refresh();});
window.addEventListener('online',()=>void saves.refresh());
$('#retry').addEventListener('click',()=>void saves.refresh());
small.addEventListener('change', () => {
  if (['ready','lost','won'].includes(mode)) setup(state.level,mode);
  else pause();
});
language();
setup(1);
game.hidden = false;
$('#language').hidden = false;
void saves.refresh();
