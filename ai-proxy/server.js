// Proxy de IA do Max (Node 18+). As chaves ficam em variáveis de ambiente NO SERVIDOR, nunca no app.
// Uso: MAX_APP_TOKEN=xxx ANTHROPIC_API_KEY=... OPENAI_API_KEY=... GEMINI_API_KEY=... node server.js
const http = require('http');
const SYS = 'Você é o Max, assistente pessoal. Responda em português brasileiro, de forma curta e simpática.';
const call = {
  claude: async (m) => { const r = await fetch('https://api.anthropic.com/v1/messages', { method: 'POST', headers: { 'x-api-key': process.env.ANTHROPIC_API_KEY, 'anthropic-version': '2023-06-01', 'content-type': 'application/json' }, body: JSON.stringify({ model: process.env.CLAUDE_MODEL || 'claude-sonnet-5-5', max_tokens: 800, system: SYS, messages: m }) }); const j = await r.json(); return j.content?.[0]?.text || JSON.stringify(j.error); },
  chatgpt: async (m) => { const r = await fetch('https://api.openai.com/v1/chat/completions', { method: 'POST', headers: { Authorization: 'Bearer ' + process.env.OPENAI_API_KEY, 'content-type': 'application/json' }, body: JSON.stringify({ model: process.env.OPENAI_MODEL || 'gpt-4o-mini', messages: [{ role: 'system', content: SYS }, ...m] }) }); const j = await r.json(); return j.choices?.[0]?.message?.content || JSON.stringify(j.error); },
  gemini: async (m) => { const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${process.env.GEMINI_MODEL || 'gemini-2.0-flash'}:generateContent?key=${process.env.GEMINI_API_KEY}`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ systemInstruction: { parts: [{ text: SYS }] }, contents: m.map(x => ({ role: x.role === 'assistant' ? 'model' : 'user', parts: [{ text: x.content }] })) }) }); const j = await r.json(); return j.candidates?.[0]?.content?.parts?.[0]?.text || JSON.stringify(j.error); }
};
http.createServer(async (req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*'); res.setHeader('Access-Control-Allow-Headers', 'Content-Type, X-Max-Token');
  if (req.method === 'OPTIONS') return res.end();
  if (req.url === '/health') return res.end('{"ok":true}');
  if (req.url !== '/chat' || req.headers['x-max-token'] !== process.env.MAX_APP_TOKEN) { res.statusCode = 403; return res.end('{}'); }
  let b = ''; for await (const c of req) b += c;
  try { const { provider, messages } = JSON.parse(b); const reply = await (call[provider] || call.claude)(messages.slice(-12)); res.end(JSON.stringify({ reply })); }
  catch (e) { res.statusCode = 500; res.end(JSON.stringify({ reply: 'Erro: ' + e.message })); }
}).listen(process.env.PORT || 8787, () => console.log('Proxy do Max ativo.'));
