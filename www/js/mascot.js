/* Mascote Max: cabecinha quadrada de silicone fosco, olhos grandes e bigode. Estados via classe CSS. */
const Mascot = {
  n: 0,
  svg() {
    const id = 'mg' + (++Mascot.n); // id único: gradiente não some quando outro mascote está escondido
    const eye = (cx) => `<g class="eye"><ellipse cx="${cx}" cy="47" rx="12.5" ry="13.5" fill="#F4EEE8"/><g class="pupils"><circle cx="${cx + 1}" cy="49" r="7.5" fill="#141110"/><circle cx="${cx + 3.5}" cy="45.5" r="2.4" fill="#fff"/></g></g>`;
    return `<svg class="mx look" viewBox="0 0 100 100" aria-hidden="true">
      <defs><linearGradient id="${id}" x1="0" y1="0" x2=".3" y2="1"><stop offset="0" stop-color="#8d7768"/><stop offset="1" stop-color="#4f4037"/></linearGradient></defs>
      <rect x="8" y="9" width="84" height="82" rx="30" fill="url(#${id})"/>
      <rect x="18" y="14" width="50" height="14" rx="7" fill="#fff" opacity=".09"/>
      ${eye(33)}${eye(67)}
      <path class="browR" d="M58 27q9-4 17 1" stroke="#2b221d" stroke-width="3" fill="none" stroke-linecap="round" opacity="0"/>
      <path class="stache" d="M29 73q10-10 21-3q11-7 21 3q-10 5-21 0q-11 5-21 0z" fill="#100d0c"/>
    </svg>`;
  },
  mount(el) { el.innerHTML = Mascot.svg(); },
  /* mood: look | attn | think | happy | sleep | talk | doubt */
  mood(mood, ms) {
    document.querySelectorAll('.mx').forEach(m => m.setAttribute('class', 'mx ' + mood));
    clearTimeout(Mascot._t);
    if (ms) Mascot._t = setTimeout(() => Mascot.mood('look'), ms);
  }
};
