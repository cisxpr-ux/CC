// Une image ou un film ne se glisse pas hors de la page ; les textes, eux, se sélectionnent.
addEventListener('dragstart', e => { if (e.target.matches('img, video')) e.preventDefault(); });
