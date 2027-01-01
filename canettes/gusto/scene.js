import{BackSide as mt,BoxGeometry as ht,Color as vt,CubeCamera as xt,DataTexture as gt,DoubleSide as yt,Group as bt,HalfFloatType as wt,LinearFilter as Mt,LinearMipmapLinearFilter as ge,Mesh as ee,MeshBasicMaterial as ye,NeutralToneMapping as St,PerspectiveCamera as Pt,PlaneGeometry as be,PMREMGenerator as Tt,RepeatWrapping as we,Scene as Me,ShaderMaterial as zt,SRGBColorSpace as At,TextureLoader as Ft,WebGLCubeRenderTarget as Nt,WebGLRenderer as Dt,WebGLRenderTarget as Rt}from"../../lib/three.module.js";import{BufferAttribute as Qe,CatmullRomCurve3 as Ze,DoubleSide as Ke,Group as Q,LatheGeometry as Je,Mesh as C,MeshPhysicalMaterial as et,MeshStandardMaterial as tt,Vector2 as ue,Vector3 as at}from"../../lib/three.module.js";import{BufferAttribute as Se,BufferGeometry as Pe,DataTexture as Te,DataUtils as B,Group as ze,HalfFloatType as Ae,LatheGeometry as Fe,LinearFilter as Ne,Mesh as ae,MeshPhysicalMaterial as De,RepeatWrapping as Re,RGBAFormat as Ee,ShaderMaterial as Oe,Vector2 as I,Vector3 as G}from"../../lib/three.module.js";var j=Math.PI*2,Le=(e,r=0,i=1)=>Math.min(i,Math.max(r,e)),L=(e,r,i)=>(i=Le((i-e)/(r-e)),i*i*(3-2*i)),Y=e=>Math.exp(-e*e),Ve=[955,1007,1059,1111,1163,1215].flatMap(e=>[[e-20,241],[e,235]]),_e={cristaline:{haut:38,bas:1423,niveau:228,profil:[[100,84],[110,86],[116,98],[122,98],[128,86],[150,92],[200,139],[250,183],[300,228],[322,236],[350,242],[395,241],[412,236],[420,238],[670,238],[690,233],[708,239],[752,239],[778,229],[806,219],[850,217],[872,234],[890,241],...Ve,[1245,239],[1290,240],[1340,236],[1378,226],[1402,210],[1415,192],[1423,166]],bande:[414,676],papier:[[414,676]],relief:(e,r)=>.004*Y((r+.205+.012*Math.cos(e*3))/.007),pieds:.035,teinte:[.9,.94,.985],fond:[.95,.975,1],voile:.5,bouchon:{r:.0735,h:.05,stries:96,couleur:15922680}}};function qe(e){let r=e.length,i=[],a=[];for(let o=0;o<r-1;o++)i.push((e[o+1][1]-e[o][1])/(e[o+1][0]-e[o][0]));for(let o=0;o<r;o++){let[t,n]=[i[o-1]??i[o],i[o]??i[o-1]];a.push(t*n<=0?0:2*t*n/(t+n))}return o=>{if(o<=e[0][0])return e[0][1];if(o>=e[r-1][0])return e[r-1][1];let t=0;for(;e[t+1][0]<o;)t++;let n=e[t+1][0]-e[t][0],f=(o-e[t][0])/n,[l,m]=[f*f,f*f*f];return(2*m-3*l+1)*e[t][1]+(m-2*l+f)*n*a[t]+(3*l-2*m)*e[t+1][1]+(m-l)*n*a[t+1]}}var Ce=`
  varying vec3 O0, O1, O2; // les axes de la bouteille dans le monde
  uniform samplerCube studio; uniform sampler2D etiquette, relief, gouttes; uniform vec3 teinte, fond;
  uniform vec2 bande, corps; uniform float niveau, voile;
  varying vec3 P, V0; varying vec3 Nv;
  #define TOUR 6.2831853
  mat3 M;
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
    vec3 haut = vec3(M[0].y, M[1].y, M[2].y); // la verticale du monde, vue de la bouteille : l'eau reste \xE0 plat quand elle penche
    vec3 surface = vec3(0., niveau, 0.);
    // la fra\xEEcheur, pos\xE9e dehors
    float a = atan(P.x, P.z) / TOUR;
    vec2 cg = vec2(a * 3., P.y * 2.1);
    vec4 g = texture2D(gouttes, cg);
    float eau = smoothstep(.15, .6, g.a) * smoothstep(corps.x, corps.x - .1, P.y);
    vec2 pente = (g.xy * 2. - 1.) * eau;
    vec3 et = normalize(vec3(P.z, 0., -P.x)), ey = vec3(0., 1., 0.);
    vec3 No = normalize(N + (et * pente.x + ey * pente.y) * 1.25);

    float F = .04 + .96 * pow(1. - clamp(-dot(No, V), 0., 1.), 5.);
    vec3 brillant = ciel(reflect(V, No), 0.) * F * 1.15;
    vec4 e = papier(P, 1.);

    // dans la bouteille
    bool plein = dot(P - surface, haut) < 0.;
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
    float coupe = dot(surface - P, haut) / dot(T, haut);
    bool traverse = coupe > 0. && coupe < t;
    vec3 er = normalize(vec3(Q.x, 0., Q.z)), eq = vec3(er.z, 0., -er.x);
    vec3 Nq = normalize(er - eq * r.x - ey * r.y);
    vec3 D = refract(T, -Nq, plein ? 1.33 : 1.02);
    if (dot(D, D) < .5) D = reflect(T, -Nq);
    float arriere = -(M * D).z;
    vec3 loin = ciel(D, plein ? 1. : 0.);
    float passe = smoothstep(.55, .93, arriere);
    if (traverse) {
      vec3 S = plein ? reflect(T, haut) : refract(T, haut, .752);
      float f = plein ? .75 : .45;
      loin = mix(loin, ciel(S, 1.) + .12, f);
      passe *= 1. - f * .8;
    }
    // la paroi : plus le regard la rase, plus il traverse de mati\xE8re
    float paroi = 1. / max(.16, -dot(N, V)) + .8 / max(.2, abs(dot(Nq, T)));
    vec3 verre = pow(teinte, vec3(paroi * .42));
    float jour = .5 + .5 * smoothstep(-.9, .5, (M * vec3(P.x, 0., P.z)).x * -8.);
    vec3 clair = fond * (.62 + .3 * jour);
    vec3 dedans = mix(loin * .6 + fond * .34, clair, passe) * verre;
    float plat = mix(.86, voile + (1. - voile) * (1. - exp(-(paroi - 1.8) * .22)), passe);
    if (!plein) plat *= mix(1., .72, passe);
    // l'envers de l'\xE9tiquette de derri\xE8re, vu \xE0 travers l'eau
    vec4 dos = papier(Q, 2.);
    float vuDos = dos.a * step(.02, t) * (traverse ? .3 : 1.);
    vec3 envers = mix(vec3(.72), dos.rgb, .3) * (.42 + .3 * jour) * verre;
    dedans = mix(dedans, envers, vuDos);
    plat = mix(plat, 1., vuDos * .92);
    // la goutte : claire en bas, sombre du c\xF4t\xE9 de la lumi\xE8re
    float pied = texture2D(gouttes, cg + vec2(-.002, .005)).a * (1. - eau);
    dedans *= 1. + eau * (-.55 * pente.y - .1) - .22 * pied;

    vec3 col = dedans * plat + brillant;
    float opaque = max(plat, clamp(max(brillant.r, max(brillant.g, brillant.b)), 0., 1.));
    // l'\xE9tiquette de devant : du papier, \xE9clair\xE9 par le studio, satin\xE9, avec la m\xEAme eau dessus
    if (e.a > .003) {
      vec4 loupe = papier(P - (et * pente.x * .012 + ey * pente.y * .012), 1.);
      vec3 encre = mix(e.rgb, loupe.rgb * (.92 - .5 * pente.y), eau) * (1. - .3 * pied);
      vec3 lum = ciel(N, 6.5) * .62 + ciel(N, 5.) * .5 + .3;
      vec3 feuille = encre * min(lum, vec3(1.05)) + ciel(reflect(V, N), 3.5) * F * .35 + ciel(reflect(V, No), 0.) * F * eau;
      col = mix(col, feuille, e.a);
      opaque = mix(opaque, 1., e.a);
    }
    gl_FragColor = vec4(col / max(opaque, .02), opaque);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
    #include <premultiplied_alpha_fragment>
  }`;function Ue(e,r,i,a,o,t,n){return new Oe({transparent:!0,premultipliedAlpha:!0,uniforms:{studio:{value:a},etiquette:{value:r},gouttes:{value:i},relief:{value:o},teinte:{value:new G(...e.teinte)},fond:{value:new G(...e.fond)},voile:{value:e.voile},niveau:{value:n(e.niveau)},bande:{value:new I(n(e.bande[1]),n(e.bande[0]))},corps:{value:new I(...t)}},vertexShader:`varying vec3 P, V0, Nv, O0, O1, O2;
      void main() {
        P = position; Nv = normal;
        mat3 m = mat3(modelMatrix);
        O0 = m[0]; O1 = m[1]; O2 = m[2];
        V0 = (inverse(modelMatrix) * vec4(cameraPosition, 1.)).xyz;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.);
      }`,fragmentShader:Ce})}function $e({r:e,h:r,stries:i,couleur:a}){let o=i*4,t=r*.055,n=r*.74,f=[[1e-4,0,0],[e*.8,0,0],[e*.86,-t*.08,0],[e-t*1.2,-t*.3,0],[e-t*.35,-t*.8,.1],[e,-t*1.9,.5],[e*1.003,-t*3,1],[e*1.008,-n+t,1],[e*1.008,-n+t*.25,.8],[e*.985,-n,0],[e*.95,-n-t*.1,0],[e*.95,-n-t*.55,0],[e*1,-n-t*.6,0],[e*1.02,-n-t*.9,0],[e*1.025,-r+t*.5,0],[e*1.015,-r,0],[e*.9,-r,0]],l=new Fe(f.map(([s,d])=>new I(s,d)).reverse(),o),m=l.attributes.position,u=f.length;for(let s=0;s<m.count;s++){let d=f[u-1-s%u][2];if(!d)continue;let x=1-d*.022*[0,.55,1,.55][Math.floor(s/u)%4];m.setX(s,m.getX(s)*x),m.setZ(s,m.getZ(s)*x)}return l.computeVertexNormals(),oe(l,u,o),new ae(l,new De({color:a,roughness:.42,clearcoat:.35,clearcoatRoughness:.3,sheen:.25,sheenColor:a,sheenRoughness:.6}))}function oe(e,r,i){let a=e.attributes.normal,o=new G;for(let t=0;t<r;t++){let n=i*r+t;o.set(a.getX(t)+a.getX(n),a.getY(t)+a.getY(n),a.getZ(t)+a.getZ(n)).normalize(),a.setXYZ(t,o.x,o.y,o.z),a.setXYZ(n,o.x,o.y,o.z)}}async function re(e,r,i,a,o){let t=_e[e],n=t.bas-t.haut,f=c=>(t.haut-c)/n,l=qe(t.profil),m=[f(t.profil[0][0]),-1],u=(c,b)=>{let P=t.haut-b*n,F=t.papier.reduce((E,[N,_])=>E+L(N-1.5,N+1.5,P)*(1-L(_-1.5,_+1.5,P)),0),A=L(-.875,-1,b),z=Math.abs(Math.sin(c*2.5+Math.PI/4)),R=t.pieds*A*Y(z/(.16+.34*A))*.85;return l(P)/n+t.relief(c,b)+F*9e-4-R},[s,d]=[384,768],x=new Float32Array(s*d),v=new Uint16Array(s*d*4);for(let c=0;c<d;c++){await o();for(let b=0;b<s;b++)x[c*s+b]=u(b/s*j,m[0]+(c+.5)/d*(m[1]-m[0]))}for(let c=0;c<d;c++){await o();let[b,P]=[Math.max(0,c-1),Math.min(d-1,c+1)];for(let F=0;F<s;F++){let A=x[c*s+F],z=(c*s+F)*4;v[z]=B.toHalfFloat((x[c*s+(F+1)%s]-x[c*s+(F+s-1)%s])*s/2/j/A),v[z+1]=B.toHalfFloat((x[P*s+F]-x[b*s+F])*d/(P-b)/(m[1]-m[0])),v[z+2]=B.toHalfFloat(A)}}let h=new Te(v,s,d,Ee,Ae);h.wrapS=Re,h.magFilter=h.minFilter=Ne,h.needsUpdate=!0;let M=240,g=[],S=14;for(let c=m[0];c>-.86;c-=.0042)g.push(c);for(let c=0;c<=34;c++)g.push(-.86-.14*Math.sin(c/34*(Math.PI/2)));let T=g.length+S,D=new Float32Array((M+1)*T*3),y=[];for(let c=0;c<=M;c++){await o();let b=c/M*j,[P,F]=[Math.sin(b),Math.cos(b)],A=Y(Math.abs(Math.sin(b*2.5+Math.PI/4))/.5);for(let z=0;z<T;z++){let R=g[Math.min(z,g.length-1)],E=u(b,R);if(R+=t.pieds*.8*A*L(-.955,-1,R),z>=g.length){let N=(z-g.length+1)/S;E*=1-N,R+=(t.pieds*.75-t.pieds*.8*A)*L(.05,.85,N)}if(D.set([E*P,R,E*F],(c*T+z)*3),c<M&&z<T-1){let N=c*T+z;y.push(N,N+1,N+T,N+1,N+T+1,N+T)}}}let p=new Pe;p.setAttribute("position",new Se(D,3)),p.setIndex(y),await o(),p.computeVertexNormals(),oe(p,T,M);let w=new ze;return w.add(new ae(p,Ue(t,r,i,a,h,m,f)),$e(t.bouchon)),w}import{BufferAttribute as ke,BufferGeometry as Be,CatmullRomCurve3 as je,DoubleSide as Ie,Group as Ge,Mesh as ne,MeshPhysicalMaterial as ie,Vector2 as Ye,Vector3 as X}from"../../lib/three.module.js";var q=[.497,.862],se=[.98,1.4];function Xe(e,r,i){let a=new ie({color:16777215,map:e,metalness:1,roughness:.2,clearcoat:e?.6:0,clearcoatRoughness:.12,clearcoatNormalMap:r});return a.onBeforeCompile=o=>{o.uniforms.trou={value:new Ye(...q)},o.vertexShader=o.vertexShader.replace("#include <common>",`#include <common>
attribute vec2 plat; varying vec2 ou;`).replace("#include <begin_vertex>",`#include <begin_vertex>
ou = plat;`),o.fragmentShader=o.fragmentShader.replace("#include <common>",`#include <common>
        uniform vec2 trou; varying vec2 ou;
        const vec2 T = vec2(${se.map(t=>t.toFixed(2)).join()});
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
        ${e?"vec4 image = texture2D(map, vMapUv); encre = image.a;":""}
        ${i?`float dt = length((p - trou * T) * vec2(1., 1.12));
        encre *= smoothstep(.04, .043, dt);
        nu *= mix(.12, 1., smoothstep(.016, .03, dt));`:""}
        diffuseColor.rgb = ${e?"mix(nu, image.rgb, encre)":"nu"};`).replace("#include <roughnessmap_fragment>","float roughnessFactor = mix(.17, .3, encre);").replace("#include <metalnessmap_fragment>","float metalnessFactor = mix(1., .3, encre);").replace("#include <normal_fragment_maps>",`{ // le relief fin, tir\xE9 de sa hauteur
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
        #endif`)},a.customProgramCacheKey=()=>`poche${!!e}${i}`,a}function He(e,r,i,a,o){let{normals:t,binormals:n}=e.computeFrenetFrames(i),f=[],l=[],m=new X,u=(d,x,v)=>{for(let h=0;h<a;h++){let M=h/a*Math.PI*2;m.copy(d).addScaledVector(t[x],Math.cos(M)*v).addScaledVector(n[x],Math.sin(M)*v),f.push(m.x,m.y,m.z)}};for(let d=0;d<=i;d++)u(e.getPoint(d/i),d,r(d/i));for(let d=0;d<=8;d++)u(e.getPoint(1-d*.012),i-Math.round(d*.012*i),r(1)-o);for(let d=0;d<i+9;d++)for(let x=0;x<a;x++){let v=(x+1)%a,[h,M]=[d*a,(d+1)*a];l.push(h+x,h+v,M+x,h+v,M+v,M+x)}let s=new Be;return s.setAttribute("position",new ke(new Float32Array(f),3)),s.setIndex(l),s.computeVertexNormals(),s}function We(e){let r=(n,f,l)=>e.clone().add(new X(n,f,l)),i=new je([r(-.012,-.05,-.04),r(0,0,-.004),r(.022,.1,.03),r(.052,.235,.045),r(.067,.3,.048),r(.1,.355,.05),r(.16,.395,.052),r(.27,.45,.055)],!1,"centripetal");i.arcLengthDivisions=400;let[a,o]=[.54,.735],t=n=>.0215+(n>a&&n<o?.0035*Math.abs(Math.sin((n-a)/(o-a)*Math.PI*9))-.0012:0);return new ne(He(i,t,200,28,.003),new ie({color:16250610,roughness:.38,clearcoat:.4,clearcoatRoughness:.25,side:Ie}))}function ce([e,r],i,a){let o=new Ge;for(let[s,d]of[["devant",e],["dos",r],["fond",null]]){let{forme:x,echelle:v}=a[s];x.setAttribute("plat",x.attributes.uv);let h=new ne(x,Xe(d,i,s==="devant"));h.scale.setScalar(v),o.add(h)}let{forme:t,echelle:n}=a.devant,{uv:f,position:l}=t.attributes,m=0,u=s=>Math.hypot(f.getX(s)-q[0],f.getY(s)-q[1]);for(let s=1;s<f.count;s++)u(s)<u(m)&&(m=s);return o.add(We(new X().fromBufferAttribute(l,m).multiplyScalar(n))),{objet:o,bas:0,haut:se[1]*q[1]+.47}}var ot=128;function pe(e,r){e.vertexShader=e.vertexShader.replace("#include <common>",`#include <common>
varying vec3 ici;`).replace("#include <begin_vertex>",`#include <begin_vertex>
ici = position;`),e.fragmentShader=e.fragmentShader.replace("#include <common>",`#include <common>
      varying vec3 ici;
      vec3 onde(vec3 p) { return sin(p.yzx * 2.3 + 1.7 * sin(p.zxy * 1.3)) * .6 + sin(p.zxy * 5.1 + 2. * sin(p.yzx * 2.9)) * .4; }`).replace("#include <normal_fragment_maps>",`#include <normal_fragment_maps>
      normal = normalize(normal + onde(ici * ${r}) * .008);`)}var K=(e={})=>{let r=new tt({color:15132907,metalness:1,roughness:.22,...e});return r.onBeforeCompile=i=>pe(i,"6."),r},le=K({vertexColors:!0,side:Ke}),rt=K({roughness:.3}),nt=K({roughness:.16}),it={corps:[.902,0,.91,.04,.955,.16,.99,.27,1,.4,1,2.3,1,4.4,.988,4.55,.95,4.69,.9,4.78],serti:.931,appui:[.792,4.91]};function H(e,r){let i=[];for(let a=0;a<e.length;a+=2)i.push(new at(e[a],e[a+1],0));return new Ze(i,!1,"centripetal").getPoints(r).map(a=>new ue(a.x,a.y))}function W(e,r){let i=new Je([...e].reverse(),ot);if(r){let a=i.attributes.position,o=new Float32Array(a.count*3);for(let t=0;t<a.count;t++)o.fill(r(Math.hypot(a.getX(t),a.getZ(t)),a.getY(t)),t*3,t*3+3);i.setAttribute("color",new Qe(o,3))}return i}function st(e,r,i){let a=r.clone();a.repeat.set(2,2*i);let o=new et({map:e,metalness:.62,roughness:.34,clearcoat:1,clearcoatRoughness:.04,clearcoatNormalMap:a,clearcoatNormalScale:new ue(1,1)});return o.onBeforeCompile=t=>{pe(t,"4.6"),t.fragmentShader=t.fragmentShader.replace("#include <map_fragment>",`vec4 g = texture2D(clearcoatNormalMap, vClearcoatNormalMapUv);
        vec2 pente = g.xy * 2. - 1.;
        float eau = smoothstep(.15, .6, g.a);
        vec3 encre = texture2D(map, vMapUv).rgb, loupe = texture2D(map, vMapUv - pente * vec2(.022, .012)).rgb;
        float pied = texture2D(clearcoatNormalMap, vClearcoatNormalMapUv + vec2(-.002, .0045)).a * (1. - eau);
        encre *= 1. - .5 * pied;
        loupe = loupe * (.82 - .75 * pente.y + .2 * pente.x) + .1 * smoothstep(.1, .8, -pente.y);
        diffuseColor.rgb *= mix(encre, max(loupe, 0.), eau);`).replace("#include <metalnessmap_fragment>",`#include <metalnessmap_fragment>
metalnessFactor *= 1. - .85 * eau;`)},o}var ct;function lt({couvercle:e,languette:r}){let{corps:i,serti:a,appui:o}=it,t=new Q,n=i.at(-1),f=i.at(-2),l=W(H(i.map((g,S)=>S%2?-g:g),64)),m=l.attributes.uv,u=l.attributes.position;for(let g=0;g<m.count;g++)m.setY(g,1+u.getY(g)/n);t.add(new C(l));let s=a-.128,d=-.056,x=[[i[0]-.004,-.012],[i[0]+.004,.003],[a-.008,.006],[a,.018],[a+.001,.05],[a-.003,.074],[a-.014,.087],[a-.028,.086],[a-.038,.072],[a-.044,.03],[a-.066,-.095],[a-.078,-.128],[a-.094,-.136],[a-.108,-.126],[a-.114,-.1],[a-.119,d-.008],[s,d]].flat();t.add(new C(W(H(x,90),(g,S)=>g>a-.03?1:.3+.7*Math.min(1,Math.max(0,(S+.14)/.2))),le));for(let[g,S]of[[e,rt],[r,nt]]){let T=new C(g.forme,S);T.scale.setScalar(g.echelle*(s+.004)),T.position.y=d,T.rotation.y=Math.PI/2,t.add(T)}let[v,h]=o,M=[[f,n],[f-(f-v)*.45,n+(h-n)*.42],[v+.022,h-.05],[v+.004,h-.012],[v-.016,h],[v-.038,h-.014],[v-.056,h-.07],[v-.1,h-.13],[v*.6,h-.28],[v*.3,h-.35],[.001,h-.37]].flatMap(([g,S])=>[g,-S]);return t.add(new C(W(H(M,60),g=>g>v-.03?1:.45+.4*(1-g/v)),le)),{g:t,ya:h,haut:n/Math.PI}}function ut(e,r,i){let{g:a,ya:o,haut:t}=ct??=lt(i),n=a.clone();return n.children[0].material=st(e,r,t),Z(n,o,-.088)}function Z(e,r,i){let a=new Q,o=r-i;e.position.y=(r+i)/2,a.add(e),a.scale.setScalar(1/o);let t=new Q;return t.add(a),t}async function fe(e,r,{gouttes:i,studio:a,souffler:o,volumes:t}){if(e.forme==="bouteille")return Z(await re(e.id,r[0],i,a(),o),1,0);if(e.forme==="pochette"){let{objet:n,bas:f,haut:l}=ce(r,i,await t("poche"));return Z(n,-f,-l)}return ut(r[0],i,await t("couvercle"))}import{BufferAttribute as pt,BufferGeometry as ft}from"../../lib/three.module.js";var dt={5120:Int8Array,5122:Int16Array,5123:Uint16Array};async function de(e){let r=await(await fetch(new URL(e,document.baseURI))).arrayBuffer(),i=new DataView(r).getUint32(12,!0),a=JSON.parse(new TextDecoder().decode(new Uint8Array(r,20,i))),o=t=>{let n=a.accessors[t],f=a.bufferViews[n.bufferView],l=dt[n.componentType],m=f.byteStride?f.byteStride/l.BYTES_PER_ELEMENT:1;return new pt(new l(r,28+i+f.byteOffset,n.count*m),m,!!n.normalized)};return Object.fromEntries(a.nodes.map(({name:t,mesh:n,scale:f})=>{let{attributes:l,indices:m}=a.meshes[n].primitives[0],u=new ft;return u.setAttribute("position",o(l.POSITION)),u.setAttribute("normal",o(l.NORMAL)),l.TEXCOORD_0!==void 0&&u.setAttribute("uv",o(l.TEXCOORD_0)),u.setIndex(o(m)),[t,{forme:u,echelle:f[0]}]}))}var U=window.GUSTO_IMAGES||{};for(let e of["carton-dechire","boule-pate","pate-prix","email-c","email-n","basilic","basilic-long"])U[e]&&document.documentElement.style.setProperty("--"+e,`url(${U[e]})`);var me={x:0,y:0};addEventListener("pointermove",e=>{e.pointerType==="mouse"&&(me.x=e.clientX/innerWidth*2-1,me.y=e.clientY/innerHeight*2-1)},{passive:!0});var he=24,ve=1.35;function Et(e){let r=new Me,i=new ht,a=new be,o=new ee(i,new ye({color:new vt(.16,.16,.18),side:mt}));o.scale.setScalar(24),r.add(o);let t=(u,s,d,x,v,h,M=.5,g=.5)=>{let S=new ee(a,new zt({side:yt,transparent:!0,depthWrite:!1,uniforms:{f:{value:h},g:{value:M},d:{value:g}},vertexShader:"varying vec2 q; void main() { q = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }",fragmentShader:`uniform float f, g, d; varying vec2 q;
          void main() {
            float a = smoothstep(0., g, q.x) * smoothstep(0., d, 1. - q.x) * smoothstep(0., .22, q.y) * smoothstep(0., .22, 1. - q.y);
            gl_FragColor = vec4(vec3(f), a);
          }`}));S.position.set(u,s,d),S.scale.set(x,v,1),S.lookAt(0,0,0),r.add(S)};t(-7,1,3.4,4.6,13,9,.9,.08),t(7.5,.5,1.2,2,12,11,.12,.5),t(-3,9,1.5,7,5,3,.2,.9),t(1.5,.5,10,9,9,1.5),t(0,-9,3,10,5,.7),t(-3.5,2,-9,5,10,2.4);let n=new Tt(e),f=n.fromScene(r,.004).texture;n.dispose();let l;return{lumiere:f,net:()=>(l||(l=new Nt(256,{type:wt,generateMipmaps:!0,minFilter:ge}),new xt(.1,50,l).update(e,r)),l.texture)}}var xe=0,V=async()=>{performance.now()-xe<10||(await new Promise(requestAnimationFrame),xe=performance.now())},J;async function Ot(){if(J)return J;let e=1024,r=new Float32Array(e*e),i=new Uint8Array(e*e),a=7,o=()=>(a=a*16807%2147483647)/2147483647,t=u=>(u%e+e)%e,n=(u,s)=>{let d=1+(u>8?o()*.35:o()*.12),x=(o()-.5)*.5,v=o()*6.28;for(let h=0;h<s;h++){let M=Math.floor(o()*e),g=Math.floor(o()*e),S=Math.ceil(u*1.5);if(!i[g*e+M]){for(let T=-S;T<=S;T++)for(let D=-S;D<=S;D++){let y=Math.atan2(T,D),p=u*(1+.1*Math.sin(y*2+v)+.06*Math.sin(y*3-v)),w=Math.hypot(D+T*x*.3,T/d)/p,c=t(g+T)*e+t(M+D);w<1.45&&(i[c]=1),w<1&&(r[c]=Math.max(r[c],u*.62*Math.pow(1-w*w,.62)))}return}}};await V();for(let u=0;u<34;u++)n(12+o()*9,40);await V();for(let u=0;u<150;u++)n(5.5+o()*6,30);await V();for(let u=0;u<620;u++)n(2.2+o()**2*3.4,12);let f=new Uint8Array(e*e*4),l=(u,s)=>r[t(s)*e+t(u)];for(let u=0;u<e;u++){await V();for(let s=0;s<e;s++){let d=(l(s-1,u)-l(s+1,u))*.5,x=(l(s,u-1)-l(s,u+1))*.5,v=Math.hypot(d,x,1),h=(u*e+s)*4;f[h]=(d/v+1)*127.5,f[h+1]=(x/v+1)*127.5,f[h+2]=(1/v+1)*127.5,f[h+3]=Math.min(1,l(s,u)/1.1)*255}}let m=new gt(f,e,e);return m.wrapS=m.wrapT=we,m.magFilter=Mt,m.minFilter=ge,m.generateMipmaps=!0,m.anisotropy=4,m.needsUpdate=!0,J=m}var Lt=[[-.37,-.33,.34,.31,-.1],[.42,.27,-.34,.26,.35],[-.35,.2,-.4,.19,-.5],[.37,-.31,.3,.19,.4],[.24,.52,-.46,.13,-.8]],Vt={},_t=e=>Vt[e]??=de(U["m-"+e]);async function Kt(e,r,i,{fixe:a=!1,autour:o=Lt}={}){let t=await Ot(),n=new Dt({canvas:e,antialias:!0,alpha:!0,preserveDrawingBuffer:a});n.toneMapping=St,n.toneMappingExposure=1.05;let f=new Me,l=new Pt(he,1,1,40),m=new Ft,{lumiere:u,net:s}=Et(n);f.environment=u;let d=.5/Math.tan(he*Math.PI/360);l.position.z=d,l.near=d-1,l.far=d+2;let x=async y=>{let p=await m.loadAsync(i[y]);return p.colorSpace=At,p.anisotropy=8,p},v=new Rt(8,8),h={},M=r.map(()=>null),g=1,S=!1;async function T(y){let p=r[y],w=p.forme==="pochette",c=await Promise.all(["e-"+p.id,...w?["e-"+p.id+"-dos"]:[]].map(x)),[b]=c;p.forme==="fine"&&(b.wrapS=we,b.repeat.x=2,b.offset.x=.5+(p.face??0));let P=new bt,F=await fe(p,c,{gouttes:t,studio:s,souffler:V,volumes:_t});if(P.add(F),P.visible=!1,!a){let A=await Promise.all(p.autour.map(z=>h[z]??=x("f-"+z)));P.userData.autour=o.map(([z,R,E,N,_],te)=>{let{width:$,height:k}=A[te].image,O=new ee(new be(N*$/Math.max($,k),N*k/Math.max($,k)),new ye({map:A[te],transparent:!0,depthWrite:!1,toneMapped:!1}));return O.position.set(z,R,E),O.renderOrder=E>0?3:-1,O.userData={x:z,y:R,a:_},P.add(O),O})}Object.assign(P.userData,{tourne:F,textures:c}),!S&&(f.add(P),c.forEach(A=>n.initTexture(A)),await n.compileAsync(P,l,f),!S&&(P.visible=!0,n.setRenderTarget(v),n.render(P,l),n.setRenderTarget(null),P.visible=!1,M[y]=P))}function D(y){let p=M[y];p&&(M[y]=null,f.remove(p),p.userData.textures.forEach(w=>w.dispose()),p.userData.tourne.traverse(({geometry:w,material:c})=>{r[y].forme==="fine"&&!c?.map||(r[y].forme==="fine"&&c.clearcoatNormalMap.dispose(),c?.uniforms?.relief.value.dispose(),c?.dispose(),r[y].forme!=="fine"&&w?.dispose())}),p.userData.autour?.forEach(w=>(w.geometry.dispose(),w.material.dispose())))}return{charger:T,liberer:D,prete:y=>!!M[y],tailler(y,p,w){g=p,n.setPixelRatio(w),n.setSize(y,p*ve,!1),l.aspect=y/p,l.setViewOffset(y,p,0,0,y,p*ve)},poser(y,p){let w=M[y];w&&(w.visible=!!p,p&&(w.position.set(p.x/g,-p.y/g,p.z),w.scale.setScalar(p.h/g),w.rotation.set(p.bascule,0,-p.penche),w.userData.tourne.rotation.y=p.tour,w.userData.autour?.forEach((c,b)=>{let P=Math.min(1,Math.max(0,p.centre*1.5-.1-b*.09)),F=Math.min(1,Math.max(0,(p.pieces-b)/2))-1,A=P*P*(3-2*P)*(1+3.2*F**3+2.2*F**2);c.visible=A>.02,c.scale.setScalar(Math.max(.01,A)),c.position.x=c.userData.x*(.3+.7*A)+Math.sin(p.t*.8+b*1.7)*.008,c.position.y=c.userData.y*(.3+.7*A)+Math.sin(p.t*1.1+b*2)*.014,c.rotation.z=c.userData.a+Math.sin(p.t*.7+b)*.09+(1-A)*(b%2?2.4:-2.4)})))},fermer(){S=!0,M.forEach((y,p)=>D(p)),Object.values(h).forEach(y=>y.then(p=>p.dispose())),v.dispose(),n.dispose(),n.forceContextLoss()},dessiner(y,p,w,c=0,b=0){l.position.x=c*.16,l.position.y=-b*.1,l.lookAt(0,0,0),n.render(f,l)}}}export{Ot as gouttes,Kt as monter};
