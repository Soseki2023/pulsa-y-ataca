/* Piezas que usan tanto la tele como los móviles. */
const frenazo = x => 1 - (1 - Math.max(0, Math.min(1, x))) ** 3;   // la ruleta frena poco a poco
function ruedaSVG(segs, angulo) {
  const n = segs.length, a = Math.PI / n, x = Math.sin(a) * 100, y = -Math.cos(a) * 100;
  return `<svg viewBox="-108 -114 216 222" class="ruleta" role="img" aria-label="Ruleta"><circle r="105" fill="#17130F"/><g id="rueda" transform="rotate(${angulo})">${segs.map((s, i) => `<g transform="rotate(${i * 360 / n})"><path d="M0 0L${-x} ${y}A100 100 0 0 1 ${x} ${y}Z" fill="${s.id === 'bancarrota' ? '#17130F' : s.b ? '#118A4E' : i % 3 === 1 ? '#E4312B' : '#A3201B'}" stroke="#17130F" stroke-width="2"/><text transform="translate(0 -93) rotate(90)" dominant-baseline="central" fill="#fff" font-size="${s.t.length > 11 ? 10 : s.t.length > 7 ? 11 : 14}" font-weight="800">${esc(s.t)}</text></g>`).join('')}</g><circle r="15" fill="#FFF8E1" stroke="#17130F" stroke-width="4"/><path d="M-9 -113H9L0 -98Z" fill="#FFF8E1" stroke="#17130F" stroke-width="3" stroke-linejoin="round"/></svg>`;
}
