// « Les canettes » : celles de chacun des sites de Clément, à toucher dans la console ; leurs pages sont dans canettes/.
//   CANETTES(e, gagner) → { montrer, cacher, preparer }   e : la boîte de l'écran ; rien ne tourne quand elle ne se voit pas
const CANETTES = (() => {
  // Les canettes de chaque site, telles qu'elles y sont : leur décor, leur ouverture, leur police, toutes leurs boissons (Clément, 31/12/2026, 16 h 15). Une page par site (canettes/, montées par canettes/monter.mjs),
  // dessinée à la taille d'un vrai écran puis réduite d'un bloc ; une seule vit à la fois : en changer rend la carte graphique de l'autre, et rejoue son ouverture. Ses fichiers sont déjà là. Cachée, elle s'arrête.
  const SITES_CANETTES = [['hashtag', '#Bangers'], ['gusto', 'Gusto Pizz’'], ['cheznous', 'Chez Nous'], ['obg', 'OBG']];
  const boissons = (e, gagner) => {
    e.innerHTML = `<div class="can"><div class="can__sites">${SITES_CANETTES.map(([id, nom]) => `<button type="button" data-n="${id}" aria-label="${nom}"><img src="canettes/logos/${id}.webp" width="160" height="160" alt="" draggable="false"></button>`).join('')}</div></div>`;
    const boite = e.firstElementChild, boutons = [...boite.querySelectorAll('button')]; let site = SITES_CANETTES[0][0], cadre = null, vient = null, vu = false, avance = false;
    const large = () => { const l = boite.clientWidth, h = boite.clientHeight; return l > h * 1.25 ? 1180 : l < 420 ? 390 : 440; };   // la mise en page du site : ordinateur, ou téléphone
    const caler = c => { const r = boite.clientWidth / c.large; c.style.cssText = `width:${c.large}px;height:${boite.clientHeight / r}px;transform:scale(${r})`; c.contentDocument?.documentElement?.style.setProperty('--bande', `${60 / r}px`); };
    const cacher = c => { c.style.display = 'none'; };
    function charger() {
      vient?.remove(); const c = vient = Object.assign(document.createElement('iframe'), { title: `Les canettes de ${SITES_CANETTES.find(s => s[0] === site)[1]}`, large: large() }); c.src = `canettes/${site}/?e=${(boite.clientWidth / c.large).toFixed(3)}`; caler(c);
      c.onload = () => {
        const d = c.contentDocument; caler(c); d.addEventListener('pointerdown', gagner); d.addEventListener('wheel', ev => ev.preventDefault(), { passive: false });
        d.addEventListener('keydown', ev => { if (!/^(Escape|Arrow)/.test(ev.key)) return; ev.preventDefault(); document.dispatchEvent(new KeyboardEvent('keydown', { key: ev.key, bubbles: true, cancelable: true })); }, true);   // ses touches restent celles de la console
      }; boite.prepend(c);
    }
    addEventListener('message', ev => { if (ev.origin !== location.origin || ev.data !== 'canette-prete' || !vient || ev.source !== vient.contentWindow) return; cadre?.remove(); cadre = vient; vient = null; cadre.classList.add('est-la'); if (vu) cadre.contentWindow.jouer(); else cacher(cadre); });
    const dire = () => boutons.forEach(b => b.classList.toggle('est-pris', b.dataset.n === site));
    async function devancer() { if (avance || navigator.connection?.saveData) return; avance = true; const liste = await (await fetch('canettes/avance.json')).json(); for (const [id] of SITES_CANETTES) for (const f of id === site ? [] : liste[id]) { try { await (await fetch(`canettes/${f}`, { priority: 'low' })).arrayBuffer(); } catch { return; } } }
    boite.lastElementChild.onclick = ev => { const b = ev.target.closest('button'); if (!b || b.dataset.n === site) return; site = b.dataset.n; dire(); charger(); gagner(); }; dire();
    let dernier = 0; new ResizeObserver(() => { const l = boite.clientWidth; if (!l || l === dernier && !cadre) return; dernier = l; const c = vient ?? cadre; if (!c) return; if (c.large !== large()) charger(); else { const montree = c.style.display !== 'none'; caler(c); if (!montree) cacher(c); } }).observe(boite);
    const preparer = () => { if (!cadre && !vient) charger(); };
    return { preparer, montrer() { vu = true; preparer(); if (cadre) { cadre.style.display = ''; cadre.contentWindow.jouer(); } setTimeout(devancer, 2500); }, cacher() { vu = false; if (cadre) cacher(cadre); } };
  };
  return boissons;
})();
