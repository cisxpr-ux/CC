// Le clou de la porte : la pancarte et le câble pendent pour de vrai, un poids au bout d'un fil. On les pousse, on
// les tire, ils se balancent.
// Toucher la pancarte la retourne (Ouvert, Absent, Fermé) ; toucher le câble lui fait faire le tour de son clou ;
// toucher OSC réveille l'étagère.
import { avancer, ressort, borner } from './rendu.js';

export function pendre(zone, { src, calme }, reveiller) {
  const [pancarte, cable] = [...zone.querySelectorAll('.pendu')], faces = [...pancarte.querySelectorAll('img')], MOTS = ['ouvert', 'absent', 'ferme'].map(n => src(n)), tour = ressort(0, 48, .72);
  const pendus = [{ e: pancarte, poids: 34, clou: [.5, .045], a: 0, v: 0 }, { e: cable, poids: 44, clou: [.47, .15], a: 0, v: 0 }]; let demande = 0, avant = 0, main = null, tire = false, mot = 0;

  function battre(t) {
    demande = 0; const dt = Math.min(.034, (t - avant) / 1000 || .016); avant = t; let bouge = avancer(tour, dt, calme);
    for (const o of pendus) { if (main?.o !== o) for (let i = 0; i < 4; i++) { o.v += (-o.poids * Math.sin(o.a) - 1.5 * o.v) * dt / 4; o.a += o.v * dt / 4; } if (Math.abs(o.v) > .004 || Math.abs(Math.sin(o.a)) > .001) bouge = true; else { o.a = Math.round(o.a / Math.PI / 2) * Math.PI * 2; o.v = 0; } }
    pancarte.style.transform = `rotate(${pendus[0].a.toFixed(4)}rad) rotateY(${tour.x.toFixed(3)}rad)`; cable.style.transform = `rotate(${pendus[1].a.toFixed(4)}rad)`; if (bouge || main?.tire) lancer();
  }
  function lancer() { if (!demande) { avant = Math.max(avant, performance.now() - 16); demande = requestAnimationFrame(battre); } }
  const pousser = (o, v) => { if (calme) return; o.v += v; lancer(); };

  /* La face cachée prend le mot suivant, puis la pancarte se retourne */
  pancarte.addEventListener('click', e => { if (tire && e.detail) return; mot = (mot + 1) % 3; const k = Math.round(tour.vers / Math.PI) + 1; faces[k % 2].src = MOTS[mot]; tour.vers = k * Math.PI; pousser(pendus[0], 1.6); lancer(); });
  cable.addEventListener('click', e => { if (tire && e.detail) return; pousser(pendus[1], 15.5); });
  const osc = zone.querySelector('.osc'); osc.addEventListener('click', () => { if (!calme) osc.animate([{ transform: 'perspective(900px) rotateX(0)' }, { transform: 'perspective(900px) rotateX(360deg)' }], { duration: 900, easing: 'cubic-bezier(.3,.9,.3,1)' }); reveiller(); });

  /* Le doigt tient l'objet par où il l'a pris ; l'angle se lit depuis le clou */
  const angle = (o, e) => { const b = o.e.parentNode.classList.contains('cable') ? o.e.parentNode : zone, x = b.getBoundingClientRect().left + o.e.offsetLeft + o.e.offsetWidth * o.clou[0], y = b.getBoundingClientRect().top + o.e.offsetTop + o.e.offsetHeight * o.clou[1]; return Math.atan2(x - e.clientX, Math.max(1, e.clientY - y)); };
  zone.addEventListener('pointerdown', e => { tire = false; const o = pendus.find(o => o.e.contains(e.target)); if (o && !e.button) main = { o, id: e.pointerId, x: e.clientX, t: e.timeStamp }; });
  zone.addEventListener('pointermove', e => {
    if (e.pointerId !== main?.id) return; const { o } = main; if (!main.tire) { if (Math.abs(e.clientX - main.x) < 7) return; main.tire = tire = true; o.a = Math.atan2(Math.sin(o.a), Math.cos(o.a)); main.de = o.a - angle(o, e); zone.setPointerCapture(main.id); zone.classList.add('est-tire'); }
    const a = borner(main.de + angle(o, e), -1.3, 1.3); o.v = o.v * .4 + (a - o.a) / Math.max(8, e.timeStamp - main.t) * 600; o.a = a; main.t = e.timeStamp; lancer();
  });
  for (const g of ['pointerup', 'pointercancel']) zone.addEventListener(g, e => { if (e.pointerId !== main?.id) return; main.o.v = borner(main.o.v, -9, 9); main = null; zone.classList.remove('est-tire'); lancer(); });
  /* En arrivant, ils bougent un peu : on vient d'ouvrir la porte */
  new IntersectionObserver(([e], o) => { if (!e.isIntersecting) return; o.disconnect(); pousser(pendus[0], 1); pousser(pendus[1], -1.3); }, { threshold: .4 }).observe(zone);
}
