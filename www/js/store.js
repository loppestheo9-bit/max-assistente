/* Armazenamento local persistente (localStorage do WebView: persiste entre aberturas do app). */
/* Se o WebView não tiver localStorage (alguns conversores de APK), usa memória para não travar o app. */
const LS = (() => { try { localStorage.setItem('max.t', '1'); localStorage.removeItem('max.t'); return localStorage; } catch { const m = {}; return { getItem: k => k in m ? m[k] : null, setItem: (k, v) => m[k] = String(v), removeItem: k => delete m[k], get length() { return Object.keys(m).length; }, key: i => Object.keys(m)[i], _keys: () => Object.keys(m), volatile: true }; } })();
const lsKeys = () => LS._keys ? LS._keys() : Object.keys(localStorage);
const Store = {
  get(k, d) { try { const v = LS.getItem('max.' + k); return v == null ? d : JSON.parse(v); } catch { return d; } },
  set(k, v) { try { LS.setItem('max.' + k, JSON.stringify(v)); } catch (e) { console.warn(e); } },
  wipe() { lsKeys().filter(k => k.startsWith('max.')).forEach(k => LS.removeItem(k)); },
  log(txt) { const a = Store.get('activity', []); a.unshift({ t: Date.now(), txt }); Store.set('activity', a.slice(0, 200)); }
};
const DEFAULT_SETTINGS = { name: 'Max', lang: 'pt-BR', speakReplies: true, voiceVol: 1, voiceRate: 1, mascotSize: 56, mascotAlpha: 1, mascotTop: 60, mascotVisible: true, animations: true, theme: 'escuro', momNumber: '', aiProxyUrl: '', aiProvider: 'claude', aiModels: {}, userName: '', overlayMode: 'lado' };
const Settings = Object.assign({}, DEFAULT_SETTINGS, Store.get('settings', {}));
function saveSettings() { Store.set('settings', Settings); }

/* Memória pessoal: itens {id, tipo, chave, valor, t} */
const Memory = {
  all() { return Store.get('memory', []); },
  save(list) { Store.set('memory', list); },
  norm(s) { return s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^\w\s]/g, '').trim(); },
  put(tipo, chave, valor) {
    const l = Memory.all(), n = Memory.norm(chave), ex = l.find(i => Memory.norm(i.chave) === n && i.tipo === tipo);
    if (ex) { ex.valor = valor; ex.t = Date.now(); } else l.unshift({ id: Date.now() + '' + Math.random().toString(36).slice(2, 6), tipo, chave, valor, t: Date.now() });
    Memory.save(l);
  },
  find(chave) { const n = Memory.norm(chave); return Memory.all().find(i => Memory.norm(i.chave) === n) || Memory.all().find(i => Memory.norm(i.chave).includes(n) || n.includes(Memory.norm(i.chave))); },
  del(id) { Memory.save(Memory.all().filter(i => i.id !== id)); }
};
