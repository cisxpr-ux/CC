// Un iPad Pro 11 pouces, modelé ici d'après ses cotes publiées (177,5 × 249,7 × 5,3 mm), dans la facture de
// l'ordinateur (noyau/ordinateur/ordinateur.js, à charger avant : ses plaques, ses faces) et à son échelle : 3,2 pour
// 31,26 cm.
//   const i = IPAD.creer('#c3c6cd', signe);   signe(l) : la pomme, large de l, à poser au dos ; scene.add(i.tout) ;
//     i.verre.map = une texture, 834 × 1194 points
// Tranche plate en aluminium, vitre noire jusqu'au bord, dalle aux coins ronds, caméra avant sur le grand côté ; au
// dos, l'appareil photo et le LiDAR sur leur carré arrondi, le connecteur, la pomme.
window.IPAD = (() => {
  const CM = 3.2 / 31.26, L = 17.75 * CM, H = 24.97 * CM, EP = .53 * CM, R = 1.85 * CM, NOIR = .83 * CM;
  const rond = r => new THREE.CircleGeometry(r, 48);
  function creer(teinte, signe) {
    const { plaque, face } = ORDINATEUR, tout = new THREE.Group(), dos = new THREE.Group(), std = o => new THREE.MeshStandardMaterial(o), Z = EP / 2;
    const alu = std({ color: teinte, roughness: .4, metalness: .86 }), vif = std({ color: teinte, roughness: .22, metalness: .95 }), noir = std({ color: '#060709', roughness: .2, metalness: 0 }), mat = std({ color: '#0b0c0f', roughness: .5 }), verre = new THREE.MeshBasicMaterial({ toneMapped: false });
    const poser = (ou, g, m, x = 0, y = 0, z = 0) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); ou.add(o); return o; };
    poser(tout, plaque(L, H, R - .007, EP, .007), alu);
    poser(tout, face(L - .02, H - .02, R - .01), noir, 0, 0, Z + .0012);
    poser(tout, face(L - 2 * NOIR, H - 2 * NOIR, R - NOIR), verre, 0, 0, Z + .003);
    poser(tout, rond(.011), std({ color: '#1a2036', roughness: .15 }), L / 2 - NOIR / 2, 0, Z + .003);
    // Les boutons : la veille en haut à droite, le volume sur la tranche droite ; la prise et les haut-parleurs en
    // bas et en haut
    poser(tout, plaque(.17, EP * .42, .01, .012, .003), vif, L / 2 - .3, H / 2 + .002, 0).rotation.x = Math.PI / 2;
    for (const y of [.86, .64]) poser(tout, plaque(EP * .42, .17, .01, .012, .003), vif, L / 2 + .002, y, 0).rotation.y = Math.PI / 2;
    for (const c of [-1, 1]) { for (const s of [-1, 1]) for (let i = 0; i < 7; i++) { const t = poser(tout, rond(.0075), mat, s * (L * .27 + i * .026), c * (H / 2 + .0008), 0); t.rotation.x = -c * Math.PI / 2; } }
    const prise = poser(tout, face(.092, .03, .0149), mat, 0, -H / 2 - .0008, 0); prise.rotation.x = Math.PI / 2;
    // Le dos, vu de dos : tout y est posé à l'endroit, puis retourné
    const E = .27, X = -L / 2 + E / 2 + .085, Y = H / 2 - E / 2 - .085, S = .02;
    poser(dos, plaque(E, E, .08, .034, .008), alu, X, Y, Z + S - .017);
    const oeil = (x, y, r) => { const b = poser(dos, new THREE.CylinderGeometry(r, r, .014, 56), vif, X + x, Y + y, Z + S + .006); b.rotation.x = Math.PI / 2; poser(dos, rond(r * .88), noir, X + x, Y + y, Z + S + .0134); poser(dos, rond(r * .5), std({ color: '#10142a', roughness: .12, metalness: .3 }), X + x, Y + y, Z + S + .0138); poser(dos, rond(r * .2), std({ color: '#02030a', roughness: .1 }), X + x, Y + y, Z + S + .0142); };
    oeil(-.056, .056, .058); poser(dos, rond(.04), noir, X + .068, Y - .056, Z + S + .0012);
    poser(dos, rond(.021), std({ color: '#fff2d8', roughness: .35 }), X + .068, Y + .068, Z + S + .0012); poser(dos, rond(.007), mat, X - .056, Y - .075, Z + S + .0012);
    for (const i of [-1, 0, 1]) poser(dos, rond(.014), vif, i * .06, -H / 2 + .16, Z + .001);
    const pomme = signe(L * .17); pomme.position.set(0, 0, Z + .0016); dos.add(pomme); dos.rotation.y = Math.PI; tout.add(dos);
    return { tout, verre, l: L, h: H, p: EP };
  }
  return { creer };
})();
