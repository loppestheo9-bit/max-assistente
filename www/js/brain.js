/* Cérebro do Max: comandos locais + habilidades ensinadas + IA (Claude, ChatGPT ou Gemini) com ações no celular. */
const KNOWN_APPS = {
  whatsapp: 'com.whatsapp', 'whatsapp business': 'com.whatsapp.w4b', zap: 'com.whatsapp', youtube: 'com.google.android.youtube', instagram: 'com.instagram.android', insta: 'com.instagram.android',
  tiktok: 'com.zhiliaoapp.musically', 'tik tok': 'com.zhiliaoapp.musically', chrome: 'com.android.chrome', navegador: 'com.android.chrome', configuracoes: 'android.settings.SETTINGS',
  configuracao: 'android.settings.SETTINGS', ajustes: 'android.settings.SETTINGS', galeria: 'intent:gallery', fotos: 'intent:gallery', camera: 'intent:camera',
  calculadora: 'intent:calculator', telefone: 'intent:dialer', discador: 'intent:dialer', chatgpt: 'com.openai.chatgpt', gemini: 'com.google.android.apps.bard',
  claude: 'com.anthropic.claude', spotify: 'com.spotify.music', gmail: 'com.google.android.gm', maps: 'com.google.android.apps.maps', 'google maps': 'com.google.android.apps.maps',
  facebook: 'com.facebook.katana', messenger: 'com.facebook.orca', telegram: 'org.telegram.messenger', netflix: 'com.netflix.mediaclient', capcut: 'com.lemon.lvoverseas', 'play store': 'com.android.vending', kwai: 'com.kwai.video'
};
const AI_DEFAULT_MODEL = { claude: 'claude-sonnet-5-5', chatgpt: 'gpt-4o-mini', gemini: 'gemini-2.5-flash' };
const AI_NAMES = { claude: 'Claude', chatgpt: 'ChatGPT', gemini: 'Gemini' };

/* ----- Habilidades ensinadas pelo usuário ----- */
const Skills = {
  all() { return Store.get('skills', []); },
  save(l) { Store.set('skills', l); },
  add(gatilho, tipo, valor) { const l = Skills.all(); l.unshift({ id: Date.now() + '', gatilho, tipo, valor }); Skills.save(l); },
  del(id) { Skills.save(Skills.all().filter(s => s.id !== id)); },
  match(text) { const n = Memory.norm(text); return Skills.all().find(s => { const g = Memory.norm(s.gatilho); return g && (n === g || n.includes(g)); }); },
  TIPOS: { responder: 'Responder com um texto', abrir_app: 'Abrir aplicativo', abrir_link: 'Abrir link/site', ia: 'Instrução para a IA (ex.: "responda como professor")' }
};

const AI = {
  key(p = Settings.aiProvider) { return (Store.get('aiKeys', {}))[p] || ''; },
  ready() { return !!AI.key() || !!Settings.aiProxyUrl; },
  model(p = Settings.aiProvider) { return (Settings.aiModels || {})[p] || AI_DEFAULT_MODEL[p]; },
  system() {
    const mem = Memory.all().slice(0, 60).map(i => `- ${i.chave}: ${i.valor}`).join('\n') || '(nada salvo ainda)';
    const sk = Skills.all().map(s => `- Quando o usuário disser "${s.gatilho}": ${s.tipo === 'ia' ? s.valor : Skills.TIPOS[s.tipo] + ' → ' + s.valor}`).join('\n') || '(nenhuma)';
    return `Você é ${Settings.name}, o assistente pessoal do usuário, rodando no celular Android dele. Fale português do Brasil, de forma natural, direta e útil — como o ChatGPT ou o Claude: explique qualquer assunto, escreva textos, roteiros, legendas, código, faça contas, planeje, dê ideias. Use listas curtas quando ajudar. Seja tão completo e caprichado quanto o Claude: receitas com ingredientes em medidas, modo de preparo passo a passo, tempo, rendimento e dicas; explicações com exemplos; textos prontos para usar. Se o usuário mandar foto, descreva e analise com atenção aos detalhes.
Agora: ${new Date().toLocaleString('pt-BR', { dateStyle: 'full', timeStyle: 'short' })}.
O usuário tem um canal de vídeos curtos "Regras Aqui": histórias "Nessa cidade..." com uma regra absurda, gancho forte, reviravolta e final surpreendente (1 a 3 min).

O que você sabe sobre o usuário (Minha Memória):
${mem}

Habilidades que o usuário te ensinou:
${sk}

AÇÕES NO CELULAR — você pode executá-las escrevendo o comando sozinho numa linha da resposta:
[[abrir: nome do app]]   [[ligar_mae]]   [[lembrar: assunto = valor]]   [[lanterna: ligar]] / [[lanterna: desligar]]   [[link: https://endereco]]   [[volume: aumentar]] / [[volume: diminuir]]
Use só quando o usuário pedir algo que precise disso. Se ele contar algo pessoal importante (nome, gosto, data), salve com [[lembrar: ...]]. Nunca afirme ter feito algo fora dessa lista; se não puder, diga com sinceridade.`;
  },
  /* Junta mensagens seguidas do mesmo papel e garante que começa pelo usuário (exigência das APIs). */
  clean(msgs) {
    const out = [];
    for (const m of msgs) { if (!m.content && !m.image) continue; const last = out[out.length - 1]; if (last && last.role === m.role && !m.image && !last.image) last.content += '\n' + m.content; else out.push({ ...m }); }
    while (out.length && out[0].role !== 'user') out.shift();
    return out;
  },
  async chat(messages, system = AI.system()) {
    messages = AI.clean(messages);
    const p = Settings.aiProvider, key = AI.key(p), model = AI.model(p);
    if (!key) {
      if (!Settings.aiProxyUrl) throw new Error('nenhuma chave de API configurada');
      const r = await fetch(Settings.aiProxyUrl.replace(/\/$/, '') + '/chat', { method: 'POST', headers: { 'Content-Type': 'application/json', 'X-Max-Token': Store.get('aiToken', '') }, body: JSON.stringify({ provider: p, messages }) });
      if (!r.ok) throw new Error('servidor respondeu ' + r.status); return (await r.json()).reply;
    }
    let r, j;
    const txt = (m) => m.content || 'Analise esta imagem.';
    if (p === 'claude') {
      messages = messages.map(m => m.image ? { role: m.role, content: [{ type: 'image', source: { type: 'base64', media_type: 'image/jpeg', data: m.image } }, { type: 'text', text: txt(m) }] } : { role: m.role, content: m.content });
      r = await fetch('https://api.anthropic.com/v1/messages', { method: 'POST', headers: { 'x-api-key': key, 'anthropic-version': '2023-06-01', 'content-type': 'application/json', 'anthropic-dangerous-direct-browser-access': 'true' }, body: JSON.stringify({ model, max_tokens: 2000, system, messages }) });
      j = await r.json(); if (!r.ok) throw new Error(j.error?.message || r.status); return j.content.map(c => c.text || '').join('');
    }
    if (p === 'chatgpt') {
      messages = messages.map(m => m.image ? { role: m.role, content: [{ type: 'text', text: txt(m) }, { type: 'image_url', image_url: { url: 'data:image/jpeg;base64,' + m.image } }] } : { role: m.role, content: m.content });
      r = await fetch('https://api.openai.com/v1/chat/completions', { method: 'POST', headers: { Authorization: 'Bearer ' + key, 'content-type': 'application/json' }, body: JSON.stringify({ model, messages: [{ role: 'system', content: system }, ...messages] }) });
      j = await r.json(); if (!r.ok) throw new Error(j.error?.message || r.status); return j.choices[0].message.content;
    }
    r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(key)}`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ systemInstruction: { parts: [{ text: system }] }, contents: messages.map(m => ({ role: m.role === 'assistant' ? 'model' : 'user', parts: m.image ? [{ inline_data: { mime_type: 'image/jpeg', data: m.image } }, { text: txt(m) }] : [{ text: m.content }] })) }) });
    j = await r.json(); if (!r.ok) throw new Error(j.error?.message || r.status); return (j.candidates?.[0]?.content?.parts || []).map(x => x.text).join('');
  }
};

const Brain = {
  async openAppByName(name) {
    const n = Memory.norm(name).replace(/^(o|a|os|as|app|aplicativo)\s+/, '').replace(/\s+(pra mim|por favor|ai)$/, '');
    let pkg = KNOWN_APPS[n];
    if (!Native.isApp) return `Para abrir o ${name} eu preciso estar instalado como aplicativo Android completo (APK gerado pelo projeto). Nesta versão não consigo abrir outros apps.`;
    try {
      if (!pkg) {
        const apps = await Native.listApps();
        const hit = apps.find(a => Memory.norm(a.label) === n) || apps.find(a => Memory.norm(a.label).includes(n)) || apps.find(a => n.includes(Memory.norm(a.label)) && a.label.length > 2);
        if (hit) pkg = hit.pkg;
      }
      if (!pkg) return `Não encontrei o aplicativo "${name}" instalado.`;
      await Native.openApp(pkg); Store.log('Abriu ' + name); return `Abrindo ${name}.`;
    } catch (e) { return /not_installed/.test(e.message) ? `O ${name} não está instalado neste celular.` : 'Não consegui abrir: ' + e.message; }
  },
  calc(expr) {
    const e = expr.toLowerCase().replace(/x|×/g, '*').replace(/÷/g, '/').replace(/,/g, '.').replace(/mais/g, '+').replace(/menos/g, '-').replace(/vezes/g, '*').replace(/dividido por/g, '/');
    if (!/^[\d\s+\-*/().%]+$/.test(e)) return null;
    try { const r = Function('"use strict";return (' + e + ')')(); return Number.isFinite(r) ? +r.toFixed(8) : null; } catch { return null; }
  },
  searchLibrary(q) {
    const n = Memory.norm(q); if (n.length < 3) return null;
    for (const [cat, items] of Object.entries(LIBRARY))
      for (const [t, a] of items) if (Memory.norm(t) === n || (n.length > 4 && Memory.norm(t).includes(n)))
        return cat === 'Capitais do mundo' ? `A capital de ${t} é ${a}.` : `${t}: ${a}`;
    return null;
  },
  /* Executa os [[comandos]] que a IA colocou na resposta e devolve o texto limpo. */
  async runActions(text) {
    const done = [];
    for (const [, cmd, arg = ''] of [...text.matchAll(/\[\[\s*(\w+)\s*(?::\s*([^\]]*))?\]\]/g)]) {
      const a = arg.trim(), c = cmd.toLowerCase();
      try {
        if (c === 'abrir') done.push(await Brain.openAppByName(a));
        else if (c === 'ligar_mae') { await Native.dial(Settings.momNumber); done.push('📞 Discador aberto com o número da sua mãe.'); }
        else if (c === 'lembrar') { const [k, ...v] = a.split('='); if (v.length) { Memory.put('preferência', k.trim(), v.join('=').trim()); done.push('🧠 Salvo na memória.'); } }
        else if (c === 'lanterna') { await Native.torch(/lig|on/.test(a)); done.push('🔦 Lanterna ' + (/lig|on/.test(a) ? 'ligada.' : 'desligada.')); }
        else if (c === 'volume') { await Native.volume(/aum|up/.test(a) ? 'up' : 'down'); done.push('🔊 Volume ajustado.'); }
        else if (c === 'link') { await Native.openUrl(a); done.push('🌐 Abrindo link.'); }
      } catch (e) { done.push('⚠️ ' + e.message); }
    }
    const clean = text.replace(/\[\[[^\]]*\]\]/g, '').replace(/\n{3,}/g, '\n\n').trim();
    return [clean, ...done].filter(Boolean).join('\n');
  },
  async runSkill(s) {
    if (s.tipo === 'responder') return s.valor;
    if (s.tipo === 'abrir_app') return Brain.openAppByName(s.valor);
    if (s.tipo === 'abrir_link') { await Native.openUrl(s.valor); return 'Abrindo ' + s.valor; }
    return null; // tipo 'ia': a instrução já vai no prompt da IA
  },
  /* Comandos que sempre rodam localmente (rápidos e sem internet). Retorna null se não for comando. */
  async local(text) {
    const t = Memory.norm(text); let m;
    if ((m = text.match(/^(?:aprend[ae]|aprender|ensinar?)[:,]?\s*quando eu (?:disser|falar)\s+["“']?(.+?)["”']?\s*,?\s+(?:voce\s+|você\s+)?(responda|responde|diga|diz|fale|abra|abre|abrir)\s+(.+)$/i))) {
      const abrir = /^abr/i.test(m[2]), link = /^https?:\/\//i.test(m[3].trim());
      Skills.add(m[1], abrir ? (link ? 'abrir_link' : 'abrir_app') : 'responder', m[3].replace(/[.!]$/, '').replace(/^(o|a)\s+/i, ''));
      return `Aprendi! Quando você disser "${m[1]}", vou ${abrir ? 'abrir ' + m[3] : 'responder isso'}. Veja em Habilidades.`;
    }
    const sk = Skills.match(text); if (sk && sk.tipo !== 'ia') return Brain.runSkill(sk);
    if (/(ligar?|liga|chama) (para|pra) (a )?(minha )?mae/.test(t)) { if (!Settings.momNumber) return 'Ainda não sei o número da sua mãe. Coloque em Configurações > Número da mãe.'; await Native.dial(Settings.momNumber); Store.log('Discador: mãe'); return 'Abri o discador com o número da sua mãe. Confirme a chamada no Android.'; }
    if ((m = text.match(/^(?:abr[ae]|abrir|abri|inicia[r]?|entra no|entrar no)\s+(?:o |a |no |na )?(.+?)[.!?]?$/i)) && m[1].split(' ').length <= 4) return Brain.openAppByName(m[1]);
    if ((m = text.match(/^(?:lembra|lembre|lembre-se|guarda|salva)\s+(?:que\s+)?(?:o\s+|a\s+)?(minha|meu|minhas|meus)\s+(.+?)\s+(?:é|são|e|eh)\s+(.+)$/i))) { Memory.put('preferência', `${m[1]} ${m[2]}`, m[3].replace(/[.!]$/, '')); return 'Informação salva.'; }
    if ((m = text.match(/^(?:anota|anote|lembrete:?|nota:?)\s+(?:que\s+)?(.+)$/i))) { Memory.put('anotação', m[1].slice(0, 40), m[1]); return 'Anotação salva em Minha Memória.'; }
    if ((m = text.match(/^(?:qual|quais|quem|como)\s+(?:é|são|e)\s+(?:o\s+|a\s+)?(minha|meu|minhas|meus)\s+(.+?)\??$/i))) {
      const it = Memory.find(`${m[1]} ${m[2]}`);
      if (it) return `Você me informou que ${it.chave.replace(/^minhas/i, 'suas').replace(/^meus/i, 'seus').replace(/^minha/i, 'sua').replace(/^meu/i, 'seu')} é ${it.valor}.`;
      if (!AI.ready()) return `Ainda não sei ${m[1]} ${m[2]}. Diga "Max, lembra que ${m[1]} ${m[2]} é ...".`;
    }
    if (/\b(que horas|hora atual|horas sao)\b/.test(t)) return 'Agora são ' + new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }) + '.';
    if (/\b(que dia e hoje|data de hoje)\b/.test(t)) return 'Hoje é ' + new Date().toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }) + '.';
    if (/^(como esta a |nivel da )?bateria\b/.test(t)) { try { const b = await Native.battery(); return `Bateria em ${b.level}%${b.charging ? ', carregando' : ''}.`; } catch (e) { return e.message; } }
    if (/(liga|acende|ativa)r? a? ?lanterna/.test(t)) { try { await Native.torch(true); return 'Lanterna ligada.'; } catch (e) { return e.message; } }
    if (/(desliga|apaga|desativa)r? a? ?lanterna/.test(t)) { try { await Native.torch(false); return 'Lanterna desligada.'; } catch (e) { return e.message; } }
    if (/(aumenta|sobe)r? o? ?volume/.test(t)) { try { await Native.volume('up'); return 'Volume aumentado.'; } catch (e) { return e.message; } }
    if (/(diminui|abaixa)r? o? ?volume/.test(t)) { try { await Native.volume('down'); return 'Volume diminuído.'; } catch (e) { return e.message; } }
    if ((m = text.match(/^(?:quanto (?:é|e|da|dá)|calcula|calcule)\s+(.+?)\??$/i))) { const r = Brain.calc(m[1]); if (r !== null) return `${m[1]} = ${String(r).replace('.', ',')}`; }
    return null;
  },
  async reply(raw, image) {
    const text = raw.trim().replace(/^(ei\s+)?max[,!\s]+/i, '');
    if (image) {
      if (!AI.ready()) return 'Para eu analisar fotos, conecte uma IA (Claude, ChatGPT ou Gemini) em "Inteligências Artificiais". O botão ✨ Melhorar funciona sem internet.';
      const hist = Store.get('chat', []).slice(-10, -1).map(m => ({ role: m.who === 'u' ? 'user' : 'assistant', content: m.txt }));
      try { return await Brain.runActions(await AI.chat([...hist, { role: 'user', content: raw || 'Analise esta foto em detalhes.', image }])); } catch (e) { return 'Não consegui analisar a foto: ' + e.message; }
    }
    const loc = await Brain.local(text); if (loc) return loc;
    if (AI.ready()) {
      try {
        const hist = Store.get('chat', []).slice(-16).map(m => ({ role: m.who === 'u' ? 'user' : 'assistant', content: m.txt }));
        if (!hist.length || hist[hist.length - 1].content !== raw) hist.push({ role: 'user', content: raw });
        return await Brain.runActions(await AI.chat(hist));
      } catch (e) { const lib = Brain.searchLibrary(text); return (lib ? lib + '\n\n' : '') + `(Não consegui falar com ${AI_NAMES[Settings.aiProvider]}: ${e.message})`; }
    }
    if (/ideia|roteiro/.test(Memory.norm(text))) { const i = Ideas.generate(); Store.set('lastIdea', i); return i.text; }
    if (/^(oi|ola|bom dia|boa tarde|boa noite|e ai)\b/.test(Memory.norm(text))) return `Olá! Eu sou o ${Settings.name}. Posso abrir apps, ligar para sua mãe, guardar informações e gerar ideias. Para conversar sobre qualquer assunto, coloque sua chave de API em "Inteligências Artificiais".`;
    const lib = Brain.searchLibrary(text.replace(/^(o que e|o que sao|quem foi|me fala sobre|capital d[aoe]s?)\s+/i, ''));
    return lib || 'Sem uma IA conectada eu só entendo comandos e a biblioteca offline. Vá em "Inteligências Artificiais" e cole sua chave de API para eu conversar sobre qualquer coisa.';
  }
};
