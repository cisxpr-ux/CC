// Les matières : cinq vraies matières du site, prises au doigt. La pâte s'étire et revient, la sauce se creuse et se
// referme, le fromage file et rentre lentement, la nappe ondule, la farine s'écarte et laisse voir le chêne.
// Chacune est une photo posée sur un champ de 64 cases : de combien elle est tirée (x, y), sa hauteur, ce qu'il en
// reste. Le doigt pousse le champ, la carte graphique (feuille.js) le lit. Une matière calme dort.
import { ppp, outil, programme, texture, tirer } from './feuille.js';

const N = 64, M = N * N, TAILLE = .8;   // TAILLE : la part de la toile que prend l'objet ; le reste laisse la place d'étirer
const NUANCEUR = `uniform sampler2D photo, dessous, champ; uniform vec2 cadre; uniform float cote; uniform int sorte; out vec4 c;
vec4 lire(vec2 p) { return texture(champ, p); }
float h2(vec2 v) { return fract(sin(dot(v, vec2(127.1, 311.7))) * 43758.5453); }
float grain(vec2 p) { vec2 i = floor(p), f = p - i; f = f * f * (3. - 2. * f); return mix(mix(h2(i), h2(i + vec2(1., 0.)), f.x), mix(h2(i + vec2(0., 1.)), h2(i + 1.), f.x), f.y); }
/* Hors de la photo, rien */
vec4 photographie(vec2 q) { vec2 b = min(q, 1. - q); return texture(photo, q) * smoothstep(0., .004, min(b.x, b.y)); }
void main() {
  vec2 p = vec2(gl_FragCoord.x, cote - gl_FragCoord.y) / cote; const float e = 1. / ${N}.; vec4 f = lire(p), dx = lire(p + vec2(e, 0.)) - lire(p - vec2(e, 0.)), dy = lire(p + vec2(0., e)) - lire(p - vec2(0., e));
  vec2 q = (p - f.xy - .5) / (cadre * ${TAILLE}) + .5, ph = vec2(dx.z, dy.z), pm = vec2(dx.w, dy.w), lum = vec2(-.55, -.83); float tire = (dx.x + dy.y) * ${N / 2}., rond = length(q - .5) * 2.;
  if (sorte == 0 || sorte == 2) {   /* La pâte, le fromage : étirés, ils s'affinent et s'éclaircissent ; tassés, ils plissent */
    c = photographie(q); float pli = dot(vec2(length(f.xy + dx.xy) - length(f.xy - dx.xy), length(f.xy + dy.xy) - length(f.xy - dy.xy)), lum) * ${N / 4}.;
    c.rgb *= 1. + clamp(pli * (sorte == 0 ? .55 : .3), -.24, .16); c.rgb = mix(c.rgb, c.rgb * vec3(1.05, 1.01, .9), clamp(tire * 1.6, 0., 1.));
  } else if (sorte == 1) {   /* La sauce : le doigt creuse, on revoit la pâte ; les bords du sillon brillent */
    vec2 s = p - f.xy * smoothstep(.78, .66, length((p - .5) / ${TAILLE}) * 2.); s = (s - .5) / ${TAILLE} + .5; c = photographie(s); float dedans = smoothstep(.77, .70, rond);
    vec4 nue = texture(dessous, (p - .5) / ${TAILLE} + .5); c = mix(c, nue * vec4(1., .90, .84, 1.), smoothstep(.16, .8, -f.z) * .82 * dedans); float pente = dot(ph, lum) * dedans; c.rgb *= 1. + clamp(pente * .85, -.42, .3); c.rgb += smoothstep(.34, .8, pente) * .4 * c.a;
  } else if (sorte == 3) {   /* La nappe : une onde court dans le lin */
    vec2 s = q - ph * .055; vec2 b = min(s, 1. - s); float a = clamp(min(b.x, b.y) * cote * ${TAILLE} + .5, 0., 1.); c = texture(photo, s) * a; c.rgb *= 1. + clamp(dot(ph, lum) * .85, -.34, .16);
  } else {   /* La farine : elle s'écarte par paquets, le chêne reparaît */
    vec4 bois = texture(photo, q * .98 + .01); float a = clamp((1. - rond) * cote * ${TAILLE / 2} + .5, 0., 1.); bois.rgb *= mix(1., .74, smoothstep(.965, .985, rond)); vec3 blanc = max(texture(dessous, q * 1.5).rgb, vec3(.89, .88, .86));
    float tas = f.w - smoothstep(.62, .95, rond + (grain(q * 7.) - .5) * .34), g = (blanc.g - .94) * 1.6 + (grain(q * 46.) - .5) * .34 + (grain(q * 120.) - .5) * .26, k = smoothstep(.42, .56, tas + g * (1.2 - abs(tas - .5)));
    c = vec4(mix(bois.rgb, blanc * (1. + clamp(dot(pm, lum) * .55, -.22, .05)), k) * a, a);
  }
}`;
/* Pour chaque matière : ses photos, son rapport, comment elle revient (raideur, frein) */
const SORTES = { pate: { sorte: 0, photos: ['pate'], retour: [150, 9] }, sauce: { sorte: 1, photos: ['sauce', 'pate'] }, fromage: { sorte: 2, photos: ['fromage'], retour: [26, 8.5] }, nappe: { sorte: 3, photos: ['nappe'] }, farine: { sorte: 4, photos: ['chene', 'farine-nappe'] } };

export default function etaler(zone, { calme }) {
  const image = n => { const i = new Image(); i.src = `../../images/projets/gusto/da/${n}.webp`; return i.decode().then(() => i); };
  const actives = new Set(); let tour = 0, avant = 0;
  const reveiller = m => { actives.add(m); if (!tour) { avant = performance.now(); tour = requestAnimationFrame(battre); } };
  function battre(t) { const dt = Math.min((t - avant) / 1000, .034); avant = t; for (const m of actives) if (!m.avancer(dt)) actives.delete(m); tour = actives.size ? requestAnimationFrame(battre) : 0; }

  async function matiere(toile) {
    const nom = toile.dataset.matiere, { sorte, photos, retour } = SORTES[nom], images = await Promise.all(photos.map(image)), i0 = images[0], cadre = [Math.min(1, i0.width / i0.height), Math.min(1, i0.height / i0.width)];
    const champ = new Float32Array(M * 4), vx = new Float32Array(M), vy = new Float32Array(M), temp = new Float32Array(M * 2); if (sorte === 4) for (let i = 0; i < M; i++) champ[i * 4 + 3] = 1;
    const doigt = { la: false, x: 0, y: 0, dx: 0, dy: 0, x0: 0, y0: 0 }; let repos = 0, vu = false; const pos = i => (i + .5) / N;

    function peindre() {
      if (!toile.width) return; const o = outil(nom, gl => { const p = programme(NUANCEUR), t = images.map(texture), c = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t[1] ?? t[0]); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.MIRRORED_REPEAT); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.MIRRORED_REPEAT); gl.bindTexture(gl.TEXTURE_2D, t[0]); for (const s of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, s, gl.CLAMP_TO_EDGE); gl.bindTexture(gl.TEXTURE_2D, c); for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v); return { ...p, t, c }; }); if (!o) return;
      const { gl, u, p, t, c } = o; gl.useProgram(p); [t[0], t[1] ?? t[0], c].forEach((x, i) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, x); }); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, N, N, 0, gl.RGBA, gl.FLOAT, champ);
      gl.uniform1i(u.photo, 0); gl.uniform1i(u.dessous, 1); gl.uniform1i(u.champ, 2); gl.uniform2f(u.cadre, ...cadre); gl.uniform1f(u.cote, toile.width); gl.uniform1i(u.sorte, sorte); tirer(toile, o);
    }

    /* ---------- Ce que fait le champ à chaque pas ---------- */
    const GESTES = {
      0(dt) {   // tirer : la matière suit le doigt, et ce qui l'entoure un peu moins ; lâchée, elle revient
        const [k, f] = retour, dx = doigt.x - doigt.x0, dy = doigt.y - doigt.y0, l = Math.hypot(dx, dy), max = .17, r = l ? max * Math.tanh(l / max) / l : 0, X = dx * r, Y = dy * r, s = 2 * (.13 + .75 * l * r) ** 2; let bouge = 0;
        for (let j = 0, i = 0; j < N; j++) for (let q = 0; q < N; q++, i++) { const c = i * 4, a = doigt.la ? Math.exp(-((pos(q) - doigt.x0 - X) ** 2 + (pos(j) - doigt.y0 - Y) ** 2) / s) : 0; const t = doigt.la ? 420 : k, g = doigt.la ? 34 : f; vx[i] += ((X * a - champ[c]) * t - vx[i] * g) * dt; vy[i] += ((Y * a - champ[c + 1]) * t - vy[i] * g) * dt; champ[c] += vx[i] * dt; champ[c + 1] += vy[i] * dt; bouge = Math.max(bouge, Math.abs(champ[c]) + Math.abs(champ[c + 1]), (Math.abs(vx[i]) + Math.abs(vy[i])) * .1); }
        return bouge > .0006;
      },
      1(dt) {   // étaler : le sillon suit le doigt, la sauce part avec lui, puis se referme
        const { dx, dy } = doigt, touche = doigt.la && Math.abs(dx) + Math.abs(dy) > .0004, mou = Math.exp(-dt * (repos > .9 ? 1.5 : .12)); let reste = 0; if (touche) for (let i = 0; i < M; i++) { temp[i * 2] = champ[i * 4]; temp[i * 2 + 1] = champ[i * 4 + 1]; }
        for (let j = 0, i = 0; j < N; j++) for (let q = 0; q < N; q++, i++) { const c = i * 4; if (touche) { const l = Math.hypot(pos(q) - doigt.x, pos(j) - doigt.y), a = Math.exp(-l * l / .0042); if (a > .01) { const u = Math.min(N - 1, Math.max(0, Math.round(q - dx * a * N))), v = Math.min(N - 1, Math.max(0, Math.round(j - dy * a * N))), o = (v * N + u) * 2; champ[c] = Math.max(-.09, Math.min(.09, temp[o] + dx * a * .8)); champ[c + 1] = Math.max(-.09, Math.min(.09, temp[o + 1] + dy * a * .8)); champ[c + 2] += (-1 - champ[c + 2]) * a * .5; } const b = Math.exp(-((l - .088) ** 2) / .0007); if (b > .02) champ[c + 2] += (.6 - champ[c + 2]) * b * .16; } champ[c] *= mou; champ[c + 1] *= mou; champ[c + 2] *= mou; reste = Math.max(reste, Math.abs(champ[c + 2])); }
        return reste > .006;
      },
      3(dt) {   // onduler : une vraie onde, qui rebondit sur les bords et s'éteint
        let haut = 0; const pas = 4, d = Math.min(dt, .017) / pas; for (let s = 0; s < pas; s++) {
          for (let j = 0, i = 0; j < N; j++) for (let q = 0; q < N; q++, i++) { const h = champ[i * 4 + 2], g = q ? champ[i * 4 - 2] : h, r = q < N - 1 ? champ[i * 4 + 6] : h, a = j ? champ[(i - N) * 4 + 2] : h, b = j < N - 1 ? champ[(i + N) * 4 + 2] : h; vx[i] += ((g + r + a + b - 4 * h) * 5200 - h * 26 - vx[i] * 2.3) * d; if (doigt.la) { const l = (pos(q) - doigt.x) ** 2 + (pos(j) - doigt.y) ** 2; if (l < .03) vx[i] += (2.4 * Math.exp(-l / .0045) - h) * Math.exp(-l / .0045) * 900 * d; } }
          for (let i = 0; i < M; i++) { const h = champ[i * 4 + 2] += vx[i] * d; haut = Math.max(haut, Math.abs(h)); }
        }
        return haut > .012;
      },
      4(dt) {   // écarter : le doigt vide, pousse un bourrelet devant lui ; laissée, la farine retombe
        const { dx, dy } = doigt, bouge = doigt.la && Math.abs(dx) + Math.abs(dy) > .0004, retombe = repos > 2.2 ? dt * .7 : 0; let manque = 0;
        for (let j = 0, i = 0; j < N; j++) for (let q = 0; q < N; q++, i++) { const c = i * 4 + 3; if (bouge) { const l = Math.hypot(pos(q) - doigt.x, pos(j) - doigt.y); champ[c] += (0 - champ[c]) * Math.exp(-l * l / .0030) * .6; const b = Math.exp(-((l - .092) ** 2) / .0005); champ[c] += (1.5 - champ[c]) * b * .14; } champ[c] += Math.sign(1 - champ[c]) * Math.min(Math.abs(1 - champ[c]), retombe); manque = Math.max(manque, Math.abs(1 - champ[c])); }
        return manque > .001;
      },
    }; GESTES[2] = GESTES[0];

    const m = { avancer(dt) { repos = doigt.la ? 0 : repos + dt; const encore = GESTES[sorte](dt); doigt.dx = doigt.dy = 0; peindre(); return encore || doigt.la; } };
    const aller = (x, y) => { doigt.dx += x - doigt.x; doigt.dy += y - doigt.y; doigt.x = x; doigt.y = y; reveiller(m); }, prendre = (x, y) => { Object.assign(doigt, { la: true, x, y, x0: x, y0: y, dx: 0, dy: 0 }); reveiller(m); };

    /* ---------- Le doigt : il ne prend que l'objet, jamais le vide autour ; vertical, la page défile ---------- */
    const place = e => { const r = toile.getBoundingClientRect(); return [(e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height]; };
    toile.addEventListener('pointerdown', e => { const [x, y] = place(e); if (e.button || (sorte === 3 ? Math.max(Math.abs(x - .5) / cadre[0], Math.abs(y - .5) / cadre[1]) : Math.hypot((x - .5) / cadre[0], (y - .5) / cadre[1])) > TAILLE / 2) return; montre = 0; toile.setPointerCapture(e.pointerId); toile.classList.add('est-prise'); prendre(x, y); });
    toile.addEventListener('pointermove', e => { if (doigt.la && !montre && toile.hasPointerCapture(e.pointerId)) for (const x of e.getCoalescedEvents?.() ?? [e]) aller(...place(x)); });
    for (const n of ['pointerup', 'pointercancel', 'lostpointercapture']) toile.addEventListener(n, () => { toile.classList.remove('est-prise'); doigt.la = false; });

    /* La première fois qu'on la voit, un doigt invisible passe dessus : elle montre qu'elle est vivante */
    let montre = 0; function montrer() { const t0 = performance.now(), D = 900; montre = 1; prendre(.36, .56); const pas = t => { if (!montre) return; const k = Math.min(1, (t - t0) / D), s = k * k * (3 - 2 * k); aller(.36 + .28 * s, .56 - .14 * Math.sin(s * Math.PI)); if (k < 1) requestAnimationFrame(pas); else { montre = 0; doigt.la = false; } }; requestAnimationFrame(pas); }
    new ResizeObserver(() => { const l = Math.round(toile.clientWidth * ppp()); if (l !== toile.width) { toile.width = toile.height = l; peindre(); } }).observe(toile);
    const vue = new IntersectionObserver(([e]) => { if (vu || !e.isIntersecting) return; vu = true; vue.disconnect(); if (!calme) montrer(); }, { threshold: .6 }); vue.observe(toile);
  }
  for (const c of zone.querySelectorAll('canvas')) matiere(c);
}
