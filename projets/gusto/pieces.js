// Les pièces : une pizza faite de huit parts, huit pizzas de leur carte. On la fait tourner au doigt ou on touche une
// part : elle sort, et sa pièce monte derrière elle. On touche la pièce : elle fait son geste, le même que sur le
// site.
// La roue suit un ressort et ne tourne que quand on la mène ; tout le reste est en transformations.
const RESSORT = 'cubic-bezier(.3,1.5,.5,1)', GLISSE = 'cubic-bezier(.22,1,.36,1)', u = n => `calc(var(--u)*${n})`;

/* ---------- Un geste par pièce : jouer(élément, images, durée, réglages) ; chacun finit posé, prêt à recommencer ---------- */
const GESTES = {
  pelle({ q, jouer }) {   // elle s'abaisse, lance, la pizza se retourne en l'air et retombe dessus
    jouer(q('.pelle__bois'), [{ transform: 'none' }, { transform: 'rotate(5deg)', offset: .18 }, { transform: 'rotate(-9deg)', offset: .34 }, { transform: 'none', offset: .55 }, { transform: 'none', offset: .8 }, { transform: 'rotate(3deg)', offset: .87 }, { transform: 'none' }], 1300); jouer(q('b'), [{ transform: 'none' }, { transform: 'rotate(5deg)', offset: .18 }, { transform: 'rotate(-9deg)', offset: .34 }, { transform: 'none', offset: .55 }, { transform: 'none', offset: .8 }, { transform: 'rotate(3deg)', offset: .87 }, { transform: 'none' }], 1300);
    return jouer(q('.pelle__pizza'), [{ transform: 'perspective(700px) translateY(0) rotateX(0)' }, { transform: `perspective(700px) translateY(${u(16)}) rotateX(0)`, offset: .18, easing: 'cubic-bezier(.15,.7,.4,1)' }, { transform: `perspective(700px) translateY(${u(-178)}) rotateX(400deg)`, offset: .54, easing: 'cubic-bezier(.6,0,.85,.3)' }, { transform: 'perspective(700px) translateY(0) rotateX(720deg)', offset: .84 }, { transform: `perspective(700px) translateY(${u(5)}) rotateX(720deg)`, offset: .89 }, { transform: 'perspective(700px) translateY(0) rotateX(720deg)' }], 1300);
  },
  carton({ q, jouer, piece }) {   // le couvercle bascule, la pizza se présente ; touché encore, il se referme
    const ouvre = piece.classList.toggle('est-ouverte'), f = [{ transform: 'translateZ(var(--mur)) rotateX(0deg)' }, { transform: 'translateZ(var(--mur)) rotateX(156deg)' }], p = [{ transform: 'translateZ(1px)' }, { transform: `translateZ(${u(46)}) rotate(28deg)` }];
    jouer(q('.boite__pizza'), ouvre ? p : p.reverse(), 760, { delay: ouvre ? 260 : 0, easing: ouvre ? RESSORT : GLISSE }); return jouer(q('.boite__couvercle'), ouvre ? f : f.reverse(), 820, { delay: ouvre ? 0 : 200, easing: ouvre ? 'cubic-bezier(.3,1.25,.5,1)' : 'cubic-bezier(.5,0,.6,1)' });
  },
  tiramisu({ piece, jouer }) {   // la ronde des trois coupes : un tiers de tour, la suivante passe devant
    const n = +(piece.dataset.tour ?? 0), depart = n * 120, but = depart + 120; piece.dataset.tour = n + 1; let fin;
    [...piece.children].forEach((c, i) => { fin = jouer(c, Array.from({ length: 25 }, (_, k) => ronde(i * 120 + depart + (but - depart) * k / 24)), 900, { easing: 'cubic-bezier(.5,0,.2,1)' }); }); return fin;
  },
  async roulette({ q, jouer }) {   // elle traverse, la pizza se fend : une pour toi, une pour moi
    const h = q('.moitie--haut'), b = q('.moitie--bas'), loin = s => `translateY(${u(13 * s)}) rotate(${2.4 * s}deg)`; if (h.style.transform) { jouer(h, [{ transform: loin(-1) }, { transform: 'none' }], 260); await jouer(b, [{ transform: loin(1) }, { transform: 'none' }], 260); }
    jouer(q('.lame'), [{ transform: `translateX(${u(0)})` }, { transform: `translateX(${u(4)}) rotate(4deg)`, offset: .2 }, { transform: `translateX(${u(-246)}) rotate(-2deg)`, offset: .66 }, { transform: `translateX(${u(-246)}) translateY(${u(-60)}) rotate(9deg)`, offset: .8 }, { transform: 'none' }], 1500, { easing: 'ease-in-out' });
    jouer(h, [{ transform: 'none' }, { transform: loin(-1) }], 520, { delay: 960, easing: RESSORT }); return jouer(b, [{ transform: 'none' }, { transform: loin(1) }], 520, { delay: 960, easing: RESSORT });
  },
  four({ q, jouer, piece }) {   // la pizza crue entre dans la braise, elle ressort cuite
    const [crue, cuite] = q('.four__pizza').children, dehors = `translateY(0) scale(1)`, dedans = `translateY(${u(-62)}) scale(.5)`; jouer(cuite, [{ opacity: 0 }, { opacity: 0, offset: .46 }, { opacity: 1, offset: .56 }, { opacity: 1 }], 2100); jouer(crue, [{ opacity: 1 }, { opacity: 1, offset: .5 }, { opacity: 0, offset: .58 }, { opacity: 0 }], 2100);
    jouer(q('.four__feu'), [1, 1.05, .98, 1.13, 1.04, 1.18, 1.06, 1.12, .99, 1.05, 1].map((s, i) => ({ transform: `scaleY(${s}) skewX(${[0, 2, -2][i % 3]}deg)` })), 2100, { easing: 'ease-in-out' });
    return jouer(q('.four__pizza'), [{ transform: dehors }, { transform: dedans, offset: .36 }, { transform: dedans, offset: .64 }, { transform: dehors }], 2100, { easing: 'cubic-bezier(.5,0,.2,1)' });
  },
  menu({ piece, jouer }) { let fin; [...piece.children].forEach((c, i) => { fin = jouer(c, [{ transform: 'none' }, { transform: 'scale(1.12,.86)', offset: .16 }, { transform: `translateY(${u(-74)}) rotate(${i % 2 ? 11 : -11}deg) scale(.97,1.05)`, offset: .46 }, { transform: 'scale(1.1,.88)', offset: .76 }, { transform: 'none' }], 860, { delay: i * 105, easing: 'ease-in-out' }); }); return fin; },   // les quatre icônes sautent l'une après l'autre
  boule({ q, jouer, piece }) {   // le rouleau passe, la boule s'étale ; touchée encore, elle se remet en boule
    const plate = piece.classList.toggle('est-plate'), b = [{ transform: 'none', opacity: 1 }, { transform: 'scale(1.12,.86)', opacity: 1, offset: .4 }, { transform: 'scale(1.3,1.24)', opacity: 0 }], d = [{ transform: 'scale(.66)', opacity: 0 }, { transform: 'scale(.76,.7)', opacity: 1, offset: .35 }, { transform: 'none', opacity: 1 }];
    if (plate) jouer(q('.boule__rouleau'), [{ transform: `translateY(0)` }, { transform: `translateY(${u(-236)}) rotate(2deg)`, offset: .38 }, { transform: `translateY(${u(-20)}) rotate(-2deg)`, offset: .72 }, { transform: `translateY(0)` }], 1500, { easing: 'ease-in-out' });
    jouer(q('.boule__crue'), plate ? b : b.reverse(), plate ? 700 : 480, { delay: plate ? 160 : 0 }); return jouer(q('.boule__etalee'), plate ? d : d.reverse(), plate ? 1100 : 480, { delay: plate ? 240 : 0, easing: GLISSE });
  },
  telephone({ q, jouer }) { const s = Array.from({ length: 15 }, (_, i) => ({ transform: i % 14 ? `translateY(${u(-5)}) rotate(${i % 2 ? 3.4 : -3.4}deg)` : 'none' })); return jouer(q('img'), [...s, ...Array(6).fill({ transform: 'none' }), ...s], 1250); },   // il sonne, deux coups
};
/* La place d'une coupe sur la ronde : devant elle est grande, derrière elle recule */
const ronde = a => { const r = a * Math.PI / 180, k = (Math.cos(r) + 1) / 2; return { transform: `translate(${u((Math.sin(r) * 158).toFixed(1))},${u((-46 * (1 - k)).toFixed(1))}) scale(${(.56 + .44 * k).toFixed(3)})`, zIndex: Math.round(k * 10) }; };

export default function servir(zone, { calme }) {
  const roue = zone.querySelector('.roue'), parts = [...zone.querySelectorAll('.part')], pieces = [...zone.querySelectorAll('.piece')], nom = zone.querySelector('.service__nom'), N = parts.length, PAS = 360 / N;
  let angle = 0, vitesse = 0, but = 0, image = 0, avant = 0, ici = 0, tirage = null; const occupees = new WeakSet();
  const jouer = (e, images, duration, plus = {}) => { const a = e.animate(images, { duration: calme ? 1 : duration, fill: 'both', ...plus, ...(calme && { delay: 0 }) }); return a.finished.then(() => { a.commitStyles(); a.cancel(); }, () => {}); };
  async function geste(piece) { if (occupees.has(piece)) return; occupees.add(piece); try { await GESTES[piece.dataset.piece]({ piece, jouer, q: s => piece.querySelector(s) }); } finally { occupees.delete(piece); } }
  pieces.forEach(p => p.addEventListener('click', () => geste(p))); [...zone.querySelector('.piece--tiramisu').children].forEach((c, i) => Object.assign(c.style, ronde(i * 120)));

  /* ---------- La part choisie sort, sa pièce monte de derrière la roue, l'autre y redescend ---------- */
  function montrer(n) {
    if (n === ici) return; const part = parts[ici], avantElle = pieces[ici]; ici = n; part.classList.remove('est-la'); parts[n].classList.add('est-la'); avantElle.classList.remove('est-la'); avantElle.inert = true; pieces[n].classList.add('est-la'); pieces[n].inert = false; nom.textContent = pieces[n].dataset.nom;
    if (calme) return; nom.animate([{ opacity: 0, transform: 'translateY(40%)' }, { opacity: 1, transform: 'none' }], { duration: 420, easing: GLISSE });
    avantElle.animate([{ visibility: 'visible', transform: 'none', opacity: 1 }, { visibility: 'visible', transform: 'translateY(70%) scale(.7)', opacity: 0 }], { duration: 260, easing: 'cubic-bezier(.5,0,.8,.4)' }); pieces[n].animate([{ transform: 'translateY(90%) scale(.6)', opacity: 0 }, { opacity: 1, offset: .3 }, { transform: 'none', opacity: 1 }], { duration: 640, delay: 110, easing: 'cubic-bezier(.25,1.3,.45,1)', fill: 'backwards' });
    const elle = pieces[n]; setTimeout(() => { if (pieces[ici] === elle) geste(elle); }, 760);
  }

  /* ---------- La roue ---------- */
  const poser = () => { roue.style.transform = `rotate(${angle.toFixed(3)}deg)`; }, enHaut = a => ((Math.round(-a / PAS) % N) + N) % N;
  function battre(t) { image = 0; const dt = Math.min((t - avant) / 1000, .034) / 4; avant = t; for (let i = 0; i < 4; i++) { vitesse += ((but - angle) * 95 - vitesse * 15) * dt; angle += vitesse * dt; } if (Math.abs(but - angle) < .02 && Math.abs(vitesse) < .1) { angle = but; vitesse = 0; } else image = requestAnimationFrame(battre); poser(); }
  function viser(a) { but = a; montrer(enHaut(a)); if (calme) { angle = but; poser(); } else if (!image) { avant = performance.now(); image = requestAnimationFrame(battre); } }
  parts.forEach((p, i) => p.addEventListener('click', () => { if (tirage?.bouge) return; const ecart = ((-i * PAS - but) % 360 + 540) % 360 - 180; if (i === ici) geste(pieces[i]); else viser(but + ecart); }));
  roue.addEventListener('pointerdown', e => { if (!e.button) tirage = { id: e.pointerId, x: e.clientX, a: angle, v: 0, t: e.timeStamp, dernier: e.clientX, bouge: false }; });
  addEventListener('pointermove', e => {
    if (!tirage || tirage.fini || e.pointerId !== tirage.id) return; const dx = e.clientX - tirage.x; if (!tirage.bouge) { if (Math.abs(dx) < 7) return; tirage.bouge = true; roue.classList.add('est-prise'); cancelAnimationFrame(image); image = 0; vitesse = 0; tirage.a = angle; tirage.x = e.clientX; return; }
    const deg = 57.3 / (roue.offsetWidth * .42), dt = Math.max(1, e.timeStamp - tirage.t); tirage.v = tirage.v * .6 + (e.clientX - tirage.dernier) * deg / dt * 400; tirage.dernier = e.clientX; tirage.t = e.timeStamp; angle = tirage.a + dx * deg; poser();
  });
  const lacher = e => { if (!tirage || tirage.fini || e.pointerId !== tirage.id) return; roue.classList.remove('est-prise'); const t = tirage; t.fini = true; if (t.bouge) { vitesse = t.v; viser(Math.round((angle + (e.timeStamp - t.t < 80 ? t.v * .3 : 0)) / PAS) * PAS); } setTimeout(() => { if (tirage === t) tirage = null; }); };
  addEventListener('pointerup', lacher); addEventListener('pointercancel', lacher);

  /* À l'arrivée, la première pièce fait son geste, une fois */
  const vue = new IntersectionObserver(([e]) => { if (!e.isIntersecting) return; vue.disconnect(); if (!calme) geste(pieces[ici]); }, { threshold: .9 }); vue.observe(zone.querySelector('.service__scene'));
}
