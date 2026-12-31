import{BackSide as mt,BoxGeometry as ht,Color as vt,CubeCamera as xt,DataTexture as gt,DoubleSide as yt,Group as bt,HalfFloatType as wt,LinearFilter as Mt,LinearMipmapLinearFilter as ge,Mesh as te,MeshBasicMaterial as ye,NeutralToneMapping as St,PerspectiveCamera as Pt,PlaneGeometry as be,PMREMGenerator as Tt,RepeatWrapping as we,Scene as Me,ShaderMaterial as zt,SRGBColorSpace as At,TextureLoader as Ft,WebGLCubeRenderTarget as Nt,WebGLRenderer as Dt,WebGLRenderTarget as Rt}from"../../lib/three.module.js";import{BufferAttribute as Qe,CatmullRomCurve3 as Ze,DoubleSide as Ke,Group as Z,LatheGeometry as Je,Mesh as U,MeshPhysicalMaterial as et,MeshStandardMaterial as tt,Vector2 as ue,Vector3 as at}from"../../lib/three.module.js";import{BufferAttribute as Se,BufferGeometry as Pe,DataTexture as Te,DataUtils as j,Group as ze,HalfFloatType as Ae,LatheGeometry as Fe,LinearFilter as Ne,Mesh as ae,MeshPhysicalMaterial as De,RepeatWrapping as Re,RGBAFormat as Ee,ShaderMaterial as Oe,Vector2 as G,Vector3 as Y}from"../../lib/three.module.js";var I=Math.PI*2,Le=(e,r=0,i=1)=>Math.min(i,Math.max(r,e)),_=(e,r,i)=>(i=Le((i-e)/(r-e)),i*i*(3-2*i)),X=e=>Math.exp(-e*e),Ve=[955,1007,1059,1111,1163,1215].flatMap(e=>[[e-20,241],[e,235]]),_e={cristaline:{haut:38,bas:1423,niveau:228,profil:[[100,84],[110,86],[116,98],[122,98],[128,86],[150,92],[200,139],[250,183],[300,228],[322,236],[350,242],[395,241],[412,236],[420,238],[670,238],[690,233],[708,239],[752,239],[778,229],[806,219],[850,217],[872,234],[890,241],...Ve,[1245,239],[1290,240],[1340,236],[1378,226],[1402,210],[1415,192],[1423,166]],bande:[414,676],papier:[[414,676]],relief:(e,r)=>.004*X((r+.205+.012*Math.cos(e*3))/.007),pieds:.035,teinte:[.9,.94,.985],fond:[.95,.975,1],voile:.5,bouchon:{r:.0735,h:.05,stries:96,couleur:15922680}}};function qe(e){let r=e.length,i=[],a=[];for(let o=0;o<r-1;o++)i.push((e[o+1][1]-e[o][1])/(e[o+1][0]-e[o][0]));for(let o=0;o<r;o++){let[t,n]=[i[o-1]??i[o],i[o]??i[o-1]];a.push(t*n<=0?0:2*t*n/(t+n))}return o=>{if(o<=e[0][0])return e[0][1];if(o>=e[r-1][0])return e[r-1][1];let t=0;for(;e[t+1][0]<o;)t++;let n=e[t+1][0]-e[t][0],p=(o-e[t][0])/n,[l,m]=[p*p,p*p*p];return(2*m-3*l+1)*e[t][1]+(m-2*l+p)*n*a[t]+(3*l-2*m)*e[t+1][1]+(m-l)*n*a[t+1]}}var Ce=`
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
  }`;function Ue(e,r,i,a,o,t,n){return new Oe({transparent:!0,premultipliedAlpha:!0,uniforms:{studio:{value:a},etiquette:{value:r},gouttes:{value:i},relief:{value:o},teinte:{value:new Y(...e.teinte)},fond:{value:new Y(...e.fond)},voile:{value:e.voile},niveau:{value:n(e.niveau)},bande:{value:new G(n(e.bande[1]),n(e.bande[0]))},corps:{value:new G(...t)}},vertexShader:`varying vec3 P, V0, Nv, O0, O1, O2;
      void main() {
        P = position; Nv = normal;
        mat3 m = mat3(modelMatrix);
        O0 = m[0]; O1 = m[1]; O2 = m[2];
        V0 = (inverse(modelMatrix) * vec4(cameraPosition, 1.)).xyz;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.);
      }`,fragmentShader:Ce})}function $e({r:e,h:r,stries:i,couleur:a}){let o=i*4,t=r*.055,n=r*.74,p=[[1e-4,0,0],[e*.8,0,0],[e*.86,-t*.08,0],[e-t*1.2,-t*.3,0],[e-t*.35,-t*.8,.1],[e,-t*1.9,.5],[e*1.003,-t*3,1],[e*1.008,-n+t,1],[e*1.008,-n+t*.25,.8],[e*.985,-n,0],[e*.95,-n-t*.1,0],[e*.95,-n-t*.55,0],[e*1,-n-t*.6,0],[e*1.02,-n-t*.9,0],[e*1.025,-r+t*.5,0],[e*1.015,-r,0],[e*.9,-r,0]],l=new Fe(p.map(([u,c])=>new G(u,c)).reverse(),o),m=l.attributes.position,s=p.length;for(let u=0;u<m.count;u++){let c=p[s-1-u%s][2];if(!c)continue;let x=1-c*.022*[0,.55,1,.55][Math.floor(u/s)%4];m.setX(u,m.getX(u)*x),m.setZ(u,m.getZ(u)*x)}return l.computeVertexNormals(),oe(l,s,o),new ae(l,new De({color:a,roughness:.42,clearcoat:.35,clearcoatRoughness:.3,sheen:.25,sheenColor:a,sheenRoughness:.6}))}function oe(e,r,i){let a=e.attributes.normal,o=new Y;for(let t=0;t<r;t++){let n=i*r+t;o.set(a.getX(t)+a.getX(n),a.getY(t)+a.getY(n),a.getZ(t)+a.getZ(n)).normalize(),a.setXYZ(t,o.x,o.y,o.z),a.setXYZ(n,o.x,o.y,o.z)}}async function re(e,r,i,a,o){let t=_e[e],n=t.bas-t.haut,p=d=>(t.haut-d)/n,l=qe(t.profil),m=t.profil.at(-1)[1]/n,s=[p(t.profil[0][0]),-1],u=(d,y)=>{let N=t.haut-y*n,T=t.papier.reduce((O,[R,L])=>O+_(R-1.5,R+1.5,N)*(1-_(L-1.5,L+1.5,N)),0),D=_(-.875,-1,y),A=Math.abs(Math.sin(d*2.5+Math.PI/4)),E=t.pieds*D*X(A/(.16+.34*D))*.85;return l(N)/n+t.relief(d,y)+T*9e-4-E},[c,x]=[384,768],v=new Float32Array(c*x),h=new Uint16Array(c*x*4);for(let d=0;d<x;d++){await o();for(let y=0;y<c;y++)v[d*c+y]=u(y/c*I,s[0]+(d+.5)/x*(s[1]-s[0]))}for(let d=0;d<x;d++){await o();let[y,N]=[Math.max(0,d-1),Math.min(x-1,d+1)];for(let T=0;T<c;T++){let D=v[d*c+T],A=(d*c+T)*4;h[A]=j.toHalfFloat((v[d*c+(T+1)%c]-v[d*c+(T+c-1)%c])*c/2/I/D),h[A+1]=j.toHalfFloat((v[N*c+T]-v[y*c+T])*x/(N-y)/(s[1]-s[0])),h[A+2]=j.toHalfFloat(D)}}let P=new Te(h,c,x,Ee,Ae);P.wrapS=Re,P.magFilter=P.minFilter=Ne,P.needsUpdate=!0;let g=240,w=[],F=14;for(let d=s[0];d>-.86;d-=.0042)w.push(d);for(let d=0;d<=34;d++)w.push(-.86-.14*Math.sin(d/34*(Math.PI/2)));let z=w.length+F,M=new Float32Array((g+1)*z*3),f=[];for(let d=0;d<=g;d++){await o();let y=d/g*I,[N,T]=[Math.sin(y),Math.cos(y)],D=X(Math.abs(Math.sin(y*2.5+Math.PI/4))/.5);for(let A=0;A<z;A++){let E=w[Math.min(A,w.length-1)],O=u(y,E);if(E+=t.pieds*.8*D*_(-.955,-1,E),A>=w.length){let R=(A-w.length+1)/F;O*=1-R,E+=(t.pieds*.75-t.pieds*.8*D)*_(.05,.85,R)}if(M.set([O*N,E,O*T],(d*z+A)*3),d<g&&A<z-1){let R=d*z+A;f.push(R,R+1,R+z,R+1,R+z+1,R+z)}}}let b=new Pe;b.setAttribute("position",new Se(M,3)),b.setIndex(f),await o(),b.computeVertexNormals(),oe(b,z,g);let S=new ze;return S.add(new ae(b,Ue(t,r,i,a,P,s,p)),$e(t.bouchon)),S}import{BufferAttribute as ke,BufferGeometry as Be,CatmullRomCurve3 as je,DoubleSide as Ie,Group as Ge,Mesh as ne,MeshPhysicalMaterial as ie,Vector2 as Ye,Vector3 as H}from"../../lib/three.module.js";var C=[.497,.862],se=[.98,1.4];function Xe(e,r,i){let a=new ie({color:16777215,map:e,metalness:1,roughness:.2,clearcoat:e?.6:0,clearcoatRoughness:.12,clearcoatNormalMap:r});return a.onBeforeCompile=o=>{o.uniforms.trou={value:new Ye(...C)},o.vertexShader=o.vertexShader.replace("#include <common>",`#include <common>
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
        #endif`)},a.customProgramCacheKey=()=>`poche${!!e}${i}`,a}function He(e,r,i,a,o){let{normals:t,binormals:n}=e.computeFrenetFrames(i),p=[],l=[],m=new H,s=(c,x,v)=>{for(let h=0;h<a;h++){let P=h/a*Math.PI*2;m.copy(c).addScaledVector(t[x],Math.cos(P)*v).addScaledVector(n[x],Math.sin(P)*v),p.push(m.x,m.y,m.z)}};for(let c=0;c<=i;c++)s(e.getPoint(c/i),c,r(c/i));for(let c=0;c<=8;c++)s(e.getPoint(1-c*.012),i-Math.round(c*.012*i),r(1)-o);for(let c=0;c<i+9;c++)for(let x=0;x<a;x++){let v=(x+1)%a,[h,P]=[c*a,(c+1)*a];l.push(h+x,h+v,P+x,h+v,P+v,P+x)}let u=new Be;return u.setAttribute("position",new ke(new Float32Array(p),3)),u.setIndex(l),u.computeVertexNormals(),u}function We(e){let r=(n,p,l)=>e.clone().add(new H(n,p,l)),i=new je([r(-.012,-.05,-.04),r(0,0,-.004),r(.022,.1,.03),r(.052,.235,.045),r(.067,.3,.048),r(.1,.355,.05),r(.16,.395,.052),r(.27,.45,.055)],!1,"centripetal");i.arcLengthDivisions=400;let[a,o]=[.54,.735],t=n=>.0215+(n>a&&n<o?.0035*Math.abs(Math.sin((n-a)/(o-a)*Math.PI*9))-.0012:0);return new ne(He(i,t,200,28,.003),new ie({color:16250610,roughness:.38,clearcoat:.4,clearcoatRoughness:.25,side:Ie}))}function ce([e,r],i,a){let o=new Ge;for(let[u,c]of[["devant",e],["dos",r],["fond",null]]){let{forme:x,echelle:v}=a[u];x.setAttribute("plat",x.attributes.uv);let h=new ne(x,Xe(c,i,u==="devant"));h.scale.setScalar(v),o.add(h)}let{forme:t,echelle:n}=a.devant,{uv:p,position:l}=t.attributes,m=0,s=u=>Math.hypot(p.getX(u)-C[0],p.getY(u)-C[1]);for(let u=1;u<p.count;u++)s(u)<s(m)&&(m=u);return o.add(We(new H().fromBufferAttribute(l,m).multiplyScalar(n))),{objet:o,bas:0,haut:se[1]*C[1]+.47}}var ot=128;function pe(e,r){e.vertexShader=e.vertexShader.replace("#include <common>",`#include <common>
varying vec3 ici;`).replace("#include <begin_vertex>",`#include <begin_vertex>
ici = position;`),e.fragmentShader=e.fragmentShader.replace("#include <common>",`#include <common>
      varying vec3 ici;
      vec3 onde(vec3 p) { return sin(p.yzx * 2.3 + 1.7 * sin(p.zxy * 1.3)) * .6 + sin(p.zxy * 5.1 + 2. * sin(p.yzx * 2.9)) * .4; }`).replace("#include <normal_fragment_maps>",`#include <normal_fragment_maps>
      normal = normalize(normal + onde(ici * ${r}) * .008);`)}var J=(e={})=>{let r=new tt({color:15132907,metalness:1,roughness:.22,...e});return r.onBeforeCompile=i=>pe(i,"6."),r},le=J({vertexColors:!0,side:Ke}),rt=J({roughness:.3}),nt=J({roughness:.16}),it={corps:[.902,0,.91,.04,.955,.16,.99,.27,1,.4,1,2.3,1,4.4,.988,4.55,.95,4.69,.9,4.78],serti:.931,appui:[.792,4.91]};function W(e,r){let i=[];for(let a=0;a<e.length;a+=2)i.push(new at(e[a],e[a+1],0));return new Ze(i,!1,"centripetal").getPoints(r).map(a=>new ue(a.x,a.y))}function Q(e,r){let i=new Je([...e].reverse(),ot);if(r){let a=i.attributes.position,o=new Float32Array(a.count*3);for(let t=0;t<a.count;t++)o.fill(r(Math.hypot(a.getX(t),a.getZ(t)),a.getY(t)),t*3,t*3+3);i.setAttribute("color",new Qe(o,3))}return i}function st(e,r,i){let a=r.clone();a.repeat.set(2,2*i);let o=new et({map:e,metalness:.62,roughness:.34,clearcoat:1,clearcoatRoughness:.04,clearcoatNormalMap:a,clearcoatNormalScale:new ue(1,1)});return o.onBeforeCompile=t=>{pe(t,"4.6"),t.fragmentShader=t.fragmentShader.replace("#include <map_fragment>",`vec4 g = texture2D(clearcoatNormalMap, vClearcoatNormalMapUv);
        vec2 pente = g.xy * 2. - 1.;
        float eau = smoothstep(.15, .6, g.a);
        vec3 encre = texture2D(map, vMapUv).rgb, loupe = texture2D(map, vMapUv - pente * vec2(.022, .012)).rgb;
        float pied = texture2D(clearcoatNormalMap, vClearcoatNormalMapUv + vec2(-.002, .0045)).a * (1. - eau);
        encre *= 1. - .5 * pied;
        loupe = loupe * (.82 - .75 * pente.y + .2 * pente.x) + .1 * smoothstep(.1, .8, -pente.y);
        diffuseColor.rgb *= mix(encre, max(loupe, 0.), eau);`).replace("#include <metalnessmap_fragment>",`#include <metalnessmap_fragment>
metalnessFactor *= 1. - .85 * eau;`)},o}var ct;function lt({couvercle:e,languette:r}){let{corps:i,serti:a,appui:o}=it,t=new Z,n=i.at(-1),p=i.at(-2),l=Q(W(i.map((g,w)=>w%2?-g:g),64)),m=l.attributes.uv,s=l.attributes.position;for(let g=0;g<m.count;g++)m.setY(g,1+s.getY(g)/n);t.add(new U(l));let u=a-.128,c=-.056,x=[[i[0]-.004,-.012],[i[0]+.004,.003],[a-.008,.006],[a,.018],[a+.001,.05],[a-.003,.074],[a-.014,.087],[a-.028,.086],[a-.038,.072],[a-.044,.03],[a-.066,-.095],[a-.078,-.128],[a-.094,-.136],[a-.108,-.126],[a-.114,-.1],[a-.119,c-.008],[u,c]].flat();t.add(new U(Q(W(x,90),(g,w)=>g>a-.03?1:.3+.7*Math.min(1,Math.max(0,(w+.14)/.2))),le));for(let[g,w]of[[e,rt],[r,nt]]){let F=new U(g.forme,w);F.scale.setScalar(g.echelle*(u+.004)),F.position.y=c,F.rotation.y=Math.PI/2,t.add(F)}let[v,h]=o,P=[[p,n],[p-(p-v)*.45,n+(h-n)*.42],[v+.022,h-.05],[v+.004,h-.012],[v-.016,h],[v-.038,h-.014],[v-.056,h-.07],[v-.1,h-.13],[v*.6,h-.28],[v*.3,h-.35],[.001,h-.37]].flatMap(([g,w])=>[g,-w]);return t.add(new U(Q(W(P,60),g=>g>v-.03?1:.45+.4*(1-g/v)),le)),{g:t,ya:h,haut:n/Math.PI}}function ut(e,r,i){let{g:a,ya:o,haut:t}=ct??=lt(i),n=a.clone();return n.children[0].material=st(e,r,t),K(n,o,-.088)}function K(e,r,i){let a=new Z,o=r-i;e.position.y=(r+i)/2,a.add(e),a.scale.setScalar(1/o);let t=new Z;return t.add(a),t}async function fe(e,r,{gouttes:i,studio:a,souffler:o,volumes:t}){if(e.forme==="bouteille")return K(await re(e.id,r[0],i,a(),o),1,0);if(e.forme==="pochette"){let{objet:n,bas:p,haut:l}=ce(r,i,await t("poche"));return K(n,-p,-l)}return ut(r[0],i,await t("couvercle"))}import{BufferAttribute as pt,BufferGeometry as ft}from"../../lib/three.module.js";var dt={5120:Int8Array,5122:Int16Array,5123:Uint16Array};async function de(e){let r=await(await fetch(new URL(e,document.baseURI))).arrayBuffer(),i=new DataView(r).getUint32(12,!0),a=JSON.parse(new TextDecoder().decode(new Uint8Array(r,20,i))),o=t=>{let n=a.accessors[t],p=a.bufferViews[n.bufferView],l=dt[n.componentType],m=p.byteStride?p.byteStride/l.BYTES_PER_ELEMENT:1;return new pt(new l(r,28+i+p.byteOffset,n.count*m),m,!!n.normalized)};return Object.fromEntries(a.nodes.map(({name:t,mesh:n,scale:p})=>{let{attributes:l,indices:m}=a.meshes[n].primitives[0],s=new ft;return s.setAttribute("position",o(l.POSITION)),s.setAttribute("normal",o(l.NORMAL)),l.TEXCOORD_0!==void 0&&s.setAttribute("uv",o(l.TEXCOORD_0)),s.setIndex(o(m)),[t,{forme:s,echelle:p[0]}]}))}var $=window.GUSTO_IMAGES||{};for(let e of["carton-dechire","boule-pate","pate-prix","email-c","email-n","basilic","basilic-long"])$[e]&&document.documentElement.style.setProperty("--"+e,`url(${$[e]})`);var me={x:0,y:0};addEventListener("pointermove",e=>{e.pointerType==="mouse"&&(me.x=e.clientX/innerWidth*2-1,me.y=e.clientY/innerHeight*2-1)},{passive:!0});var he=24,ve=1.35;function Et(e){let r=new Me,i=new ht,a=new be,o=new te(i,new ye({color:new vt(.16,.16,.18),side:mt}));o.scale.setScalar(24),r.add(o);let t=(s,u,c,x,v,h,P=.5,g=.5)=>{let w=new te(a,new zt({side:yt,transparent:!0,depthWrite:!1,uniforms:{f:{value:h},g:{value:P},d:{value:g}},vertexShader:"varying vec2 q; void main() { q = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }",fragmentShader:`uniform float f, g, d; varying vec2 q;
          void main() {
            float a = smoothstep(0., g, q.x) * smoothstep(0., d, 1. - q.x) * smoothstep(0., .22, q.y) * smoothstep(0., .22, 1. - q.y);
            gl_FragColor = vec4(vec3(f), a);
          }`}));w.position.set(s,u,c),w.scale.set(x,v,1),w.lookAt(0,0,0),r.add(w)};t(-7,1,3.4,4.6,13,9,.9,.08),t(7.5,.5,1.2,2,12,11,.12,.5),t(-3,9,1.5,7,5,3,.2,.9),t(1.5,.5,10,9,9,1.5),t(0,-9,3,10,5,.7),t(-3.5,2,-9,5,10,2.4);let n=new Tt(e),p=n.fromScene(r,.004).texture;n.dispose();let l;return{lumiere:p,net:()=>(l||(l=new Nt(256,{type:wt,generateMipmaps:!0,minFilter:ge}),new xt(.1,50,l).update(e,r)),l.texture)}}var xe=0,q=async()=>{performance.now()-xe<10||(await new Promise(requestAnimationFrame),xe=performance.now())},ee;async function Ot(){if(ee)return ee;let e=1024,r=new Float32Array(e*e),i=new Uint8Array(e*e),a=7,o=()=>(a=a*16807%2147483647)/2147483647,t=s=>(s%e+e)%e,n=(s,u)=>{let c=1+(s>8?o()*.35:o()*.12),x=(o()-.5)*.5,v=o()*6.28;for(let h=0;h<u;h++){let P=Math.floor(o()*e),g=Math.floor(o()*e),w=Math.ceil(s*1.5);if(!i[g*e+P]){for(let F=-w;F<=w;F++)for(let z=-w;z<=w;z++){let M=Math.atan2(F,z),f=s*(1+.1*Math.sin(M*2+v)+.06*Math.sin(M*3-v)),b=Math.hypot(z+F*x*.3,F/c)/f,S=t(g+F)*e+t(P+z);b<1.45&&(i[S]=1),b<1&&(r[S]=Math.max(r[S],s*.62*Math.pow(1-b*b,.62)))}return}}};await q();for(let s=0;s<34;s++)n(12+o()*9,40);await q();for(let s=0;s<150;s++)n(5.5+o()*6,30);await q();for(let s=0;s<620;s++)n(2.2+o()**2*3.4,12);let p=new Uint8Array(e*e*4),l=(s,u)=>r[t(u)*e+t(s)];for(let s=0;s<e;s++){await q();for(let u=0;u<e;u++){let c=(l(u-1,s)-l(u+1,s))*.5,x=(l(u,s-1)-l(u,s+1))*.5,v=Math.hypot(c,x,1),h=(s*e+u)*4;p[h]=(c/v+1)*127.5,p[h+1]=(x/v+1)*127.5,p[h+2]=(1/v+1)*127.5,p[h+3]=Math.min(1,l(u,s)/1.1)*255}}let m=new gt(p,e,e);return m.wrapS=m.wrapT=we,m.magFilter=Mt,m.minFilter=ge,m.generateMipmaps=!0,m.anisotropy=4,m.needsUpdate=!0,ee=m}var Lt=[[-.37,-.33,.34,.31,-.1],[.42,.27,-.34,.26,.35],[-.35,.2,-.4,.19,-.5],[.37,-.31,.3,.19,.4],[.24,.52,-.46,.13,-.8]],Vt={},_t=e=>Vt[e]??=de($["m-"+e]);async function Kt(e,r,i,{fixe:a=!1,autour:o=Lt}={}){let t=await Ot(),n=new Dt({canvas:e,antialias:!0,alpha:!0,preserveDrawingBuffer:a});n.toneMapping=St,n.toneMappingExposure=1.05;let p=new Me,l=new Pt(he,1,1,40),m=new Ft,{lumiere:s,net:u}=Et(n);p.environment=s;let c=.5/Math.tan(he*Math.PI/360);l.position.z=c,l.near=c-1,l.far=c+2;let x=async M=>{let f=await m.loadAsync(i[M]);return f.colorSpace=At,f.anisotropy=8,f},v=new Rt(8,8),h={},P=r.map(()=>null),g=1,w=!1;async function F(M){let f=r[M],b=f.forme==="pochette",S=await Promise.all(["e-"+f.id,...b?["e-"+f.id+"-dos"]:[]].map(x)),[d]=S;f.forme==="fine"&&(d.wrapS=we,d.repeat.x=2,d.offset.x=.5+(f.face??0));let y=new bt,N=await fe(f,S,{gouttes:t,studio:u,souffler:q,volumes:_t});if(y.add(N),y.visible=!1,!a){let T=await Promise.all(f.autour.map(D=>h[D]??=x("f-"+D)));y.userData.autour=o.map(([D,A,E,O,R],L)=>{let{width:k,height:B}=T[L].image,V=new te(new be(O*k/Math.max(k,B),O*B/Math.max(k,B)),new ye({map:T[L],transparent:!0,depthWrite:!1,toneMapped:!1}));return V.position.set(D,A,E),V.renderOrder=E>0?3:-1,V.userData={x:D,y:A,a:R},y.add(V),V})}Object.assign(y.userData,{tourne:N,textures:S}),!w&&(p.add(y),S.forEach(T=>n.initTexture(T)),await n.compileAsync(y,l,p),!w&&(y.visible=!0,n.setRenderTarget(v),n.render(y,l),n.setRenderTarget(null),y.visible=!1,P[M]=y))}function z(M){let f=P[M];f&&(P[M]=null,p.remove(f),f.userData.textures.forEach(b=>b.dispose()),f.userData.tourne.traverse(({geometry:b,material:S})=>{r[M].forme==="fine"&&!S?.map||(r[M].forme==="fine"&&S.clearcoatNormalMap.dispose(),S?.uniforms?.relief.value.dispose(),S?.dispose(),r[M].forme!=="fine"&&b?.dispose())}),f.userData.autour?.forEach(b=>(b.geometry.dispose(),b.material.dispose())))}return{charger:F,liberer:z,prete:M=>!!P[M],tailler(M,f,b){g=f,n.setPixelRatio(b),n.setSize(M,f*ve,!1),l.aspect=M/f,l.setViewOffset(M,f,0,0,M,f*ve)},poser(M,f){let b=P[M];b&&(b.visible=!!f,f&&(b.position.set(f.x/g,-f.y/g,f.z),b.scale.setScalar(f.h/g),b.rotation.set(f.bascule,0,-f.penche),b.userData.tourne.rotation.y=f.tour,b.userData.autour?.forEach((S,d)=>{let y=Math.min(1,Math.max(0,f.centre*1.5-.1-d*.09)),N=Math.min(1,Math.max(0,(f.pieces-d)/2))-1,T=y*y*(3-2*y)*(1+3.2*N**3+2.2*N**2);S.visible=T>.02,S.scale.setScalar(Math.max(.01,T)),S.position.x=S.userData.x*(.3+.7*T)+Math.sin(f.t*.8+d*1.7)*.008,S.position.y=S.userData.y*(.3+.7*T)+Math.sin(f.t*1.1+d*2)*.014,S.rotation.z=S.userData.a+Math.sin(f.t*.7+d)*.09+(1-T)*(d%2?2.4:-2.4)})))},fermer(){w=!0,P.forEach((M,f)=>z(f)),Object.values(h).forEach(M=>M.then(f=>f.dispose())),v.dispose(),n.dispose(),n.forceContextLoss()},dessiner(M,f,b,S=0,d=0){l.position.x=S*.16,l.position.y=-d*.1,l.lookAt(0,0,0),n.render(p,l)}}}export{Ot as gouttes,Kt as monter};
