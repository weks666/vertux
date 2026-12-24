// The form and the chat widget write to the Nexus server in Russia first; it passes
// the request on to the studio request server. A local preview talks to a local Nexus.
const INTAKE_BASE = /^(127\.0\.0\.1|localhost)$/.test(location.hostname)
  ? 'http://127.0.0.1:47951/site-intake'
  : 'https://nexus.vertux.online/site-intake';
const VERTUX_BOT_URL = INTAKE_BASE + '/widget';
const BOT_SESSION_URL = INTAKE_BASE + '/widget/session';

// ===== BOT API =====
// The server issues a short-lived chat session token; an expired one is renewed
// with the same conversation.
function readBotSession(key) {
  try { return JSON.parse(localStorage.getItem(key) || 'null'); } catch { return null; }
}
function saveBotSession(key, value) {
  try { value ? localStorage.setItem(key, JSON.stringify(value)) : localStorage.removeItem(key); } catch {}
}
async function botToken(channel, renew) {
  const key = 'vertux_bot_' + channel;
  const saved = readBotSession(key);
  if (!renew && saved && saved.exp - Date.now() > 30000) return saved.token;
  const res = await fetch(BOT_SESSION_URL, {
    signal: AbortSignal.timeout?.(12000),
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ channel, previous: (saved && saved.token) || '' })
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok || !data.token) throw Object.assign(new Error('Bot session HTTP ' + res.status), { reply: data.reply });
  saveBotSession(key, { token: data.token, exp: Date.now() + data.expiresIn * 1000 });
  return data.token;
}
async function vertuxBot(message, channel) {
  const website = (document.getElementById('chatHp') || {}).value || '';
  const ask = async (token) => fetch(VERTUX_BOT_URL, {
    signal: AbortSignal.timeout?.(45000),
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ token, message, website })
  });
  let res;
  try {
    res = await ask(await botToken(channel));
    if (res.status === 401) res = await ask(await botToken(channel, true));
  } catch (err) {
    if (err.reply) return { reply: err.reply };
    throw err;
  }
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    if (data.reply) return data;
    throw new Error('Bot HTTP ' + res.status);
  }
  if (data.action === 'HOT_LEAD') saveBotSession('vertux_bot_' + channel, null);
  return data;
}

// Mount before studio-language.js collects the bilingual text nodes.
document.body.insertAdjacentHTML('beforeend', `<aside id="chatWindow" hidden aria-label="Чат со студией" data-label-en="Studio chat">
  <div class="conversation" id="chatPanel">
  <div class="chat-header"><img src="brand/vertux-V-icon.png" alt="" width="34" height="34">
    <div>Vertux<small data-en="Studio AI assistant" id="chatTitle">AI-ассистент студии</small></div>
    <button type="button" id="chatClose" aria-label="Закрыть чат" data-label-en="Close chat">×</button>
  </div>
  <div class="chat-body" id="chatBody" role="log" aria-live="polite">
    <p data-en="Hello! We can help with website pricing or adding a widget. What would you like to know?" class="msg bot">Здравствуйте! Подскажем, сколько стоит сайт и как подключить виджет. Что вас интересует?</p>
  </div>
  <div class="suggestions">
    <button data-en="How much is a website?" type="button">Сколько стоит сайт?</button>
    <button data-en="Can I try the widget?" type="button">Как попробовать виджет?</button>
  </div>
  <form id="chatForm" class="chat-input-form">
    <input type="text" id="chatInput" aria-label="Сообщение" data-label-en="Message" placeholder="Напишите сообщение…" data-ph-en="Type a message…" autocomplete="off" maxlength="1000" required>
    <div class="hp-field" aria-hidden="true"><label>Не заполняйте это поле<input type="text" name="website" id="chatHp" tabindex="-1" autocomplete="off"></label></div>
    <button aria-label="Отправить" data-label-en="Send" type="submit">↑</button>
  </form>
  <p class="chat-legal"><span data-en="By sending a message, you give">Отправляя сообщение, вы даёте</span> <a data-en="consent to the processing of personal data" href="/nexus/consent.html" target="_blank" rel="noopener noreferrer">согласие на обработку персональных данных</a>. <span data-en="Keep passwords and payment details private.">Не указывайте пароли и платёжные данные.</span></p>
</div>
</aside>`);

// The inline demo and floating assistant use separate conversations.
function attachChat(channel) {
  const body = byId(channel + 'Body');
  const input = byId(channel + 'Input');
  const form = byId(channel + 'Form');
  const suggestions = body.nextElementSibling;
  const send = form.querySelector('button');
  const scroll = () => { body.scrollTop = body.scrollHeight; };
  function append(text, who) {
    const message = document.createElement('p');
    message.className = 'msg ' + who;
    message.textContent = text;
    body.append(message);
    scroll();
    return message;
  }
  async function ask(question, fromInput) {
    if (send.disabled || !question) return;
    suggestions.inert = true;
    send.disabled = true;
    if (fromInput) input.value = '';
    input.focus({ preventScroll: true });
    append(question, 'user');
    const response = append(copy('Отвечаем…', 'Typing…'), 'bot waiting');
    try {
      const { reply } = await vertuxBot(question, channel);
      if (!reply) throw new Error('Empty reply');
      response.textContent = reply;
    } catch {
      response.textContent = copy('Связь прервалась. Отправьте вопрос ещё раз или напишите нам в Telegram.',
        'Connection lost. Please try again or contact us on Telegram.');
      if (!input.value) input.value = question;
    } finally {
      response.classList.remove('waiting');
      suggestions.inert = false;
      send.disabled = false;
      scroll();
    }
  }
  suggestions.querySelectorAll('button').forEach(button => {
    button.addEventListener('click', () => ask(button.textContent, false));
  });
  form.addEventListener('submit', event => {
    event.preventDefault();
    ask(input.value.trim(), true);
  });
}
document.addEventListener('DOMContentLoaded', () => {
  if (byId('demoPanel')) attachChat('demo');
  attachChat('chat');
  const chatWindow = byId('chatWindow');
  const chatToggle = byId('chatToggle');
  function toggleChat(open, restoreFocus = true) {
    chatWindow.hidden = !open;
    chatToggle.setAttribute('aria-expanded', open);
    chatToggle.ariaLabel = open ? copy('Закрыть чат','Close chat') : copy('Открыть чат','Open chat');
    if (open) {
      byId('chatBody').scrollTop = byId('chatBody').scrollHeight;
      byId('chatInput').focus({ preventScroll: true });
    } else if (restoreFocus) chatToggle.focus({ preventScroll: true });
  }
  document.addEventListener('click', event => {
    if (!chatWindow.hidden && !chatWindow.contains(event.target) && !chatToggle.contains(event.target) && !byId('langToggle').contains(event.target)) {
      toggleChat(false, false);
    }
  });
  chatToggle.addEventListener('click', () => toggleChat(chatWindow.hidden));
  document.addEventListener('studio-language', () => {
    if (!chatWindow.hidden) chatToggle.ariaLabel = copy('Закрыть чат','Close chat');
  });
  byId('chatClose').addEventListener('click', () => toggleChat(false));
  document.addEventListener('keydown', event => {
    if (event.key !== 'Escape') return;
    if (!chatWindow.hidden) toggleChat(false);
  });
});
