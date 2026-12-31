import{AdditiveBlending as Dt,BackSide as Nt,BoxGeometry as Ft,BufferAttribute as Ae,BufferGeometry as Rt,Color as Vt,CubeCamera as Ot,DataTexture as Ct,DoubleSide as _t,Group as jt,HalfFloatType as Ut,LinearFilter as Bt,LinearMipmapLinearFilter as Fe,Mesh as re,MeshBasicMaterial as Re,NeutralToneMapping as Et,PerspectiveCamera as Lt,PlaneGeometry as Ve,PMREMGenerator as It,Points as kt,RepeatWrapping as Oe,Scene as Ce,ShaderMaterial as _e,SRGBColorSpace as Gt,TextureLoader as Qt,WebGLCubeRenderTarget as Xt,WebGLRenderer as Yt,WebGLRenderTarget as Wt}from"../../lib/three.module.js";import{BufferAttribute as ut,CatmullRomCurve3 as pt,DoubleSide as ft,Group as X,LatheGeometry as mt,Mesh as E,MeshBasicMaterial as dt,MeshPhysicalMaterial as ht,MeshStandardMaterial as vt,PlaneGeometry as xt,Vector2 as Pe,Vector3 as gt}from"../../lib/three.module.js";import{BufferAttribute as Xe,BufferGeometry as Ye,DataTexture as We,DataUtils as J,Group as He,HalfFloatType as $e,LinearFilter as Ze,Mesh as Je,RepeatWrapping as Ke,RGBAFormat as et}from"../../lib/three.module.js";import{Vector2 as H,Vector3 as $}from"../../lib/three.module.js";var ie=9.5,je=1.15,le=5.5,se=.18,ce=.42,Z=(t,a)=>Math.min(a,Math.max(-a,t));function ue(t,a,i){let r=new H,o=new H,e=new $,n=new H,l=new $,u=new $,p=0,c=0,s=0,m=0,v=0,M=0;return{uniforms:{pente:{value:r},houle:{value:o},gazeux:{value:e}},poser(){M&&(M=v=0,r.set(0,0),n.set(0,0),o.x=e.x=0)},bouger(d){if(d<=0)return;d=Math.min(d,.05),t.updateWorldMatrix(!0,!1);let P=t.matrixWorld.elements,b=Math.atan2(P[8],P[10]);l.set(0,a,0).applyMatrix4(t.matrixWorld);let q=(l.x-u.x)/d,S=(l.z-u.z)/d,g=b-s,D=(g-Math.PI*2*Math.round(g/(Math.PI*2)))/d;if(u.copy(l),s=b,++M>2){let F=Z(q-p,.6),x=Z(S-c,.6),h=Z(D-m,6),f=Math.hypot(F,x)+Math.abs(h)*.012;n.x+=F*le+h*se*Math.cos(b),n.y+=x*le+h*se*Math.sin(b),v-=h,f>.004&&(o.x=Math.min(1,o.x+f*.9),i&&(e.x=Math.min(1,e.x+f*1.3)))}p=q,c=S,m=D;for(let F=0,x=d/4;F<4;F++)n.addScaledVector(r,-ie*ie*x).multiplyScalar(1-2*je*x),r.addScaledVector(n,x);let A=r.length();A>ce&&(r.multiplyScalar(ce/A),n.multiplyScalar(.8)),o.x*=Math.exp(-d*1.5),o.y=(o.y+d*11)%(Math.PI*200),v*=Math.exp(-d*1.8),e.x*=Math.exp(-d*.55),e.y=(e.y+d*.1*Math.min(1,e.x*3))%64,e.z=(e.z+v*d/(Math.PI*2))%1,A<.0015&&n.length()<.015&&(r.set(0,0),n.set(0,0)),o.x<.01&&(o.x=0),e.x<.02&&(e.x=0)}}}import{LatheGeometry as Be,Mesh as Ee,MeshPhysicalMaterial as Le,Vector2 as Ie}from"../../lib/three.module.js";import{Vector3 as Ue}from"../../lib/three.module.js";function k(t,a,i){let r=t.attributes.normal,o=new Ue;for(let e=0;e<a;e++){let n=i*a+e;o.set(r.getX(e)+r.getX(n),r.getY(e)+r.getY(n),r.getZ(e)+r.getZ(n)).normalize(),r.setXYZ(e,o.x,o.y,o.z),r.setXYZ(n,o.x,o.y,o.z)}}function pe({r:t,h:a,stries:i,couleur:r}){let o=i*4,e=a*.055,n=a*.74,l=[[1e-4,0,0],[t*.8,0,0],[t*.86,-e*.08,0],[t-e*1.2,-e*.3,0],[t-e*.35,-e*.8,.1],[t,-e*1.9,.5],[t*1.003,-e*3,1],[t*1.008,-n+e,1],[t*1.008,-n+e*.25,.8],[t*.985,-n,0],[t*.95,-n-e*.1,0],[t*.95,-n-e*.55,0],[t*1,-n-e*.6,0],[t*1.02,-n-e*.9,0],[t*1.025,-a+e*.5,0],[t*1.015,-a,0],[t*.9,-a,0]],u=new Be(l.map(([s,m])=>new Ie(s,m)).reverse(),o),p=u.attributes.position,c=l.length;for(let s=0;s<p.count;s++){let m=l[c-1-s%c][2];if(!m)continue;let v=1-m*.022*[0,.55,1,.55][Math.floor(s/c)%4];p.setX(s,p.getX(s)*v),p.setZ(s,p.getZ(s)*v)}return u.computeVertexNormals(),k(u,c,o),new Ee(u,new Le({color:r,roughness:.42,clearcoat:.35,clearcoatRoughness:.3,sheen:.25,sheenColor:r,sheenRoughness:.6}))}function fe(t){let a=t.length,i=[],r=[];for(let o=0;o<a-1;o++)i.push((t[o+1][1]-t[o][1])/(t[o+1][0]-t[o][0]));for(let o=0;o<a;o++){let[e,n]=[i[o-1]??i[o],i[o]??i[o-1]];r.push(e*n<=0?0:2*e*n/(e+n))}return o=>{if(o<=t[0][0])return t[0][1];if(o>=t[a-1][0])return t[a-1][1];let e=0;for(;t[e+1][0]<o;)e++;let n=t[e+1][0]-t[e][0],l=(o-t[e][0])/n,[u,p]=[l*l,l*l*l];return(2*p-3*u+1)*t[e][1]+(p-2*u+l)*n*r[e]+(3*u-2*p)*t[e+1][1]+(p-u)*n*r[e+1]}}var _=Math.PI*2,B=(t,a=0,i=1)=>Math.min(i,Math.max(a,t)),V=(t,a,i)=>(i=B((i-t)/(a-t)),i*i*(3-2*i)),O=t=>Math.exp(-t*t),me=t=>t-Math.PI*Math.round(t/Math.PI);var de=(t,a,[i,r,o,e],n)=>{let l=(o-i)*.14,u=e-r,p=me(t-(i+o)/2)+(o-i)/2,c=B((p*.14*l+(a-r)*u)/(l*l+u*u)),s=((p*.14-c*l)*u-(a-r-c*u)*l)/Math.hypot(l,u),m=Math.hypot(p*.14-c*l,a-r-c*u);return Math.sin(Math.PI*B(c*.94+.03))**.5*(O(s/n-1.6)*.45-O(m/n))},ke=[955,1007,1059,1111,1163,1215].flatMap(t=>[[t-20,241],[t,235]]),he={evian:{haut:90,bas:1473,col:212,niveau:330,profil:[[204,80],[226,82],[232,92],[238,92],[244,82],[262,84],[290,103],[330,130],[380,153],[440,176],[500,194],[550,199],[700,200],[880,199],[940,193],[1010,182],[1080,176],[1130,175],[1180,181],[1240,193],[1300,200],[1370,199],[1410,194],[1440,184],[1462,168],[1473,146]],bande:[540,890],papier:[],relief(t,a){let i=Math.abs(((t*7/_+.25)%1+1)%1*2-1),r=-.232-.062*i,o=.0075*V(r+.004,r-.004,a)*(1-V(-.31,-.345,a)),e=de(t,a,[-1.12,-.64,1.2,-.918],.0062)+de(t,a,[1.12,-.662,-1.12,-.9],.0062);return o+e*.0068},pieds:.03,teinte:[.8,.9,.97],fond:[.94,.97,1],voile:.56,bouchon:{r:.0725,h:.087,stries:96,couleur:2257592}},"san-pellegrino":{haut:49,bas:1464,col:137,niveau:335,gaz:!0,profil:[[130,50],[146,52],[150,62],[154,62],[158,55],[234,57],[280,68],[330,77],[380,90],[440,106],[500,125],[560,145],[620,163],[680,180],[730,189],[780,193],[900,193],[1200,193],[1290,192],[1330,190],[1380,186],[1420,178],[1446,164],[1464,140]],bande:[140,1300],papier:[[156,232],[845,1290]],relief:()=>0,pieds:.05,teinte:[.33,.72,.28],fond:[.5,.86,.4],voile:.86,bouchon:{r:.0505,h:.061,stries:84,couleur:15856370}},cristaline:{haut:38,bas:1423,niveau:228,profil:[[100,84],[110,86],[116,98],[122,98],[128,86],[150,92],[200,139],[250,183],[300,228],[322,236],[350,242],[395,241],[412,236],[420,238],[670,238],[690,233],[708,239],[752,239],[778,229],[806,219],[850,217],[872,234],[890,241],...ke,[1245,239],[1290,240],[1340,236],[1378,226],[1402,210],[1415,192],[1423,166]],bande:[414,676],papier:[[414,676]],relief:(t,a)=>.004*O((a+.205+.012*Math.cos(t*3))/.007),pieds:.035,teinte:[.9,.94,.985],fond:[.95,.975,1],voile:.5,bouchon:{r:.0735,h:.05,stries:96,couleur:15922680}},"coca-cola-1-5":{haut:0,bas:1e3,col:62,niveau:236,gaz:!0,profil:[[54,43],[62,44],[66,51],[71,51],[75,43],[104,45],[140,56],[180,76],[225,103],[270,126],[310,141],[350,148],[400,149],[668,149],[698,143],[730,135],[768,131],[800,132],[842,139],[880,140],[915,134],[945,123],[975,106],[1e3,84]],bande:[398,668],papier:[[398,668]],relief:(t,a)=>.0016*Math.cos(t*5)*V(-.66,-.74,a)*(1-V(-.84,-.9,a)),pieds:.055,teinte:[.94,.96,.97],fond:[.95,.97,1],voile:.4,jus:{coeur:[.012,.004,.003],bord:[.2,.045,.012],trouble:.985},bouchon:{r:.0465,h:.056,stries:90,couleur:13832732}},"fanta-1-5":{haut:0,bas:1e3,col:70,niveau:150,gaz:!0,profil:[[62,45],[70,46],[74,53],[79,53],[83,45],[100,49],[122,66],[151,93],[181,117],[212,135],[244,146],[275,148],[520,148],[555,144],[590,134],[625,121],[660,114],[700,114],[735,119],[775,133],[818,142],[870,144],[909,141],[942,129],[972,108],[1e3,84]],bande:[266,532],papier:[[266,532]],relief(t,a){let i=V(-.55,-.6,a)*(1-V(-.87,-.92,a)),r=t*5/_+(a+.7)*5.2,o=r-Math.round(r),e=Math.round(-a*34),n=t*22/_+e%2/2+a*3,l=O(Math.hypot((n-Math.round(n))*1.25,-a*34-e)/.27);return i*(.0062*O(o/.085)-.0028*O((o-.16)/.07)+.0028*l*V(.14,.24,Math.abs(o)))},pieds:.05,teinte:[.96,.96,.95],fond:[.98,.98,.98],voile:.4,jus:{coeur:[.86,.36,.004],bord:[1,.56,.03],trouble:.97},bouchon:{r:.051,h:.066,stries:90,couleur:2783442}},"sprite-1-5":{haut:0,bas:1e3,col:68,niveau:182,gaz:!0,profil:[[58,41],[66,42],[70,49],[75,49],[79,41],[96,43],[121,52],[181,79],[242,107],[302,136],[330,147],[350,149],[630,149],[668,142],[710,137],[757,134],[790,135],[818,144],[848,149],[880,149],[912,146],[943,136],[972,114],[1e3,86]],bande:[356,629],papier:[[356,629]],relief(t,a){let i=t*10/_,r=(-a-.66)/.0345,o=B(Math.round(r),0,5);return-.0052*O(Math.hypot((i-Math.round(i))*.088,(r-o)*.0345)/.0062)},pieds:.055,teinte:[.9,.97,.94],fond:[.95,1,.97],voile:.52,bouchon:{r:.049,h:.062,stries:90,couleur:1415746}}};import{ShaderMaterial as Ge,Vector2 as ve,Vector3 as G}from"../../lib/three.module.js";var Qe=`
  varying vec3 O0, O1, O2; // les axes de la bouteille dans le monde
  uniform samplerCube studio; uniform sampler2D etiquette, relief, gouttes; uniform vec3 teinte, fond;
  uniform vec2 bande, corps; uniform float niveau, voile;
  uniform vec3 coeur, mince; uniform float trouble; // ce qu'il y a dedans, quand ce n'est pas de l'eau
  uniform vec2 pente, houle; uniform vec3 gazeux; // ce qui bouge dedans (liquide.js)
  varying vec3 P, V0; varying vec3 Nv;
  #define TOUR 6.2831853
  mat3 M; vec3 haut;
  // les rides : leur hauteur, et leur pente vers x et z du monde
  vec3 rides(vec3 p) {
    if (houle.x == 0.) return vec3(0.);
    vec2 q = (M * p).xz;
    float a = dot(q, vec2(44., 17.)) - houle.y, b = dot(q, vec2(-23., 52.)) - houle.y * 1.31;
    return houle.x * .0034 * vec3(sin(a) + .6 * sin(b), 44. * cos(a) - 14. * cos(b), 17. * cos(a) + 31. * cos(b));
  }
  // \xE0 quelle hauteur au-dessus de l'eau
  float auDessus(vec3 p) { return dot(p - vec3(0., niveau, 0.), haut) - rides(p).x; }
  // les bulles, contre la paroi : une par case au plus. Elles montent droit, restent en arri\xE8re quand la bouteille tourne, et suivent la surface.
  float petiller(vec3 p, float h) {
    if (gazeux.x == 0. || h > -.004) return 0.;
    vec2 c = vec2((atan(p.x, p.z) / TOUR + gazeux.z) * 34., 0.);
    float col = mod(floor(c.x), 34.), sort = fract(sin(col * 91.7 + 3.1) * 4375.5);
    c.y = h * 38. - gazeux.y * 38. * (.7 + .6 * sort) + sort * 7.;
    vec3 z = fract(sin(vec3(col, floor(c.y), col + 5.) * vec3(12.99, 78.23, 37.7) + floor(c.y) * 4.1) * 4375.5);
    float r = mix(.05, .16, z.z * z.z) * smoothstep(0., .25, gazeux.x - z.x * .8);
    vec2 d = (fract(c) - .3 - .4 * z.yz) * vec2(length(p.xz) * 7., 1.); // rondes, m\xEAme au col
    float l = length(d) / max(r, .001);
    return step(.001, r) * (smoothstep(1., .75, l) * (.3 + .7 * smoothstep(.35, .85, l)) + smoothstep(.45, .1, length(d / max(r, .001) - vec2(-.3, .35))));
  }
  vec3 ciel(vec3 d, float flou) { return textureLod(studio, M * d * vec3(-1., 1., 1.), flou).rgb; }
  vec4 lireRelief(vec3 p) { return texture2D(relief, vec2(atan(p.x, p.z) / TOUR, (p.y - corps.x) / (corps.y - corps.x))); }
  // l'\xE9tiquette couvre un demi-tour, deux fois
  vec4 papier(vec3 p, float flou) {
    float v = (p.y - bande.x) / (bande.y - bande.x), u = atan(p.x, p.z) / TOUR * 2. + .5;
    vec2 c = vec2(fract(u), v);
    // la couture de l'angle ne doit pas choisir une image trop petite
    vec2 gx = vec2(dFdx(p.x) * p.z - dFdx(p.z) * p.x, dFdy(p.x) * p.z - dFdy(p.z) * p.x) / (dot(p.xz, p.xz) * 3.1416);
    vec4 t = textureGrad(etiquette, c, vec2(gx.x, dFdx(v)) * flou, vec2(gx.y, dFdy(v)) * flou);
    t.a *= step(0., v) * step(v, 1.);
    return t;
  }
  void main() {
    M = mat3(normalize(O0), normalize(O1), normalize(O2));
    vec3 V = normalize(P - V0), N = normalize(Nv);
    if (dot(N, V) > -.02) N = normalize(N - V * (dot(N, V) + .02));
    haut = normalize(vec3(pente.x, 1., pente.y) * M); // d'o\xF9 l'eau regarde, vue de la bouteille : elle reste \xE0 plat quand la bouteille penche
    // la fra\xEEcheur, pos\xE9e dehors
    float a = atan(P.x, P.z) / TOUR;
    vec2 cg = vec2(a * 3., P.y * 2.1);
    vec4 g = texture2D(gouttes, cg);
    float eau = smoothstep(.15, .6, g.a) * smoothstep(corps.x, corps.x - .1, P.y);
    vec2 perle = (g.xy * 2. - 1.) * eau;
    vec3 et = normalize(vec3(P.z, 0., -P.x)), ey = vec3(0., 1., 0.);
    vec3 No = normalize(N + (et * perle.x + ey * perle.y) * 1.25);

    float F = .04 + .96 * pow(1. - clamp(-dot(No, V), 0., 1.), 5.);
    vec3 brillant = ciel(reflect(V, No), 0.) * F * 1.15;
    vec4 e = papier(P, 1.);

    // dans la bouteille
    float hP = auDessus(P);
    bool plein = hP < 0.;
    vec3 T = plein ? refract(V, No, .752) : normalize(mix(V, refract(V, No, .752), .06 + .8 * eau));
    float R = length(P.xz), t = 0.;
    vec3 Q = P; vec4 r = vec4(0.);
    for (int k = 0; k < 3; k++) {
      float A = dot(T.xz, T.xz) + 1e-5, B = dot(P.xz, T.xz), C = dot(P.xz, P.xz) - R * R;
      t = (-B + sqrt(max(B * B - A * C, 0.))) / A;
      Q = P + T * t;
      Q.y = clamp(Q.y, corps.y, corps.x);
      r = lireRelief(Q);
      R = r.z;
    }
    Q = P + T * t;
    // la surface de l'eau coupe le rayon : vue d'en dessous elle est un miroir, vue de dessus elle brille
    float hQ = auDessus(Q);
    bool traverse = plein != (hQ < 0.);
    vec3 er = normalize(vec3(Q.x, 0., Q.z)), eq = vec3(er.z, 0., -er.x);
    vec3 Nq = normalize(er - eq * r.x - ey * r.y);
    vec3 D = refract(T, -Nq, plein ? 1.33 : 1.02);
    if (dot(D, D) < .5) D = reflect(T, -Nq);
    float arriere = -(M * D).z;
    vec3 loin = ciel(D, plein ? 1. : 0.);
    float passe = smoothstep(.55, .93, arriere);
    if (traverse) {
      vec3 bosse = rides(mix(P, Q, hP / (hP - hQ)));
      vec3 face = normalize(vec3(pente.x - bosse.y, 1., pente.y - bosse.z) * M);
      vec3 S = plein ? reflect(T, face) : refract(T, face, .752);
      float f = plein ? .75 : .45;
      loin = mix(loin, ciel(S, 1.) + .12, f);
      passe *= 1. - f * .8;
    }
    // la paroi : plus le regard la rase, plus il traverse de mati\xE8re
    float paroi = 1. / max(.16, -dot(N, V)) + .8 / max(.2, abs(dot(Nq, T)));
    vec3 verre = pow(teinte, vec3(paroi * .42));
    float jour = .5 + .5 * smoothstep(-.9, .5, (M * vec3(P.x, 0., P.z)).x * -8.);
    vec3 clair = fond * (.62 + .3 * jour);
    vec3 dedans = mix(loin * .9 + .05, clair, passe) * verre;
    float plat = mix(1., voile + (1. - voile) * (1. - exp(-(paroi - 1.8) * .22)), passe);
    if (!plein) plat *= mix(1., .72, passe);
    // une boisson qui a sa couleur : pleine au c\u0153ur, claire l\xE0 o\xF9 le rayon en traverse peu ; vue d'au-dessus, sa surface
    float jus = 0.;
    if (trouble > 0. && (plein || traverse)) {
      float epais = plein ? clamp(t / (2. * length(P.xz)), 0., 1.) : .35;
      jus = trouble * mix(.6, 1., smoothstep(0., .3, epais));
      vec3 corpsJus = mix(mince, coeur, smoothstep(.04, .62, epais)) * (.5 + .6 * jour) * (.5 + .55 * min(ciel(N, 6.), vec3(1.6))) + loin * .03;
      dedans = mix(dedans, corpsJus, jus);
      plat = mix(plat, 1., jus);
    }
    // le m\xE9nisque : l'eau remonte un peu contre la paroi, et ce filet prend la lumi\xE8re ; devant, et derri\xE8re quand on voit au travers
    float filet = smoothstep(.003, .0006, abs(hP + .0012)) + .45 * smoothstep(.003, .0006, abs(hQ + .0012)) * (1. - jus);
    float bulle = plein && e.a < .9 ? petiller(P, hP) + .55 * petiller(Q, hQ) * (1. - jus) : 0.;
    vec3 eclat = trouble > 0. ? mince * 1.15 + .1 : vec3(.98);
    dedans = mix(dedans, eclat * (.6 + .4 * jour), min(1., filet * .6 + bulle * .5));
    plat = mix(plat, 1., min(1., filet * .45 + bulle * .4));
    // l'envers de l'\xE9tiquette de derri\xE8re, vu \xE0 travers l'eau
    vec4 dos = papier(Q, 2.);
    float vuDos = dos.a * step(.02, t) * (traverse ? .3 : 1.) * (1. - jus);
    vec3 envers = mix(vec3(.72), dos.rgb, .3) * (.42 + .3 * jour) * verre;
    dedans = mix(dedans, envers, vuDos);
    plat = mix(plat, 1., vuDos * .92);
    // la goutte : claire en bas, sombre du c\xF4t\xE9 de la lumi\xE8re
    float pied = texture2D(gouttes, cg + vec2(-.002, .005)).a * (1. - eau);
    dedans *= 1. + eau * (-.55 * perle.y - .1) - .22 * pied;

    vec3 col = dedans * plat + brillant;
    float opaque = max(plat, clamp(max(brillant.r, max(brillant.g, brillant.b)), 0., 1.));
    // l'\xE9tiquette de devant : du papier, \xE9clair\xE9 par le studio, satin\xE9, avec la m\xEAme eau dessus
    if (e.a > .003) {
      vec4 loupe = papier(P - (et * perle.x * .012 + ey * perle.y * .012), 1.);
      vec3 encre = mix(e.rgb, loupe.rgb * (.92 - .5 * perle.y), eau) * (1. - .3 * pied);
      vec3 lum = ciel(N, 6.5) * .62 + ciel(N, 5.) * .5 + .3;
      vec3 feuille = encre * min(lum, vec3(1.05)) + ciel(reflect(V, N), 3.5) * F * .35 + ciel(reflect(V, No), 0.) * F * eau;
      col = mix(col, feuille, e.a);
      opaque = mix(opaque, 1., e.a);
    }
    gl_FragColor = vec4(col / max(opaque, .02), opaque);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
    #include <premultiplied_alpha_fragment>
  }`;function xe(t,a,i,r,o,e,n,l){return new Ge({transparent:!0,premultipliedAlpha:!0,uniforms:{...l,studio:{value:r},etiquette:{value:a},gouttes:{value:i},relief:{value:o},teinte:{value:new G(...t.teinte)},fond:{value:new G(...t.fond)},voile:{value:t.voile},coeur:{value:new G(...t.jus?.coeur??[0,0,0])},mince:{value:new G(...t.jus?.bord??[0,0,0])},trouble:{value:t.jus?.trouble??0},niveau:{value:n(t.niveau)},bande:{value:new ve(n(t.bande[1]),n(t.bande[0]))},corps:{value:new ve(...e)}},vertexShader:`varying vec3 P, V0, Nv, O0, O1, O2;
      void main() {
        P = position; Nv = normal;
        mat3 m = mat3(modelMatrix);
        O0 = m[0]; O1 = m[1]; O2 = m[2];
        V0 = (inverse(modelMatrix) * vec4(cameraPosition, 1.)).xyz;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.);
      }`,fragmentShader:Qe})}async function ge(t,a,i,r,o){let e=he[t],n=e.bas-e.haut,l=f=>(e.haut-f)/n,u=fe(e.profil),p=[l(e.profil[0][0]),-1],c=(f,y)=>{let w=e.haut-y*n,T=e.papier.reduce((j,[R,I])=>j+V(R-1.5,R+1.5,w)*(1-V(I-1.5,I+1.5,w)),0),N=V(-.875,-1,y),z=Math.abs(Math.sin(f*2.5+Math.PI/4)),C=e.pieds*N*O(z/(.16+.34*N))*.85;return u(w)/n+e.relief(f,y)+T*9e-4-C},[s,m]=[384,768],v=new Float32Array(s*m),M=new Uint16Array(s*m*4);for(let f=0;f<m;f++){await o();for(let y=0;y<s;y++)v[f*s+y]=c(y/s*_,p[0]+(f+.5)/m*(p[1]-p[0]))}for(let f=0;f<m;f++){await o();let[y,w]=[Math.max(0,f-1),Math.min(m-1,f+1)];for(let T=0;T<s;T++){let N=v[f*s+T],z=(f*s+T)*4;M[z]=J.toHalfFloat((v[f*s+(T+1)%s]-v[f*s+(T+s-1)%s])*s/2/_/N),M[z+1]=J.toHalfFloat((v[w*s+T]-v[y*s+T])*m/(w-y)/(p[1]-p[0])),M[z+2]=J.toHalfFloat(N)}}let d=new We(M,s,m,et,$e);d.wrapS=Ke,d.magFilter=d.minFilter=Ze,d.needsUpdate=!0;let P=240,b=[],q=14;for(let f=p[0];f>-.86;f-=.0042)b.push(f);for(let f=0;f<=34;f++)b.push(-.86-.14*Math.sin(f/34*(Math.PI/2)));let S=b.length+q,g=new Float32Array((P+1)*S*3),D=[];for(let f=0;f<=P;f++){await o();let y=f/P*_,[w,T]=[Math.sin(y),Math.cos(y)],N=O(Math.abs(Math.sin(y*2.5+Math.PI/4))/.5);for(let z=0;z<S;z++){let C=b[Math.min(z,b.length-1)],j=c(y,C);if(C+=e.pieds*.8*N*V(-.955,-1,C),z>=b.length){let R=(z-b.length+1)/q;j*=1-R,C+=(e.pieds*.75-e.pieds*.8*N)*V(.05,.85,R)}if(g.set([j*w,C,j*T],(f*S+z)*3),f<P&&z<S-1){let R=f*S+z;D.push(R,R+1,R+S,R+1,R+S+1,R+S)}}}let A=new Ye;A.setAttribute("position",new Xe(g,3)),A.setIndex(D),await o(),A.computeVertexNormals(),k(A,S,P);let F=new He,x=new Je(A),h=ue(x,l(e.niveau),e.gaz);return x.material=xe(e,a,i,r,d,p,l,h.uniforms),F.add(x,pe(e.bouchon)),F.userData.liquide=h,F}import{BufferAttribute as tt,BufferGeometry as ot,CatmullRomCurve3 as at,DoubleSide as rt,Group as nt,Mesh as be,MeshPhysicalMaterial as Me,Vector2 as it,Vector3 as K}from"../../lib/three.module.js";var Q=[.497,.862],ye=[.98,1.4];function lt(t,a,i){let r=new Me({color:16777215,map:t,metalness:1,roughness:.2,clearcoat:t?.6:0,clearcoatRoughness:.12,clearcoatNormalMap:a});return r.onBeforeCompile=o=>{o.uniforms.trou={value:new it(...Q)},o.vertexShader=o.vertexShader.replace("#include <common>",`#include <common>
attribute vec2 plat; varying vec2 ou;`).replace("#include <begin_vertex>",`#include <begin_vertex>
ou = plat;`),o.fragmentShader=o.fragmentShader.replace("#include <common>",`#include <common>
        uniform vec2 trou; varying vec2 ou;
        const vec2 T = vec2(${ye.map(e=>e.toFixed(2)).join()});
        float hache(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
        float bruit(vec2 p) {
          vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);
          return mix(mix(hache(i), hache(i + vec2(1, 0)), f.x), mix(hache(i + vec2(0, 1)), hache(i + 1.), f.x), f.y);
        }
        // les creux fins de la feuille : des ar\xEAtes vives, en deux tailles ; puis les soudures, gaufr\xE9es en losanges, et le trou
        float hauteur(vec2 p) {
          float a = abs(bruit(p * 9. + bruit(p * 4.) * 2.) - .5) + .5 * abs(bruit(p * vec2(21., 15.) + 7.) - .5);
          float bord = min(p.x, T.x - p.x);
          float soude = max(smoothstep(.056, .05, bord), smoothstep(T.y - .132, T.y - .126, p.y));
          vec2 q = vec2(p.x + p.y, p.x - p.y) * 118.;
          float gaufre = (sin(q.x) * sin(q.y)) * .05;
          float h = mix(a * .9, gaufre, soude);
          ${i?`float d = length((p - trou * T) * vec2(1., 1.12));
          h = mix(h, .5 * smoothstep(.05, .04, d) - .9 * smoothstep(.034, .02, d), smoothstep(.062, .05, d));`:""}
          return h * .0062;
        }`).replace("#include <map_fragment>",`vec2 p = ou * T;
        float encre = 0.;
        vec3 nu = vec3(.9, .91, .925);
        ${t?"vec4 image = texture2D(map, vMapUv); encre = image.a;":""}
        ${i?`float dt = length((p - trou * T) * vec2(1., 1.12));
        encre *= smoothstep(.04, .043, dt);
        nu *= mix(.12, 1., smoothstep(.016, .03, dt));`:""}
        diffuseColor.rgb = ${t?"mix(nu, image.rgb, encre)":"nu"};`).replace("#include <roughnessmap_fragment>","float roughnessFactor = mix(.17, .3, encre);").replace("#include <metalnessmap_fragment>","float metalnessFactor = mix(1., .3, encre);").replace("#include <normal_fragment_maps>",`{ // le relief fin, tir\xE9 de sa hauteur
          float e = .0022, h0 = hauteur(p);
          vec2 g = vec2(hauteur(p + vec2(e, 0.)) - h0, hauteur(p + vec2(0., e)) - h0) / e;
          vec3 X = dFdx(vViewPosition), Y = dFdy(vViewPosition);
          vec2 px = dFdx(p), py = dFdy(p);
          float det = px.x * py.y - px.y * py.x;
          vec3 tu = (X * py.y - Y * px.y) / det, tv = (Y * px.x - X * py.x) / det;
          float loin = smoothstep(.02, .006, length(fwidth(p)));
          if (abs(det) > 1e-12) normal = normalize(normal + loin * (g.x * normalize(tu) + g.y * normalize(tv)));
        }`).replace("#include <clearcoat_normal_fragment_maps>",`#ifdef USE_CLEARCOAT
          clearcoatNormal = normalize(mix(clearcoatNormal, normal, .8));
        #endif`)},r.customProgramCacheKey=()=>`poche${!!t}${i}`,r}function st(t,a,i,r,o){let{normals:e,binormals:n}=t.computeFrenetFrames(i),l=[],u=[],p=new K,c=(m,v,M)=>{for(let d=0;d<r;d++){let P=d/r*Math.PI*2;p.copy(m).addScaledVector(e[v],Math.cos(P)*M).addScaledVector(n[v],Math.sin(P)*M),l.push(p.x,p.y,p.z)}};for(let m=0;m<=i;m++)c(t.getPoint(m/i),m,a(m/i));for(let m=0;m<=8;m++)c(t.getPoint(1-m*.012),i-Math.round(m*.012*i),a(1)-o);for(let m=0;m<i+9;m++)for(let v=0;v<r;v++){let M=(v+1)%r,[d,P]=[m*r,(m+1)*r];u.push(d+v,d+M,P+v,d+M,P+M,P+v)}let s=new ot;return s.setAttribute("position",new tt(new Float32Array(l),3)),s.setIndex(u),s.computeVertexNormals(),s}function ct(t){let a=(n,l,u)=>t.clone().add(new K(n,l,u)),i=new at([a(-.012,-.05,-.04),a(0,0,-.004),a(.022,.1,.03),a(.052,.235,.045),a(.067,.3,.048),a(.1,.355,.05),a(.16,.395,.052),a(.27,.45,.055)],!1,"centripetal");i.arcLengthDivisions=400;let[r,o]=[.54,.735],e=n=>.0215+(n>r&&n<o?.0035*Math.abs(Math.sin((n-r)/(o-r)*Math.PI*9))-.0012:0);return new be(st(i,e,200,28,.003),new Me({color:16250610,roughness:.38,clearcoat:.4,clearcoatRoughness:.25,side:rt}))}function we([t,a],i,r){let o=new nt;for(let[s,m]of[["devant",t],["dos",a],["fond",null]]){let{forme:v,echelle:M}=r[s];v.setAttribute("plat",v.attributes.uv);let d=new be(v,lt(m,i,s==="devant"));d.scale.setScalar(M),o.add(d)}let{forme:e,echelle:n}=r.devant,{uv:l,position:u}=e.attributes,p=0,c=s=>Math.hypot(l.getX(s)-Q[0],l.getY(s)-Q[1]);for(let s=1;s<l.count;s++)c(s)<c(p)&&(p=s);return o.add(ct(new K().fromBufferAttribute(u,p).multiplyScalar(n))),{objet:o,bas:0,haut:ye[1]*Q[1]+.47}}var bt=128;function qe(t,a){t.vertexShader=t.vertexShader.replace("#include <common>",`#include <common>
varying vec3 ici;`).replace("#include <begin_vertex>",`#include <begin_vertex>
ici = position;`),t.fragmentShader=t.fragmentShader.replace("#include <common>",`#include <common>
      varying vec3 ici;
      vec3 onde(vec3 p) { return sin(p.yzx * 2.3 + 1.7 * sin(p.zxy * 1.3)) * .6 + sin(p.zxy * 5.1 + 2. * sin(p.yzx * 2.9)) * .4; }`).replace("#include <normal_fragment_maps>",`#include <normal_fragment_maps>
      normal = normalize(normal + onde(ici * ${a}) * .008);`)}var ae=(t={})=>{let a=new vt({color:15132907,metalness:1,roughness:.22,...t});return a.onBeforeCompile=i=>qe(i,"6."),a},ze=ae({vertexColors:!0,side:ft}),Mt=ae({roughness:.3}),yt=ae({roughness:.16}),wt={large:{corps:[.79,0,.8,.05,.872,.25,.955,.45,1,.66,1,1.9,1,3.18,.985,3.32,.93,3.44],serti:.816,appui:[.72,3.61]},fine:{corps:[.902,0,.91,.04,.955,.16,.99,.27,1,.4,1,2.3,1,4.4,.988,4.55,.95,4.69,.9,4.78],serti:.931,appui:[.792,4.91]}};function ee(t,a){let i=[];for(let r=0;r<t.length;r+=2)i.push(new gt(t[r],t[r+1],0));return new pt(i,!1,"centripetal").getPoints(a).map(r=>new Pe(r.x,r.y))}function te(t,a){let i=new mt([...t].reverse(),bt);if(a){let r=i.attributes.position,o=new Float32Array(r.count*3);for(let e=0;e<r.count;e++)o.fill(a(Math.hypot(r.getX(e),r.getZ(e)),r.getY(e)),e*3,e*3+3);i.setAttribute("color",new ut(o,3))}return i}function zt(t,a,i){let r=a.clone();r.repeat.set(2,2*i);let o=new ht({map:t,metalness:.62,roughness:.34,clearcoat:1,clearcoatRoughness:.04,clearcoatNormalMap:r,clearcoatNormalScale:new Pe(1,1)});return o.onBeforeCompile=e=>{qe(e,"4.6"),e.fragmentShader=e.fragmentShader.replace("#include <map_fragment>",`vec4 g = texture2D(clearcoatNormalMap, vClearcoatNormalMapUv);
        vec2 pente = g.xy * 2. - 1.;
        float eau = smoothstep(.15, .6, g.a);
        vec3 encre = texture2D(map, vMapUv).rgb, loupe = texture2D(map, vMapUv - pente * vec2(.022, .012)).rgb;
        float pied = texture2D(clearcoatNormalMap, vClearcoatNormalMapUv + vec2(-.002, .0045)).a * (1. - eau);
        encre *= 1. - .5 * pied;
        loupe = loupe * (.82 - .75 * pente.y + .2 * pente.x) + .1 * smoothstep(.1, .8, -pente.y);
        diffuseColor.rgb *= mix(encre, max(loupe, 0.), eau);`).replace("#include <metalnessmap_fragment>",`#include <metalnessmap_fragment>
metalnessFactor *= 1. - .85 * eau;`)},o}function Pt(t,a,i,{couvercle:r,languette:o}){let{corps:e,serti:n,appui:l}=wt[t],u=new X,p=e.at(-1),c=e.at(-2),s=te(ee(e.map((g,D)=>D%2?-g:g),64)),m=s.attributes.uv,v=s.attributes.position;for(let g=0;g<m.count;g++)m.setY(g,1+v.getY(g)/p);u.add(new E(s,zt(a,i,p/Math.PI)));let M=n-.128,d=-.056,P=[[e[0]-.004,-.012],[e[0]+.004,.003],[n-.008,.006],[n,.018],[n+.001,.05],[n-.003,.074],[n-.014,.087],[n-.028,.086],[n-.038,.072],[n-.044,.03],[n-.066,-.095],[n-.078,-.128],[n-.094,-.136],[n-.108,-.126],[n-.114,-.1],[n-.119,d-.008],[M,d]].flat();u.add(new E(te(ee(P,90),(g,D)=>g>n-.03?1:.3+.7*Math.min(1,Math.max(0,(D+.14)/.2))),ze));for(let[g,D]of[[r,Mt],[o,yt]]){let A=new E(g.forme,D);A.scale.setScalar(g.echelle*(M+.004)),A.position.y=d,A.rotation.y=Math.PI/2,u.add(A)}let[b,q]=l,S=[[c,p],[c-(c-b)*.45,p+(q-p)*.42],[b+.022,q-.05],[b+.004,q-.012],[b-.016,q],[b-.038,q-.014],[b-.056,q-.07],[b-.1,q-.13],[b*.6,q-.28],[b*.3,q-.35],[.001,q-.37]].flatMap(([g,D])=>[g,-D]);return u.add(new E(te(ee(S,60),g=>g>b-.03?1:.45+.4*(1-g/b)),ze)),oe(u,q,-.088)}function oe(t,a,i){let r=new X,o=a-i;t.position.y=(a+i)/2,r.add(t),r.scale.setScalar(1/o);let e=new X;return e.add(r),e.userData.liquide=t.userData.liquide,e}function qt(t){let{width:a,height:i}=t.image,r=new X;for(let o of[0,1]){let e=new E(new xt(.74*a/i,.74),new dt({map:t,transparent:!0,toneMapped:!1}));e.rotation.y=o*Math.PI,r.add(e)}return r}async function Se(t,a,{gouttes:i,studio:r,souffler:o,volumes:e}){if(t.forme==="bouteille")return oe(await ge(t.id,a[0],i,r,o),1,0);if(t.forme==="pochette"){let{objet:n,bas:l,haut:u}=we(a,i,await e("poche"));return oe(n,-l,-u)}return t.forme==="photo"?qt(a[0]):Pt(t.forme,a[0],i,await e("couvercle"))}import{BufferAttribute as St,BufferGeometry as Tt}from"../../lib/three.module.js";var At={5120:Int8Array,5122:Int16Array,5123:Uint16Array};async function Te(t){let a=await(await fetch(new URL(t,document.baseURI))).arrayBuffer(),i=new DataView(a).getUint32(12,!0),r=JSON.parse(new TextDecoder().decode(new Uint8Array(a,20,i))),o=e=>{let n=r.accessors[e],l=r.bufferViews[n.bufferView],u=At[n.componentType],p=l.byteStride?l.byteStride/u.BYTES_PER_ELEMENT:1;return new St(new u(a,28+i+l.byteOffset,n.count*p),p,!!n.normalized)};return Object.fromEntries(r.nodes.map(({name:e,mesh:n,scale:l})=>{let{attributes:u,indices:p}=r.meshes[n].primitives[0],c=new Tt;return c.setAttribute("position",o(u.POSITION)),c.setAttribute("normal",o(u.NORMAL)),u.TEXCOORD_0!==void 0&&c.setAttribute("uv",o(u.TEXCOORD_0)),c.setIndex(o(p)),[e,{forme:c,echelle:l[0]}]}))}var De=24;function Ht(t){let a=new Ce,i=new Ft,r=new Ve,o=new re(i,new Re({color:new Vt(.16,.16,.18),side:Nt}));o.scale.setScalar(24),a.add(o);let e=(p,c,s,m,v,M,d=.5,P=.5)=>{let b=new re(r,new _e({side:_t,transparent:!0,depthWrite:!1,uniforms:{f:{value:M},g:{value:d},d:{value:P}},vertexShader:"varying vec2 q; void main() { q = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }",fragmentShader:`uniform float f, g, d; varying vec2 q;
          void main() {
            float a = smoothstep(0., g, q.x) * smoothstep(0., d, 1. - q.x) * smoothstep(0., .22, q.y) * smoothstep(0., .22, 1. - q.y);
            gl_FragColor = vec4(vec3(f), a);
          }`}));b.position.set(p,c,s),b.scale.set(m,v,1),b.lookAt(0,0,0),a.add(b)};e(-7,1,3.4,4.6,13,9,.9,.08),e(7.5,.5,1.2,2,12,11,.12,.5),e(-3,9,1.5,7,5,3,.2,.9),e(1.5,.5,10,9,9,1.5),e(0,-9,3,10,5,.7),e(-3.5,2,-9,5,10,2.4);let n=new It(t),l=n.fromScene(a,.004).texture;n.dispose();let u=new Xt(256,{type:Ut,generateMipmaps:!0,minFilter:Fe});return new Ot(.1,50,u).update(t,a),{lumiere:l,cube:u.texture}}var Ne=0,L=async()=>{performance.now()-Ne<10||(await new Promise(requestAnimationFrame),Ne=performance.now())};async function $t(){let a=new Float32Array(1048576),i=new Uint8Array(1024*1024),r=7,o=()=>(r=r*16807%2147483647)/2147483647,e=c=>(c%1024+1024)%1024,n=(c,s)=>{let m=1+(c>8?o()*.35:o()*.12),v=(o()-.5)*.5,M=o()*6.28;for(let d=0;d<s;d++){let P=Math.floor(o()*1024),b=Math.floor(o()*1024),q=Math.ceil(c*1.5);if(!i[b*1024+P]){for(let S=-q;S<=q;S++)for(let g=-q;g<=q;g++){let D=Math.atan2(S,g),A=c*(1+.1*Math.sin(D*2+M)+.06*Math.sin(D*3-M)),F=Math.hypot(g+S*v*.3,S/m)/A,x=e(b+S)*1024+e(P+g);F<1.45&&(i[x]=1),F<1&&(a[x]=Math.max(a[x],c*.62*Math.pow(1-F*F,.62)))}return}}};await L();for(let c=0;c<34;c++)n(12+o()*9,40);await L();for(let c=0;c<150;c++)n(5.5+o()*6,30);await L();for(let c=0;c<620;c++)n(2.2+o()**2*3.4,12);let l=new Uint8Array(1024*1024*4),u=(c,s)=>a[e(s)*1024+e(c)];for(let c=0;c<1024;c++){await L();for(let s=0;s<1024;s++){let m=(u(s-1,c)-u(s+1,c))*.5,v=(u(s,c-1)-u(s,c+1))*.5,M=Math.hypot(m,v,1),d=(c*1024+s)*4;l[d]=(m/M+1)*127.5,l[d+1]=(v/M+1)*127.5,l[d+2]=(1/M+1)*127.5,l[d+3]=Math.min(1,u(s,c)/1.1)*255}}let p=new Ct(l,1024,1024);return p.wrapS=p.wrapT=Oe,p.magFilter=Bt,p.minFilter=Fe,p.generateMipmaps=!0,p.anisotropy=8,p.needsUpdate=!0,p}function Zt(t=46){let a=new Rt,i=new Float32Array(t*3),r=new Float32Array(t*2),o=11,e=()=>(o=o*16807%2147483647)/2147483647;for(let u=0;u<t;u++)i.set([e()*2-1,e(),u%3?-1:1],u*3),r.set([.25+e()**3*1.5,.05+e()*.09],u*2);a.setAttribute("position",new Ae(i,3)),a.setAttribute("q",new Ae(r,2));let n=new _e({transparent:!0,depthWrite:!1,blending:Dt,uniforms:{t:{value:0},boite:{value:[1,1]},px:{value:1},force:{value:.5}},vertexShader:`attribute vec2 q; uniform float t, px; uniform vec2 boite; varying float v;
      void main() {
        float y = fract(position.y + t * q.y);
        v = smoothstep(0., .12, y) * smoothstep(1., .8, y);
        vec3 p = vec3(position.x * boite.x + sin(t * 1.3 + position.y * 40.) * .02, (y - .5) * boite.y, position.z * .55);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.);
        gl_PointSize = 13. * q.x * px;
      }`,fragmentShader:`uniform float force; varying float v;
      void main() {
        vec2 c = gl_PointCoord * 2. - 1.; float r = length(c);
        float bord = smoothstep(.62, .9, r) * smoothstep(1., .92, r);
        float point = smoothstep(.26, .0, length(c - vec2(-.38, -.42)));
        gl_FragColor = vec4(vec3(1.), (bord * .6 + point * .9 + .05 * step(r, .95)) * v * force);
      }`}),l=new kt(a,n);return l.frustumCulled=!1,l}var Jt=[[-.37,-.33,.34,.31,-.1],[.42,.27,-.34,.26,.35],[-.41,.3,-.4,.2,-.5],[.38,-.36,.3,.2,.4],[.24,.52,-.46,.13,-.8]];async function Vo(t,a,i,{fixe:r=!1,autour:o=Jt}={}){let e=new Yt({canvas:t,antialias:!0,alpha:!0,preserveDrawingBuffer:r});e.toneMapping=Et,e.toneMappingExposure=1.05;let n=new Ce,l=new Lt(De,1,1,40),u=await $t(),p=new Qt,c=Zt(),{lumiere:s,cube:m}=Ht(e);n.environment=s,r||n.add(c);let v=.5/Math.tan(De*Math.PI/360);l.position.z=v,l.near=v-1,l.far=v+2;let M=[],d=async x=>{let h=await p.loadAsync(i[x].u);return h.colorSpace=Gt,h.anisotropy=8,M.push(h),h},P={},b={},q=x=>P[x]??=Te(i["m-"+x].u),S=new Wt(8,8),g=a.map(()=>null),D=1,A=1;async function F(x){let h=a[x],f=await d("e-"+h.id),y=h.forme==="pochette"&&await d("e-"+h.id+"-dos");(h.forme==="large"||h.forme==="fine")&&(f.wrapS=Oe,f.repeat.x=2,f.offset.x=.5+(h.face??0));let w=new jt,T=await Se(h,y?[f,y]:[f],{gouttes:u,studio:m,souffler:L,volumes:q});if(w.add(T),w.visible=!1,h.autour&&!r){let N=await Promise.all(h.autour.map(z=>b[z]??=d("f-"+z)));w.userData.autour=o.map(([z,C,j,R,I],ne)=>{let{width:Y,height:W}=N[ne].image,U=new re(new Ve(R*Y/Math.max(Y,W),R*W/Math.max(Y,W)),new Re({map:N[ne],transparent:!0,depthWrite:!1,toneMapped:!1}));return U.position.set(z,C,j),U.renderOrder=j>0?3:-1,U.userData={x:z,y:C,a:I},w.add(U),U})}w.userData.tourne=T,n.add(w),e.initTexture(f),y&&e.initTexture(y),await e.compileAsync(w,l,n),w.visible=!0,e.setRenderTarget(S),e.render(w,l),e.setRenderTarget(null),w.visible=!1,g[x]=w}return{charger:F,prete:x=>!!g[x],tailler(x,h,f){D=x,A=h,e.setPixelRatio(f),e.setSize(x,h,!1),l.aspect=x/h,l.updateProjectionMatrix()},poser(x,h){let f=g[x];if(f){if(f.visible=!!h,!h)return f.userData.tourne.userData.liquide?.poser();f.position.set(h.x/A,-h.y/A,h.z),f.scale.setScalar(h.h/A),f.rotation.set(h.bascule,0,-h.penche),f.userData.tourne.rotation.y=h.tour,f.userData.autour?.forEach((y,w)=>{let T=Math.min(1,Math.max(0,h.centre*1.5-.1-w*.09)),N=Math.min(1,Math.max(0,(h.pieces-w)/2))-1,z=T*T*(3-2*T)*(1+3.2*N**3+2.2*N**2);y.visible=z>.02,y.scale.setScalar(Math.max(.01,z)),y.position.x=y.userData.x*(.3+.7*z)+Math.sin(h.t*.8+w*1.7)*.008,y.position.y=y.userData.y*(.3+.7*z)+Math.sin(h.t*1.1+w*2)*.014,y.rotation.z=y.userData.a+Math.sin(h.t*.7+w)*.09+(1-z)*(w%2?2.4:-2.4)})}},fermer(){n.traverse(x=>{x.geometry?.dispose(),[x.material].flat().forEach(h=>h?.dispose())}),M.forEach(x=>x.dispose()),S.dispose(),e.dispose(),e.forceContextLoss()},dessiner(x,h,f,y=0,w=0){for(let N of g)N?.visible&&N.userData.tourne.userData.liquide?.bouger(h);c.visible=g.some(N=>N?.visible);let T=c.material.uniforms;T.t.value+=h*(1+f*5),T.force.value=.5+Math.min(.4,f*.4),T.boite.value=[Math.min(.62,D/A*.48),1.05],T.px.value=e.getPixelRatio(),l.position.x=y*.16,l.position.y=-w*.1,l.lookAt(0,0,0),e.render(n,l)}}}export{Vo as monter};
