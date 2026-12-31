// Les crédits : le bouton du pied les ouvre, la croix les referme. Leur liste est dans index.html.
{
  const credits = document.querySelector('.credits'); document.querySelector('#credits-ouvrir')?.addEventListener('click', () => credits.showModal()); credits.querySelector('button').onclick = () => credits.close();
}
