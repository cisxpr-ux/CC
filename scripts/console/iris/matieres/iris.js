// Iris : des pétales qui s'ouvrent depuis le centre, deux anneaux au bord. Animation de l'orbe d'ElevenLabs UI (MIT).
import { nuanceur, vers } from '../commun.js';
import { souffle } from '../forme.js';

/** Un bruit doux qui se répète : il remplace l'image de bruit que l'original va chercher sur le réseau. */
function grain() {
	const n = 64, petit = new OffscreenCanvas(16, 16), c = petit.getContext('2d'), im = c.createImageData(16, 16);
	for (let i = 0; i < 1024; i += 4) { im.data.fill(Math.random() * 255, i, i + 3); im.data[i + 3] = 255; }
	c.putImageData(im, 0, 0);
	const grand = new OffscreenCanvas(n, n), g = grand.getContext('2d');
	for (const x of [0, n]) for (const y of [0, n]) g.drawImage(petit, x - n / 2, y - n / 2, n, n);
	return grand;
}

export const nom = 'Iris';
export function creer(toile) {
	const peindre = nuanceur(toile, `
uniform float flux,entree,sortieVoix;const float PI=3.14159265;
vec2 h2(vec2 p){return fract(sin(vec2(dot(p,vec2(127.1,311.7)),dot(p,vec2(269.5,183.3))))*43758.5453);}
float b2(vec2 p){vec2 i=floor(p),f=fract(p),u=f*f*(3.-2.*f);return .5+.5*mix(mix(dot(h2(i),f),dot(h2(i+vec2(1,0)),f-vec2(1,0)),u.x),mix(dot(h2(i+vec2(0,1)),f-vec2(0,1)),dot(h2(i+vec2(1,1)),f-vec2(1,1)),u.x),u.y);}
float sans(vec3 d,float e){return (mix(b2(vec2(d.x,t*.1)*e),b2(vec2(d.y,t*.1)*e),d.z)-.5);}
vec3 rampe(float g){return g<.33?mix(vec3(0.),principal,g*3.):g<.66?mix(principal,accent,(g-.33)*3.):mix(accent,vec3(1.),(g-.66)*3.);}
vec4 matiere(vec2 uv){
 uv/=.86;float r=length(uv),bord=1.-smoothstep(.98,1.,r);if(bord<=0.)return vec4(0.);
 float a=atan(uv.y,uv.x);if(a<0.)a+=2.*PI;
 vec3 d=vec3(a/(2.*PI),mod(a/(2.*PI)+.5,1.)+1.,abs(a/PI-1.));
 float v=r*.03-flux*.2;a+=(mix(texture(grain,vec2(v,d.x/2.)).r,texture(grain,vec2(v,d.y/2.)).r,d.z)-.5)*mix(.08,.25,sortieVoix)*2.;
 float g=1.;
 for(int i=0;i<7;i++){float centre=float(i)*.5*PI+.5*sin(t/20.+float(i)*2.4),n=texture(grain,vec2(mod(centre+t*.05,1.),.5)).r;
  float la=.5+n*.3,lb=max(.05,n*mix(3.5,2.5,entree));float da=min(abs(a-centre),min(abs(a+2.*PI-centre),abs(a-2.*PI-centre)));
  float ov=da*da/(la*la)+r*r/(lb*lb),e=smoothstep(1.,.4,ov);float pente=da/la*.5+.5;if(i%2==1)pente=1.-pente;g=mix(g,mix(.5,pente,.1),.85*e);}
 float r1=1.+sans(d,5.)*2.5*.45,r2=.9+sans(d,6.)*5.*.2;
 float anneau=max(r+entree*.15>=r1?mix(.2,.6,entree):0.,smoothstep(r2-.05,r2+.05,r+entree*.2)*mix(.15,.45,entree));
 g=1.-(1.-g)*(1.-anneau);
 return vec4(rampe(1.-g+.08*(1.-r)+anneau*.5),bord);}`, grain());
	const respirer = souffle();
	let temps = 5, flux = .1, vite = .1, entree = 0, sortieVoix = .3;
	return ({ etat, voix, dt }) => {
		entree = vers(entree, { ecoute: .4 + voix * .7, reflechit: .38, repond: .55 + voix * .4 }[etat], .15);
		sortieVoix = vers(sortieVoix, { ecoute: .45, reflechit: .6, repond: .6 + voix * .4 }[etat], .15);
		vite = vers(vite, (.1 + (1 - (sortieVoix - 1) ** 2) * .9) * (etat === 'reflechit' ? 1.3 : 1), .12);
		temps += dt * .5;
		flux += dt * vite;
		peindre({ ...respirer({ etat, voix, dt }), t: temps, flux, entree, sortieVoix });
	};
}
