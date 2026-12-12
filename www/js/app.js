/* App Max: navegação, telas e integração das funções. */
const $ = (s, el = document) => el.querySelector(s);
const view = $('#view');
const esc = (s) => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
function toast(msg, ms = 2600) { const t = $('#toast'); t.textContent = msg; t.hidden = false; clearTimeout(toast._t); toast._t = setTimeout(() => t.hidden = true, ms); }

const SCREENS = [
  ['chat', '💬', 'Conversa', 'Fale, digite ou mande foto'], ['ai', '✨', 'Inteligências Artificiais', 'ChatGPT, Gemini, Claude'],
  ['apps', '📱', 'Aplicativos', 'Abrir apps instalados'], ['memory', '🧠', 'Minha Memória', 'Informações e lembretes'],
  ['library', '📚', 'Biblioteca Offline', 'Consulta sem internet'], ['tools', '🛠️', 'Ferramentas', 'Bateria, lanterna, calculadora'],
  ['camera', '📷', 'Câmera e Galeria', 'Fotos e vídeos'], ['pc', '💻', 'Meu Computador', 'Conexão com Windows'],
  ['ideas', '🎬', 'Gerador de Ideias', 'Regras Aqui'], ['skills', '🧩', 'Habilidades', 'Ensine coisas novas ao Max'], ['settings', '⚙️', 'Configurações', 'Voz, mascote, dados']
];
const routes = {};
function go(name, push = true) {
  const r = routes[name] || routes.home;
  $('#title').textContent = name === 'home' ? Settings.name : (SCREENS.find(s => s[0] === name) || [])[2];
  $('#backBtn').hidden = name === 'home';
  $('#backBtn').textContent = name === 'chat' ? '☰' : '‹';
  document.body.dataset.screen = name;
  document.querySelectorAll('[data-nav]').forEach(b => b.classList.toggle('on', b.dataset.nav === name));
  view.innerHTML = ''; r(); window.scrollTo(0, 0);
  if (push) history.pushState({ name }, '', '#' + name);
}
window.onpopstate = (e) => go((e.state && e.state.name) || 'home', false);
$('#backBtn').onclick = () => document.body.dataset.screen === 'chat' ? go('home') : history.back();

/* ---------- TELA INICIAL ---------- */
const IC = {
  apps: '<rect x="4" y="4" width="7" height="7" rx="1.5"/><rect x="13" y="4" width="7" height="7" rx="1.5"/><rect x="4" y="13" width="7" height="7" rx="1.5"/><rect x="13" y="13" width="7" height="7" rx="1.5"/>',
  camera: '<path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/>',
  link: '<path d="M10 14a4 4 0 0 0 6 0l3-3a4 4 0 0 0-6-6l-1 1"/><path d="M14 10a4 4 0 0 0-6 0l-3 3a4 4 0 0 0 6 6l1-1"/>',
  brain: '<path d="M9 4a3 3 0 0 0-3 3 3 3 0 0 0-2 5 3 3 0 0 0 2 5 3 3 0 0 0 6 1V5a3 3 0 0 0-3-1z"/><path d="M15 4a3 3 0 0 1 3 3 3 3 0 0 1 2 5 3 3 0 0 1-2 5 3 3 0 0 1-6 1"/>',
  tool: '<path d="M14 6a4 4 0 0 0 5 5l-8 8a2 2 0 0 1-3-3l8-8a4 4 0 0 0-2-2z"/>',
  play: '<path d="M7 5l12 7-12 7z"/>',
  book: '<path d="M5 4h6a2 2 0 0 1 2 2v14a2 2 0 0 0-2-2H5zM19 4h-4a2 2 0 0 0-2 2v14a2 2 0 0 1 2-2h4z"/>',
  spark: '<path d="M12 3l2 6 6 2-6 2-2 6-2-6-6-2 6-2z"/>',
  puzzle: '<path d="M9 4h3a2 2 0 0 1 4 0h3v5a2 2 0 0 1 0 4v6h-5a2 2 0 0 0-4 0H5v-5a2 2 0 0 0 0-4V4z"/>',
  home: '<path d="M4 11l8-7 8 7v9h-5v-6H9v6H4z"/>', chat: '<path d="M4 5h16v11H9l-5 4z"/>', bulb: '<path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-4 10c1 1 1 2 1 3h6c0-1 0-2 1-3a6 6 0 0 0-4-10z"/>',
  gear: '<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M5 19l2-2M17 7l2-2"/>',
  crown: '<path d="M3 18l2-10 5 5 2-8 2 8 5-5 2 10z" fill="#E0A24A" stroke="none"/>'
};
const ico = (k) => `<svg viewBox="0 0 24 24">${IC[k]}</svg>`;
routes.home = () => {
  const h = new Date().getHours(), saud = h < 12 ? 'Bom dia' : h < 18 ? 'Boa tarde' : 'Boa noite';
  const nome = Settings.userName ? `Olá, ${esc(Settings.userName)}!` : `${saud}!`;
  const tiles = [['apps', 'apps', 'Aplicativos'], ['camera', 'camera', 'Câmera'], ['pc', 'link', 'Conexões'], ['memory', 'brain', 'Memória'], ['tools', 'tool', 'Ferramentas'], ['ideas', 'play', 'Regras Aqui'], ['ai', 'spark', 'IAs'], ['library', 'book', 'Biblioteca'], ['skills', 'puzzle', 'Habilidades']];
  const recent = Store.get('chat', []).filter(m => m.who === 'u').slice(-3).reverse();
  view.innerHTML = `<div class="hhead"><div class="brand"><svg viewBox="0 0 24 24">${IC.crown}</svg>${esc(Settings.name)}<small>Seu assistente virtual</small></div><button class="gear" data-go="settings" aria-label="Configurações"><svg viewBox="0 0 24 24" style="width:24px;stroke:#D9CFC5;fill:none;stroke-width:1.8">${IC.gear}</svg></button></div>
  <div class="greet" data-go="chat"><b>${nome}</b><span>Como posso te ajudar hoje? 👋</span><div class="gm" id="heroM"></div></div>
  <div class="tiles">${tiles.map(t => `<div class="tile" data-go="${t[0]}">${ico(t[1])}${t[2]}</div>`).join('')}</div>
  <div class="recent"><div class="rh"><span>Últimas conversas</span><a data-go="chat">Ver tudo →</a></div>
  ${recent.map(m => `<div class="ri" data-go="chat"><span class="ic">💬</span><div><b>${esc(m.txt.replace(/^\[foto\]\s*/, '📷 ') || 'Foto')}</b><small class="muted">${new Date(m.t).toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' })}</small></div>›</div>`).join('') || '<div class="ri" data-go="chat"><span class="ic">✨</span><div><b>Comece uma conversa</b><small class="muted">Toque para falar com o Max</small></div>›</div>'}</div>`;
  Mascot.mount($('#heroM'));
  view.querySelectorAll('[data-go]').forEach(c => c.onclick = () => go(c.dataset.go));
};
/* Barra de navegação inferior */
document.body.insertAdjacentHTML('beforeend', `<nav class="nav">${[['home', 'home', 'Início'], ['chat', 'chat', 'Conversa'], ['ideas', 'bulb', 'Ideias'], ['settings', 'gear', 'Ajustes']].map(n => `<button data-nav="${n[0]}">${ico(n[1])}${n[2]}</button>`).join('')}</nav>`);
document.querySelectorAll('[data-nav]').forEach(b => b.onclick = () => go(b.dataset.nav));

/* ---------- MINI CARTÃO (abre ao tocar no Max sobre outros apps) ---------- */
const AI_BTN = [['claude', '✳', '#E07A4F', 'Claude'], ['chatgpt', '◎', '#E8E8E8', 'ChatGPT'], ['gemini', '✦', '#7AA7FF', 'Gemini']];
routes.mini = () => {
  view.innerHTML = `<div class="mhead"><div class="mav" id="mav"></div><div style="flex:1"><b>${esc(Settings.name)}</b><span class="dot"></span><div class="muted">${AI.ready() ? 'Online · ' + AI_NAMES[Settings.aiProvider] : 'Online'}</div></div><button class="icon-btn" id="cls" aria-label="Fechar">✕</button></div>
  <div class="chat-log mlog" id="log"></div><div class="status" id="st"></div>
  <div class="composer mini-comp"><textarea id="in" rows="1" placeholder="O que você quer fazer?"></textarea>
   <div class="row"><button type="button" class="icon-btn mic" id="mic" aria-label="Microfone">🎤</button><span style="flex:1"></span><button class="ask" id="send">➤ Perguntar</button></div></div>
  <div class="aibtns">${AI_BTN.map(a => `<button data-ai="${a[0]}" class="${Settings.aiProvider === a[0] && AI.key(a[0]) ? 'on' : ''}"><i style="color:${a[2]}">${a[1]}</i>${a[3]}</button>`).join('')}</div>`;
  Mascot.mount($('#mav'));
  const log = $('#log'), inp = $('#in');
  const send = () => { const v = inp.value; if (!v.trim()) return; inp.value = ''; handleUser(v, log, true); };
  $('#send').onclick = send; inp.onkeydown = (e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send(); } };
  $('#cls').onclick = () => Native.closeMini();
  $('#mic').onclick = async () => { const t = await listenInto(inp, $('#st'), $('#mic')); if (t) { inp.value = ''; handleUser(t, log, true); } };
  view.querySelectorAll('[data-ai]').forEach(b => b.onclick = async () => {
    const id = b.dataset.ai;
    if (AI.key(id)) { Settings.aiProvider = id; saveSettings(); go('mini', false); return toast(AI_NAMES[id] + ' selecionado'); }
    const a = AIS.find(x => x.id === id); try { await Native.openApp(a.pkg); } catch { Native.openUrl(a.url); }
  });
};

/* ---------- CONVERSA ---------- */
let speaking = false;
async function maxSay(txt) {
  if (!Settings.speakReplies) return;
  Mascot.mood('talk'); speaking = true;
  try { await Native.speak(txt.slice(0, 600), { rate: Settings.voiceRate, volume: Settings.voiceVol }); } catch {}
  setTimeout(() => { speaking = false; Mascot.mood('look'); }, Math.min(8000, 400 + txt.length * 55));
}
async function handleUser(text, logEl, mini, image, thumb) {
  if (!text.trim() && !image) return;
  const hist = Store.get('chat', []);
  hist.push({ who: 'u', txt: (image ? '[foto] ' : '') + text, t: Date.now() });
  const um = addMsg(logEl, 'u', text);
  if (thumb) { const im = new Image(); im.src = thumb; im.className = 'thumb'; um.prepend(im); }
  const thinking = addMsg(logEl, 'm', 'Pensando'); thinking.classList.add('thinking'); Mascot.mood('think');
  Store.set('chat', hist.slice(-300));
  let ans; try { ans = await Brain.reply(text, image); } catch (e) { ans = 'Erro: ' + e.message; }
  thinking.classList.remove('thinking'); setMsg(thinking, ans);
  hist.push({ who: 'm', txt: ans, t: Date.now() }); Store.set('chat', hist.slice(-300));
  Mascot.mood('happy', 1200); maxSay(ans);
  if (!mini) window.scrollTo(0, document.body.scrollHeight);
}
function md(t) { return esc(t).replace(/```([\s\S]*?)```/g, '<pre class="pre">$1</pre>').replace(/`([^`]+)`/g, '<code>$1</code>').replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/^#+\s*(.+)$/gm, '<b>$1</b>').replace(/^[-*]\s+/gm, '• '); }
function setMsg(d, txt) { d.dataset.raw = txt; if (d.classList.contains('m')) { d.innerHTML = md(txt) + '<button class="copy" title="Copiar">⧉</button>'; d.querySelector('.copy').onclick = () => copyText(txt); } else d.textContent = txt; }
function addMsg(el, who, txt) { const d = document.createElement('div'); d.className = 'msg ' + who; setMsg(d, txt); el.appendChild(d); el.scrollTop = el.scrollHeight; return d; }
async function copyText(t) { try { await navigator.clipboard.writeText(t); } catch { const a = document.createElement('textarea'); a.value = t; document.body.appendChild(a); a.select(); document.execCommand('copy'); a.remove(); } toast('Copiado.'); }
async function listenInto(input, statusEl, btn) {
  btn && btn.classList.add('on'); statusEl && (statusEl.textContent = 'Ouvindo...'); Mascot.mood('attn');
  try { const txt = await Native.listen(); input.value = txt; return txt; }
  catch (e) { toast(e.message); return ''; }
  finally { btn && btn.classList.remove('on'); statusEl && (statusEl.textContent = ''); Mascot.mood('look'); }
}
routes.chat = () => {
  const mini = document.body.classList.contains('mini');
  view.innerHTML = `<div class="btns" style="margin-bottom:10px">${mini ? '<button class="sec" id="cls">✕ Fechar</button><button class="sec" id="full">Abrir app</button>' : ''}<button class="sec" id="clr">Nova conversa</button><span class="tag ${AI.ready() ? 'ok' : ''}" style="align-self:center">${AI.ready() ? AI_NAMES[Settings.aiProvider] : 'Offline'}</span><button class="sec" id="mute">${Settings.speakReplies ? '🔊 Voz ligada' : '🔇 Voz desligada'}</button></div>
  <div class="chat-log" id="log"></div>
  <div class="chat-bar"><div class="status" id="st"></div><div class="composer">
    <div id="att" class="att-prev" hidden></div>
    <textarea id="in" rows="1" placeholder="Pergunte qualquer coisa ao ${esc(Settings.name)}..." autocomplete="off"></textarea>
    <div class="row"><label class="icon-btn plus" title="Anexar foto">＋<input type="file" accept="image/*" id="img" hidden></label><span style="flex:1"></span>
    <button type="button" class="icon-btn mic" id="mic" aria-label="Microfone">🎤</button><button class="icon-btn send" id="send" aria-label="Enviar">↑</button></div></div></div>`;
  const log = $('#log');
  const hist = Store.get('chat', []);
  if (mini) { $('#cls').onclick = () => Native.closeMini(); $('#full').onclick = () => Native.openApp('com.max.assistente').catch(() => {}); }
  if (!hist.length) addMsg(log, 'm', AI.ready() ? `Oi! Pode perguntar qualquer coisa, pedir textos, roteiros, contas... ou mandar eu abrir apps e ligar para sua mãe.` : `Olá! Experimente: "abre o WhatsApp", "ligar para minha mãe", "lembra que minha cor preferida é azul". Para conversar sobre qualquer assunto, conecte uma IA em "Inteligências Artificiais".`);
  hist.forEach(m => addMsg(log, m.who, m.txt));
  window.scrollTo(0, document.body.scrollHeight);
  let pic = null; // { img, b64, url }
  const inp = $('#in'), grow = () => { inp.style.height = 'auto'; inp.style.height = Math.min(160, inp.scrollHeight) + 'px'; };
  inp.oninput = grow;
  const send = () => { const v = inp.value; if (!v.trim() && !pic) return; inp.value = ''; grow(); const p = pic; pic = null; $('#att').hidden = true; handleUser(v, log, mini, p && p.b64, p && p.url); };
  $('#send').onclick = send;
  inp.onkeydown = (e) => { if (e.key === 'Enter' && !e.shiftKey && !('ontouchstart' in window)) { e.preventDefault(); send(); } };
  $('#img').onchange = async (e) => {
    const f = e.target.files[0]; e.target.value = ''; if (!f) return;
    try {
      const img = await Photo.load(f); pic = { img, b64: Photo.forAI(img), url: img.src, name: f.name };
      $('#att').hidden = false;
      $('#att').innerHTML = `<img src="${pic.url}" alt=""><button class="sec" id="enh">✨ Melhorar</button><button class="sec" id="rmv">✕</button>`;
      $('#rmv').onclick = () => { pic = null; $('#att').hidden = true; };
      $('#enh').onclick = () => {
        $('#enh').textContent = 'Melhorando...'; $('#enh').disabled = true;
        setTimeout(() => {
          const out = Photo.enhance(pic.img);
          const d = addMsg(log, 'm', 'Foto melhorada (nitidez, luz e cor ajustadas; nada do conteúdo foi alterado). Toque para salvar:');
          d.insertAdjacentHTML('beforeend', `<img class="thumb big" src="${out}" alt=""><a class="btn" style="display:inline-block;margin-top:6px;text-decoration:none" download="max-melhorada-${Date.now()}.jpg" href="${out}">⬇ Salvar foto</a>`);
          Store.log('Foto melhorada'); pic = null; $('#att').hidden = true; window.scrollTo(0, document.body.scrollHeight);
        }, 30);
      };
    } catch (err) { toast(err.message); }
  };
  $('#mic').onclick = async () => { const t = await listenInto(inp, $('#st'), $('#mic')); if (t) { inp.value = ''; handleUser(t, log, mini, pic && pic.b64, pic && pic.url); pic = null; $('#att').hidden = true; } };
  $('#clr').onclick = () => { if (confirm('Começar nova conversa? A atual será apagada.')) { Store.set('chat', []); go('chat', false); } };
  $('#mute').onclick = () => { Settings.speakReplies = !Settings.speakReplies; saveSettings(); if (!Settings.speakReplies) Native.stopSpeak(); go('chat', false); };
};

/* ---------- INTELIGÊNCIAS ARTIFICIAIS ---------- */
const AIS = [
  { id: 'chatgpt', name: 'ChatGPT', ic: '🟢', pkg: 'com.openai.chatgpt', url: 'https://chatgpt.com/' },
  { id: 'gemini', name: 'Gemini', ic: '🔷', pkg: 'com.google.android.apps.bard', url: 'https://gemini.google.com/' },
  { id: 'claude', name: 'Claude', ic: '🟠', pkg: 'com.anthropic.claude', url: 'https://claude.ai/' }
];
routes.ai = () => {
  const keys = Store.get('aiKeys', {});
  view.innerHTML = `<div class="panel"><h3>IA usada no chat do Max</h3><p class="muted">Cole a chave de API da sua conta. Ela fica salva <b>só neste celular</b> e é enviada apenas ao serviço escolhido.</p>
   <select id="pv">${Object.entries(AI_NAMES).map(([k, n]) => `<option value="${k}" ${Settings.aiProvider === k ? 'selected' : ''}>${n}${keys[k] ? ' ✔' : ''}</option>`).join('')}</select><div style="height:8px"></div>
   <input id="ky" type="password" placeholder="Chave de API" autocomplete="off"><div style="height:8px"></div>
   <input id="md" placeholder="Modelo"><div class="muted" id="hl" style="margin-top:6px"></div>
   <div class="btns"><button id="sv">Salvar</button><button class="sec" id="ts">Testar</button><button class="danger" id="rm">Remover chave</button></div><div class="muted" id="res" style="margin-top:6px"></div></div>` +
  AIS.map(a => `<div class="panel"><div class="list-item" style="border:0;padding:0"><b>${a.ic} ${a.name}</b><span class="tag ${keys[a.id] ? 'ok' : ''}">${keys[a.id] ? 'Chave salva' : 'Sem chave'}</span></div>
    <div class="btns"><button data-app="${a.id}">Abrir app oficial</button><button class="sec" data-web="${a.id}">Abrir site</button><button class="sec" data-key="${a.id}">Criar chave de API</button></div></div>`).join('') +
  `<details><summary>Avançado: servidor próprio (proxy)</summary><p class="muted">Opcional, se preferir deixar as chaves num servidor seu (pasta ai-proxy/).</p>
   <input id="px" placeholder="https://seu-servidor" value="${esc(Settings.aiProxyUrl)}"><div style="height:8px"></div><input id="tk" type="password" placeholder="MAX_APP_TOKEN" value="${esc(Store.get('aiToken', ''))}"><div class="btns"><button class="sec" id="spx">Salvar servidor</button></div></details>`;
  const HELP = { claude: 'console.anthropic.com → API Keys (a API é cobrada à parte da assinatura do Claude).', chatgpt: 'platform.openai.com → API keys (cobrada à parte do ChatGPT Plus).', gemini: 'aistudio.google.com → Get API key (tem cota gratuita).' };
  const KEYURL = { claude: 'https://console.anthropic.com/settings/keys', chatgpt: 'https://platform.openai.com/api-keys', gemini: 'https://aistudio.google.com/apikey' };
  const fill = () => { const p = $('#pv').value; $('#ky').value = keys[p] || ''; $('#md').value = AI.model(p); $('#hl').textContent = 'Onde pegar: ' + HELP[p]; };
  $('#pv').onchange = fill; fill();
  const save = () => { const p = $('#pv').value; keys[p] = $('#ky').value.trim(); Store.set('aiKeys', keys); Settings.aiProvider = p; Settings.aiModels = { ...(Settings.aiModels || {}), [p]: $('#md').value.trim() || AI_DEFAULT_MODEL[p] }; saveSettings(); };
  $('#sv').onclick = () => { save(); toast('Salvo. ' + AI_NAMES[Settings.aiProvider] + ' será usado no chat.'); go('ai', false); };
  $('#rm').onclick = () => { delete keys[$('#pv').value]; Store.set('aiKeys', keys); toast('Chave removida.'); go('ai', false); };
  $('#ts').onclick = async () => { save(); $('#res').textContent = 'Testando...'; try { const r = await AI.chat([{ role: 'user', content: 'Diga só: Max conectado!' }], 'Responda em português.'); $('#res').textContent = '✔ ' + r; } catch (e) { $('#res').textContent = '✖ ' + e.message; } };
  const byId = (id) => AIS.find(a => a.id === id);
  view.querySelectorAll('[data-app]').forEach(b => b.onclick = async () => { const a = byId(b.dataset.app); try { await Native.openApp(a.pkg); } catch { Native.openUrl(a.url); } });
  view.querySelectorAll('[data-web]').forEach(b => b.onclick = () => Native.openUrl(byId(b.dataset.web).url));
  view.querySelectorAll('[data-key]').forEach(b => b.onclick = () => Native.openUrl(KEYURL[b.dataset.key]));
  $('#spx').onclick = () => { Settings.aiProxyUrl = $('#px').value.trim(); Store.set('aiToken', $('#tk').value.trim()); saveSettings(); toast('Servidor salvo.'); };
};

/* ---------- HABILIDADES ---------- */
routes.skills = () => {
  view.innerHTML = `<div class="panel"><h3>Ensinar uma habilidade</h3><p class="muted">Também dá pelo chat: <i>"Max, aprende: quando eu disser bom dia família, responda Bom dia, gente!"</i> ou <i>"...quando eu disser música, abra o Spotify"</i>.</p>
   <input id="g" placeholder="Quando eu disser... (ex.: modo estudo)"><div style="height:8px"></div>
   <select id="tp">${Object.entries(Skills.TIPOS).map(([k, v]) => `<option value="${k}">${v}</option>`).join('')}</select><div style="height:8px"></div>
   <textarea id="v" placeholder="O que o Max deve fazer / responder"></textarea><div class="btns"><button id="add">Ensinar</button></div></div>
   <div class="panel"><h3>Habilidades ensinadas</h3><div id="lst"></div></div>
   <div class="panel"><h3>O que o Max já sabe fazer</h3><div class="muted">• Conversar sobre qualquer assunto, escrever textos, roteiros e código (com IA conectada)<br>• Abrir aplicativos instalados<br>• Ligar para sua mãe (abre o discador)<br>• Guardar e lembrar informações sobre você<br>• Lanterna, volume, bateria, data e hora, contas<br>• Gerar ideias de vídeo para o Regras Aqui<br>• Consultar a biblioteca offline<br>• Conectar com seu PC Windows</div></div>`;
  const render = () => { $('#lst').innerHTML = Skills.all().map(s => `<div class="list-item"><div><b>"${esc(s.gatilho)}"</b><div class="muted">${esc(Skills.TIPOS[s.tipo])}: ${esc(s.valor)}</div></div><button class="sec" data-d="${s.id}">🗑️</button></div>`).join('') || '<span class="muted">Nenhuma ainda.</span>';
    $('#lst').querySelectorAll('[data-d]').forEach(b => b.onclick = () => { Skills.del(b.dataset.d); render(); }); };
  $('#add').onclick = () => { const g = $('#g').value.trim(), v = $('#v').value.trim(); if (!g || !v) return toast('Preencha os dois campos.'); Skills.add(g, $('#tp').value, v); $('#g').value = $('#v').value = ''; toast('Habilidade aprendida!'); render(); };
  render();
};

/* ---------- APLICATIVOS ---------- */
routes.apps = async () => {
  view.innerHTML = `<input id="q" placeholder="Pesquisar aplicativo..."><div class="panel" style="margin-top:10px" id="lst"><span class="muted">Carregando...</span></div>`;
  let apps;
  try { apps = await Native.listApps(); } catch (e) { $('#lst').innerHTML = `<p class="muted">${esc(e.message)}</p><p class="muted">No APK, esta tela lista os apps instalados e abre qualquer um deles.</p>`; return; }
  apps.sort((a, b) => a.label.localeCompare(b.label));
  const render = () => { const q = Memory.norm($('#q').value); $('#lst').innerHTML = apps.filter(a => !q || Memory.norm(a.label).includes(q)).map(a => `<div class="list-item"><span>${esc(a.label)}</span><button class="sec" data-p="${esc(a.pkg)}">Abrir</button></div>`).join('') || '<span class="muted">Nada encontrado.</span>'; $('#lst').querySelectorAll('[data-p]').forEach(b => b.onclick = () => Native.openApp(b.dataset.p).then(() => Store.log('Abriu ' + b.dataset.p)).catch(e => toast(e.message))); };
  $('#q').oninput = render; render();
};

/* ---------- MINHA MEMÓRIA ---------- */
routes.memory = () => {
  view.innerHTML = `<div class="panel"><h3>Nova informação</h3>
   <select id="tp"><option>preferência</option><option>nome/apelido</option><option>lembrete</option><option>anotação</option></select><div style="height:8px"></div>
   <input id="k" placeholder="Assunto (ex.: minha cor preferida)"><div style="height:8px"></div><textarea id="v" placeholder="Valor (ex.: azul)"></textarea>
   <div class="btns"><button id="add">Salvar</button></div></div>
   <input id="q" placeholder="Pesquisar na memória..."><div class="panel" style="margin-top:10px" id="lst"></div>
   <div class="btns"><button class="danger" id="wipe">Apagar toda a memória</button></div>`;
  let editing = null;
  const render = () => {
    const q = Memory.norm($('#q').value), l = Memory.all().filter(i => !q || Memory.norm(i.chave + ' ' + i.valor).includes(q));
    $('#lst').innerHTML = l.map(i => `<div class="list-item"><div><span class="tag">${esc(i.tipo)}</span> <b>${esc(i.chave)}</b><div class="muted">${esc(i.valor)}</div></div><div class="row"><button class="sec" data-e="${i.id}">✏️</button><button class="sec" data-d="${i.id}">🗑️</button></div></div>`).join('') || '<span class="muted">Nada salvo ainda. Você também pode dizer: "Max, lembra que minha cor preferida é azul".</span>';
    $('#lst').querySelectorAll('[data-d]').forEach(b => b.onclick = () => { if (confirm('Excluir?')) { Memory.del(b.dataset.d); render(); } });
    $('#lst').querySelectorAll('[data-e]').forEach(b => b.onclick = () => { const i = Memory.all().find(x => x.id === b.dataset.e); editing = i.id; $('#tp').value = i.tipo; $('#k').value = i.chave; $('#v').value = i.valor; $('#add').textContent = 'Atualizar'; window.scrollTo(0, 0); });
  };
  $('#add').onclick = () => {
    const k = $('#k').value.trim(), v = $('#v').value.trim(); if (!k || !v) return toast('Preencha assunto e valor.');
    if (editing) { const l = Memory.all(), i = l.find(x => x.id === editing); Object.assign(i, { tipo: $('#tp').value, chave: k, valor: v, t: Date.now() }); Memory.save(l); editing = null; $('#add').textContent = 'Salvar'; }
    else Memory.put($('#tp').value, k, v);
    $('#k').value = $('#v').value = ''; toast('Informação salva.'); render();
  };
  $('#q').oninput = render;
  $('#wipe').onclick = () => { if (confirm('Apagar toda a memória?')) { Memory.save([]); render(); } };
  render();
};

/* ---------- BIBLIOTECA OFFLINE ---------- */
routes.library = () => {
  view.innerHTML = `<input id="q" placeholder="Pesquisar em todos os assuntos..."><div id="lst" style="margin-top:10px"></div>`;
  const render = () => {
    const q = Memory.norm($('#q').value);
    $('#lst').innerHTML = Object.entries(LIBRARY).map(([cat, items], ci) => {
      const f = items.filter(([t, a]) => !q || Memory.norm(t + ' ' + a).includes(q)); if (!f.length) return '';
      return `<details ${q ? 'open' : ''}><summary>${cat} <span class="tag">${f.length}</span></summary>
        <input data-c="${ci}" placeholder="Pesquisar em ${cat}..." style="margin:8px 0">
        <div data-l="${ci}">${f.map(([t, a]) => `<div class="list-item" data-txt="${esc(Memory.norm(t + ' ' + a))}"><div><b>${esc(t)}</b><div class="muted">${esc(a)}</div></div></div>`).join('')}</div></details>`;
    }).join('') || '<p class="muted">Nada encontrado.</p>';
    $('#lst').querySelectorAll('[data-c]').forEach(inp => inp.oninput = () => { const s = Memory.norm(inp.value); $(`[data-l="${inp.dataset.c}"]`).querySelectorAll('.list-item').forEach(r => r.style.display = r.dataset.txt.includes(s) ? '' : 'none'); });
  };
  $('#q').oninput = render; render();
};

/* ---------- FERRAMENTAS ---------- */
routes.tools = () => {
  view.innerHTML = `<div class="panel"><h3>Data e horário</h3><div id="clk" style="font-size:22px"></div></div>
  <div class="panel"><h3>Bateria</h3><div id="bat" class="muted">—</div><div class="btns"><button class="sec" id="bb">Atualizar</button></div></div>
  <div class="panel"><h3>Lanterna</h3><div class="btns"><button id="ton">Ligar</button><button class="sec" id="toff">Desligar</button></div></div>
  <div class="panel"><h3>Volume do sistema</h3><div class="btns"><button id="vu">＋ Aumentar</button><button class="sec" id="vd">－ Diminuir</button></div></div>
  <div class="panel"><h3>Calculadora</h3><div class="row"><input id="ce" placeholder="Ex.: (12+8)*3/2" inputmode="decimal"><button id="cb">=</button></div><div id="cr" style="font-size:20px;margin-top:8px"></div></div>
  <div class="panel"><h3>Câmera e compartilhamento</h3><div class="btns"><button id="cam">Abrir Câmera e Galeria</button></div></div>
  <div class="panel"><h3>Histórico de atividades</h3><div id="act"></div><div class="btns"><button class="sec" id="ca">Limpar histórico</button></div></div>`;
  const tick = () => { if (!$('#clk')) return clearInterval(tick.i); $('#clk').textContent = new Date().toLocaleString('pt-BR', { dateStyle: 'full', timeStyle: 'medium' }); };
  tick(); tick.i = setInterval(tick, 1000);
  const bat = () => Native.battery().then(b => $('#bat').textContent = `${b.level}%${b.charging ? ' — carregando' : ''}`).catch(e => $('#bat').textContent = e.message);
  bat(); $('#bb').onclick = bat;
  const act = (p, msg) => p.then(() => { toast(msg); Store.log(msg); }).catch(e => toast(e.message));
  $('#ton').onclick = () => act(Native.torch(true), 'Lanterna ligada'); $('#toff').onclick = () => act(Native.torch(false), 'Lanterna desligada');
  $('#vu').onclick = () => act(Native.volume('up'), 'Volume aumentado'); $('#vd').onclick = () => act(Native.volume('down'), 'Volume diminuído');
  const calc = () => { const r = Brain.calc($('#ce').value); $('#cr').textContent = r === null ? 'Expressão inválida' : '= ' + String(r).replace('.', ','); };
  $('#cb').onclick = calc; $('#ce').onkeydown = (e) => e.key === 'Enter' && calc();
  $('#cam').onclick = () => go('camera');
  const ra = () => { const a = Store.get('activity', []); $('#act').innerHTML = a.slice(0, 30).map(x => `<div class="list-item"><span>${esc(x.txt)}</span><small class="muted">${new Date(x.t).toLocaleString('pt-BR')}</small></div>`).join('') || '<span class="muted">Sem atividades.</span>'; };
  $('#ca').onclick = () => { Store.set('activity', []); ra(); }; ra();
};

/* ---------- CÂMERA E GALERIA ---------- */
routes.camera = () => {
  view.innerHTML = `<div class="panel"><h3>Capturar</h3><p class="muted">Usa a câmera do Android (o sistema pede permissão na primeira vez).</p>
   <div class="btns"><label class="btn">📸 Tirar foto<input hidden type="file" accept="image/*" capture="environment" id="ph"></label>
   <label class="btn">🎥 Gravar vídeo<input hidden type="file" accept="video/*" capture="environment" id="vi"></label>
   <label class="btn sec" style="background:var(--p2)">🖼️ Escolher da galeria<input hidden type="file" accept="image/*,video/*" multiple id="ga"></label></div></div>
   <div class="panel media" id="pv"><span class="muted">Nenhuma mídia selecionada.</span></div>`;
  let files = [];
  const show = (e) => {
    files = [...e.target.files]; if (!files.length) return;
    $('#pv').innerHTML = files.map((f, i) => { const u = URL.createObjectURL(f); return (f.type.startsWith('video') ? `<video src="${u}" controls></video>` : `<img src="${u}" alt="">`) + `<div class="btns"><button data-s="${i}">Compartilhar</button><a class="btn sec" style="background:var(--p2);text-decoration:none" download="${esc(f.name)}" href="${u}">Salvar</a></div>`; }).join('');
    Store.log(`Mídia selecionada (${files.length})`);
    $('#pv').querySelectorAll('[data-s]').forEach(b => b.onclick = async () => {
      const f = files[+b.dataset.s];
      if (navigator.canShare && navigator.canShare({ files: [f] })) { try { await navigator.share({ files: [f], title: 'Max' }); } catch {} }
      else toast('Compartilhamento de arquivo não suportado neste WebView. Use "Salvar" e compartilhe pela galeria.', 4000);
    });
  };
  ['#ph', '#vi', '#ga'].forEach(s => $(s).onchange = show);
};

/* ---------- MEU COMPUTADOR ---------- */
async function pcCall(path, body) {
  const pc = Store.get('pc', {}); if (!pc.host) throw new Error('Computador não configurado.');
  const ts = Date.now().toString(), payload = path + ts + (body ? JSON.stringify(body) : '');
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(pc.token || ''), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  const sig = [...new Uint8Array(await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(payload)))].map(b => b.toString(16).padStart(2, '0')).join('');
  const r = await fetch(`http://${pc.host}:${pc.port || 8765}${path}`, { method: body ? 'POST' : 'GET', headers: { 'Content-Type': 'application/json', 'X-Max-Ts': ts, 'X-Max-Sig': sig }, body: body ? JSON.stringify(body) : undefined, signal: AbortSignal.timeout(5000) });
  if (!r.ok) throw new Error('HTTP ' + r.status); return r.json();
}
routes.pc = () => {
  const pc = Store.get('pc', {});
  view.innerHTML = `<div class="panel"><h3>Estado</h3><div class="list-item"><span>Computador</span><b id="nm">${esc(pc.name || '—')}</b></div><div class="list-item"><span>Status</span><span class="tag" id="stt">verificando...</span></div><div class="btns"><button class="sec" id="chk">Verificar agora</button></div></div>
  <div class="panel"><h3>Pareamento</h3><p class="muted">1) No Windows, rode <code>pc-client/max_pc_server.py</code>. 2) Ele mostra IP e um <b>código de pareamento</b>. 3) Digite abaixo. Celular e PC precisam estar na mesma rede Wi‑Fi.</p>
   <div class="row"><input id="ip" placeholder="IP do PC (ex.: 192.168.0.10)" value="${esc(pc.host || '')}"><input id="pt" placeholder="Porta" value="${pc.port || 8765}" style="max-width:90px"></div><div style="height:8px"></div>
   <input id="cd" placeholder="Código de pareamento (6 dígitos)" inputmode="numeric"><div class="btns"><button id="pair">Parear</button><button class="danger" id="unp">Desparear</button></div></div>
  <div class="panel"><h3>Ações</h3><div class="btns"><button class="sec" data-a="lock">Bloquear tela do PC</button><button class="sec" data-a="notify">Enviar aviso ao PC</button></div></div>
  <div class="panel"><h3>Histórico de conexão</h3><div id="hs"></div></div>`;
  const hist = (m) => { const h = Store.get('pcHist', []); if (m) { h.unshift({ t: Date.now(), m }); Store.set('pcHist', h.slice(0, 50)); } $('#hs').innerHTML = h.slice(0, 20).map(x => `<div class="list-item"><span>${esc(x.m)}</span><small class="muted">${new Date(x.t).toLocaleString('pt-BR')}</small></div>`).join('') || '<span class="muted">Sem histórico.</span>'; };
  const check = async () => { try { const r = await pcCall('/status'); $('#stt').textContent = 'online'; $('#stt').className = 'tag ok'; $('#nm').textContent = r.name; } catch (e) { $('#stt').textContent = 'offline'; $('#stt').className = 'tag'; } };
  $('#chk').onclick = check; hist(); if (pc.host) check(); else $('#stt').textContent = 'não pareado';
  $('#pair').onclick = async () => {
    const host = $('#ip').value.trim(), port = $('#pt').value.trim() || 8765, code = $('#cd').value.trim();
    try {
      const r = await fetch(`http://${host}:${port}/pair`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ code, device: 'Max Android' }), signal: AbortSignal.timeout(6000) });
      if (!r.ok) throw new Error(r.status === 403 ? 'Código incorreto ou expirado.' : 'HTTP ' + r.status);
      const j = await r.json(); Store.set('pc', { host, port, token: j.token, name: j.name }); hist('Pareado com ' + j.name); toast('Pareado!'); go('pc', false);
    } catch (e) { toast('Falha no pareamento: ' + e.message, 4000); hist('Falha no pareamento'); }
  };
  $('#unp').onclick = () => { Store.set('pc', {}); hist('Despareado'); go('pc', false); };
  view.querySelectorAll('[data-a]').forEach(b => b.onclick = async () => {
    const body = { action: b.dataset.a }; if (body.action === 'notify') { body.text = prompt('Mensagem para o PC:'); if (!body.text) return; }
    try { await pcCall('/action', body); toast('Enviado.'); hist('Ação: ' + body.action); } catch (e) { toast(e.message); }
  });
};

/* ---------- GERADOR DE IDEIAS ---------- */
routes.ideas = () => {
  view.innerHTML = `<div class="panel"><div class="pre" id="out"></div><div class="btns"><button id="nw">🎲 Outra ideia</button><button class="sec" id="cp">Copiar roteiro</button><button class="sec" id="sv">Salvar projeto</button></div>
   <div class="row" style="margin-top:10px"><input id="th" placeholder="Tema opcional (ex.: escola, futebol, terror)"><button id="ai">✨ Gerar com IA</button></div></div>
  <div class="panel"><h3>Projetos salvos</h3><div id="sl"></div></div>`;
  let cur = Store.get('lastIdea') || Ideas.generate();
  const show = () => { $('#out').textContent = cur.text; Store.set('lastIdea', cur); };
  const list = () => { const s = Store.get('projects', []); $('#sl').innerHTML = s.map((p, i) => `<div class="list-item"><span>${esc(p.title)}</span><div class="row"><button class="sec" data-o="${i}">Ver</button><button class="sec" data-d="${i}">🗑️</button></div></div>`).join('') || '<span class="muted">Nenhum projeto salvo.</span>';
    $('#sl').querySelectorAll('[data-o]').forEach(b => b.onclick = () => { cur = s[+b.dataset.o]; show(); window.scrollTo(0, 0); });
    $('#sl').querySelectorAll('[data-d]').forEach(b => b.onclick = () => { s.splice(+b.dataset.d, 1); Store.set('projects', s); list(); }); };
  $('#nw').onclick = () => { cur = Ideas.generate(); show(); Mascot.mood('happy', 900); };
  $('#cp').onclick = async () => { try { await navigator.clipboard.writeText(cur.text); toast('Roteiro copiado.'); } catch { const t = document.createElement('textarea'); t.value = cur.text; document.body.appendChild(t); t.select(); document.execCommand('copy'); t.remove(); toast('Roteiro copiado.'); } };
  $('#sv').onclick = () => { const s = Store.get('projects', []); s.unshift({ ...cur, t: Date.now() }); Store.set('projects', s); toast('Projeto salvo.'); list(); };
  $('#ai').onclick = async () => {
    if (!AI.ready()) return toast('Conecte uma IA em "Inteligências Artificiais" primeiro.');
    $('#out').textContent = 'Criando roteiro'; $('#out').classList.add('thinking');
    const prev = Store.get('projects', []).slice(0, 10).map(p => p.title).join('; ');
    try {
      const txt = await AI.chat([{ role: 'user', content: `Crie 1 roteiro ORIGINAL e viral para o canal "Regras Aqui" (vídeo vertical de 1 a 3 min). Formato: título "Nessa cidade, ...", depois GANCHO (0-5 s), A REGRA, PERSONAGEM, PROBLEMA, DESENVOLVIMENTO, REVIRAVOLTA, FINAL SURPREENDENTE, NARRAÇÃO COMPLETA e CTA. ${$('#th').value ? 'Tema: ' + $('#th').value + '.' : ''} Não repita estas ideias: ${prev || 'nenhuma'}.` }], 'Você é roteirista de vídeos curtos virais em português do Brasil. Ideias absurdas, criativas, com reviravolta forte e sem repetir clichês.');
      cur = { title: (txt.match(/Nessa cidade[^\n]*/i) || ['Roteiro com IA'])[0].replace(/[*#]/g, '').slice(0, 90), text: txt.replace(/\*\*/g, '') };
    } catch (e) { toast('Erro na IA: ' + e.message); }
    $('#out').classList.remove('thinking'); show();
  };
  show(); list();
};

/* ---------- CONFIGURAÇÕES ---------- */
routes.settings = () => {
  const f = (id, label, input) => `<label class="muted" for="${id}">${label}</label>${input}<div style="height:10px"></div>`;
  const rng = (id, min, max, st, v) => `<input type="range" id="${id}" min="${min}" max="${max}" step="${st}" value="${v}" style="padding:0">`;
  view.innerHTML = `<div class="panel"><h3>Assistente</h3>
   ${f('un', 'Seu nome', `<input id="un" value="${esc(Settings.userName || '')}" placeholder="Ex.: Theo">`)}
   ${f('nm', 'Nome do assistente', `<input id="nm" value="${esc(Settings.name)}">`)}
   ${f('lg', 'Idioma', `<select id="lg"><option value="pt-BR">Português (Brasil)</option></select>`)}
   ${f('mom', 'Número da mãe', `<input id="mom" inputmode="tel" value="${esc(Settings.momNumber)}">`)}</div>
  <div class="panel"><h3>Voz</h3>
   ${f('sp', 'Ler respostas em voz alta', `<select id="sp"><option value="1">Sim</option><option value="0">Não</option></select>`)}
   ${f('vv', 'Volume da voz', rng('vv', 0, 1, .1, Settings.voiceVol))}${f('vr', 'Velocidade da fala', rng('vr', .5, 2, .1, Settings.voiceRate))}
   <button class="sec" id="tv">Testar voz</button></div>
  <div class="panel"><h3>Mascote</h3>
   ${f('ms', 'Tamanho', rng('ms', 36, 96, 2, Settings.mascotSize))}${f('ma', 'Transparência', rng('ma', .3, 1, .05, Settings.mascotAlpha))}${f('mt', 'Posição vertical (%)', rng('mt', 10, 85, 1, Settings.mascotTop))}
   ${f('mv', 'Mascote no app', `<select id="mv"><option value="1">Mostrar</option><option value="0">Esconder</option></select>`)}
   ${f('an', 'Animações', `<select id="an"><option value="1">Ativadas</option><option value="0">Desativadas</option></select>`)}
   ${f('th', 'Tema', `<select id="th"><option>escuro</option></select>`)}</div>
  <div class="panel"><h3>Mascote sobre outros aplicativos</h3><p class="muted">Requer a permissão "Sobrepor a outros apps". O Max fica na borda direita; arraste para cima/baixo e toque para abrir a conversa.</p>
   ${f('om', 'Formato', `<select id="om"><option value="lado">Rostinho espiando no canto direito</option><option value="ilha">Ilha no topo da tela</option></select>`)}
   <div class="muted" id="ovs"></div><div class="btns"><button id="ovp">Conceder permissão</button><button id="ovon">Ativar</button><button class="sec" id="ovoff">Desativar</button></div></div>
  <div class="panel"><h3>Permissões (Xiaomi / Redmi / POCO)</h3><p class="muted">No Xiaomi, libere em <b>Outras permissões</b>: "Exibir janelas pop-up", "Exibir janelas pop-up enquanto em segundo plano" e "Mostrar na tela de bloqueio". Depois ative o <b>Início automático</b> e deixe a bateria em <b>Sem restrições</b>.</p>
   <div class="btns"><button id="mic">🎤 Permitir microfone</button><button id="xp">Outras permissões (Xiaomi)</button><button class="sec" id="xa">Início automático</button><button class="sec" id="xb">Bateria sem restrições</button></div></div>
  <div class="panel"><h3>Permissões e dados</h3><div class="btns"><button class="sec" id="perm">Abrir permissões do app</button><button class="sec" id="mem">Gerenciar memória</button><button class="danger" id="wipe">Apagar todos os dados locais</button></div></div>
  <div class="panel"><h3>Sobre</h3><p class="muted">Max 1.0.0 — assistente pessoal. Dados guardados apenas neste aparelho. ${Native.isApp ? 'Rodando como app Android.' : 'Rodando no navegador (recursos nativos desativados).'}</p></div>`;
  $('#om').value = Settings.overlayMode || 'lado';
  $('#sp').value = Settings.speakReplies ? '1' : '0'; $('#mv').value = Settings.mascotVisible ? '1' : '0'; $('#an').value = Settings.animations ? '1' : '0';
  const bind = (id, key, conv = (v) => v) => $('#' + id).onchange = $('#' + id).oninput = () => { Settings[key] = conv($('#' + id).value); saveSettings(); applySettings(); };
  bind('nm', 'name'); bind('un', 'userName'); bind('om', 'overlayMode'); bind('mom', 'momNumber', v => v.replace(/\D/g, '')); bind('sp', 'speakReplies', v => v === '1');
  bind('vv', 'voiceVol', Number); bind('vr', 'voiceRate', Number); bind('ms', 'mascotSize', Number); bind('ma', 'mascotAlpha', Number); bind('mt', 'mascotTop', Number);
  bind('mv', 'mascotVisible', v => v === '1'); bind('an', 'animations', v => v === '1');
  $('#tv').onclick = () => Native.speak(`Olá, eu sou o ${Settings.name}.`, { rate: Settings.voiceRate, volume: Settings.voiceVol });
  const ovStatus = () => Native.overlayPermission().then(r => $('#ovs').textContent = r.granted ? 'Permissão concedida ✔' : 'Permissão ainda não concedida.').catch(e => $('#ovs').textContent = e.message);
  ovStatus();
  $('#ovp').onclick = () => Native.requestOverlay().then(ovStatus).catch(e => toast(e.message));
  $('#ovon').onclick = () => Native.startOverlay(Settings.mascotSize, Settings.mascotAlpha, Settings.overlayMode || 'lado').then(() => toast('Mascote ativo sobre outros apps.')).catch(e => toast(e.message, 4000));
  $('#ovoff').onclick = () => Native.stopOverlay().then(() => toast('Mascote flutuante desativado.')).catch(e => toast(e.message));
  $('#mic').onclick = () => Native.micPermission().then(r => toast(r.granted ? 'Microfone liberado ✔' : 'Microfone negado. Libere nas permissões do app.')).catch(e => toast(e.message));
  $('#xp').onclick = () => Native.xiaomiPermissions().catch(e => toast(e.message));
  $('#xa').onclick = () => Native.xiaomiAutostart().catch(e => toast(e.message));
  $('#xb').onclick = () => Native.batterySettings().catch(e => toast(e.message));
  $('#perm').onclick = () => Native.openAppSettings().catch(e => toast(e.message));
  $('#mem').onclick = () => go('memory');
  $('#wipe').onclick = () => { if (confirm('Apagar TODOS os dados locais do Max (memória, conversas, projetos, configurações)?')) { Store.wipe(); location.reload(); } };
};

/* ---------- MASCOTE FLUTUANTE INTERNO + MINI CHAT ---------- */
function applySettings() {
  const fm = $('#floatMax');
  fm.style.width = fm.style.height = Settings.mascotSize + 'px';
  fm.style.opacity = Settings.mascotAlpha; fm.style.top = Settings.mascotTop + '%';
  fm.classList.toggle('hidden', !Settings.mascotVisible);
  document.body.classList.toggle('noanim', !Settings.animations);
}
(function floatMascot() {
  const fm = $('#floatMax'), mc = $('#miniChat'); Mascot.mount(fm); Mascot.mount($('#topMascot'));
  let startY = 0, startTop = 0, moved = false;
  fm.addEventListener('pointerdown', (e) => { fm.setPointerCapture(e.pointerId); startY = e.clientY; startTop = fm.getBoundingClientRect().top; moved = false; });
  fm.addEventListener('pointermove', (e) => { if (!fm.hasPointerCapture(e.pointerId)) return; const dy = e.clientY - startY; if (Math.abs(dy) > 6) moved = true; if (moved) fm.style.top = Math.max(40, Math.min(innerHeight - fm.offsetHeight - 10, startTop + dy)) + 'px'; });
  fm.addEventListener('pointerup', () => {
    if (moved) { Settings.mascotTop = Math.round(parseFloat(fm.style.top) / innerHeight * 100); saveSettings(); return; }
    if (document.body.dataset.screen === 'chat') return;
    mc.hidden = !mc.hidden; if (!mc.hidden) { Mascot.mood('attn', 1500); $('#miniInput').focus(); }
  });
  $('#miniForm').onsubmit = (e) => { e.preventDefault(); const v = $('#miniInput').value; $('#miniInput').value = ''; handleUser(v, $('#miniLog'), true); };
  // Gesto longo no mascote: esconder
  let lp; fm.addEventListener('pointerdown', () => lp = setTimeout(() => { if (!moved) { Settings.mascotVisible = false; saveSettings(); applySettings(); mc.hidden = true; toast('Mascote escondido. Reative em Configurações.'); } }, 1200));
  fm.addEventListener('pointerup', () => clearTimeout(lp));
})();
// Mascote cochila após 60 s sem interação
let idleT; const wake = () => { clearTimeout(idleT); idleT = setTimeout(() => !speaking && Mascot.mood('sleep'), 60000); };
['pointerdown', 'keydown'].forEach(ev => addEventListener(ev, () => { if (document.querySelector('.mx.sleep')) Mascot.mood('look'); wake(); }));
// Toque no mascote nativo (sobre outros apps) abre a conversa
Native.onOpenChat(() => go('chat'));

applySettings(); wake();
Native.info().then(i => {
  if (i.mini) { document.body.classList.add('mini'); history.replaceState({ name: 'mini' }, '', '#mini'); return go('mini', false); }
  const start = location.hash.slice(1);
  history.replaceState({ name: 'home' }, '', '#home');
  go(routes[start] && start !== 'mini' ? start : 'home', false);
});
