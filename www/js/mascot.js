/* Mascote Max em SVG: cabecinha de silicone fosco com olhos e bigode. Estados via classe CSS. */
const Mascot = {
  svg(id) {
    return `<svg class="mx look" ${id ? 'id="' + id + '"' : ''} viewBox="0 0 100 100" aria-hidden="true">
      <defs><radialGradient id="mg" cx="40%" cy="30%" r="75%"><stop offset="0" stop-color="#D3C5B7"/><stop offset=".6" stop-color="#A99A8C"/><stop offset="1" stop-color="#75675D"/></radialGradient></defs>
      <ellipse cx="50" cy="56" rx="40" ry="36" fill="url(#mg)"/>
      <ellipse cx="38" cy="30" rx="12" ry="5" fill="#fff" opacity=".12"/>
      <g class="eye"><ellipse cx="36" cy="50" rx="8" ry="10" fill="#1d1a17"/></g>
      <g class="eye"><ellipse cx="64" cy="50" rx="8" ry="10" fill="#1d1a17"/></g>
      <g class="pupils"><circle cx="38.5" cy="46" r="2.6" fill="#F2ECE6"/><circle cx="66.5" cy="46" r="2.6" fill="#F2ECE6"/></g>
      <path class="browR" d="M57 35q7-3 14 1" stroke="#5c5049" stroke-width="2.5" fill="none" stroke-linecap="round" opacity=".7"/>
      <path class="stache" d="M33 70q8-8 17-2q9-6 17 2q-8 4-17 0q-9 4-17 0z" fill="#121010"/>
    </svg>`;
  },
  mount(el, id) { el.innerHTML = Mascot.svg(id); },
  /* mood: look | attn | think | happy | sleep | talk | doubt */
  mood(mood, ms) {
    document.querySelectorAll('.mx').forEach(m => { m.setAttribute('class', 'mx ' + mood); });
    clearTimeout(Mascot._t);
    if (ms) Mascot._t = setTimeout(() => Mascot.mood('look'), ms);
  }
};
