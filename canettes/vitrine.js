// Le nom de la canette tient entre les deux flèches : trop long, il rapetisse d'un bloc, il ne passe jamais à la ligne. Le mot du projet vit dans la section, pour en suivre l'encre.
{
  const zone = document.querySelector('body>.boissons'), nom = zone.querySelector('h3, #b-nom'), projet = document.querySelector('.projet'); zone.append(projet);
  const tenir = () => { nom.style.zoom = ''; const place = nom.parentNode.clientWidth, l = nom.scrollWidth; nom.style.zoom = l > place ? place / l * .98 : ''; };
  new MutationObserver(tenir).observe(nom, { childList: true, characterData: true, subtree: true }); new ResizeObserver(tenir).observe(nom.parentNode); document.fonts.ready.then(tenir);
}
