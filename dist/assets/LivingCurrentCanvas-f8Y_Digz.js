import{a,j as l}from"./motion-vendor-DS_8718a.js";import{C as te,b as P,a as oe,V as u,T as re,B as ae,f as G,S as K,u as se,M as h}from"./three-vendor-B3SV9a39.js";import{u as ne,a as le,b as ie,L as k}from"./index-CP0_Tp8C.js";const ce=`
  varying vec2 vUv;
  varying vec3 vNormalView;
  varying vec3 vViewDir;

  void main() {
    vUv = uv;
    vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
    vNormalView = normalize(normalMatrix * normal);
    vViewDir = normalize(-mvPos.xyz);
    gl_Position = projectionMatrix * mvPos;
  }
`,ue=`
  uniform float uTime;
  uniform float uPulsePos;
  uniform float uVelocity;
  uniform float uHandoff;
  uniform float uIsLight;
  uniform vec3 uEmerald;
  uniform vec3 uCobalt;
  uniform vec3 uViolet;
  uniform vec3 uAmber;

  varying vec2 vUv;
  varying vec3 vNormalView;
  varying vec3 vViewDir;

  vec3 samplePalette(float t) {
    if (t < 0.25) {
      return mix(uEmerald, uViolet, smoothstep(0.0, 0.25, t));
    } else if (t < 0.50) {
      return mix(uViolet, uCobalt, smoothstep(0.25, 0.50, t));
    } else if (t < 0.72) {
      return mix(uCobalt, uEmerald, smoothstep(0.50, 0.62, t));
    } else if (t < 0.88) {
      return mix(uEmerald, uAmber, smoothstep(0.72, 0.86, t));
    }
    return mix(uAmber, uViolet, smoothstep(0.86, 1.0, t));
  }

  void main() {
    float s = vUv.x;
    vec3 baseColor = samplePalette(s);

    // Signed distance along spline relative to leading energy pulse
    float signedDist = s - uPulsePos;
    float absDist = abs(signedDist);

    // Direction-aware trailing wake (extends behind travel direction, flips naturally on reverse scroll)
    float dir = uVelocity >= -0.005 ? 1.0 : -1.0;
    float behind = -signedDist * dir;
    float trailLen = 0.22 + min(0.18, abs(uVelocity) * 0.45);
    float trail = behind > 0.0
      ? exp(-behind / trailLen) * smoothstep(trailLen * 1.4, 0.0, behind)
      : exp(-absDist * 28.0);

    // Bright leading energy head + harmonic living carrier shimmer
    float head = exp(-pow(absDist / 0.042, 2.0));
    float harmonic = 0.5 + 0.5 * sin(s * 64.0 - uTime * 3.4 * dir + vUv.y * 6.2831);
    float coreEnergy = clamp(head * (1.2 + uHandoff * 0.35) + trail * (0.55 + harmonic * 0.25), 0.0, 1.4);

    // Fresnel rim gives organic translucent 3D depth without flat neon lines
    float ndv = clamp(abs(dot(normalize(vNormalView), normalize(vViewDir))), 0.0, 1.0);
    float fresnel = pow(1.0 - ndv, 1.8);

    // Soft continuity baseline so pathway remains subtly palpable between pulses
    float basePath = mix(0.09, 0.14, uIsLight) + harmonic * 0.03;

    // Gentle fade near top/bottom tips
    float endCap = smoothstep(0.0, 0.03, s) * smoothstep(1.0, 0.97, s);

    float alpha = (basePath + coreEnergy * mix(0.42, 0.68, 1.0 - uIsLight) + fresnel * coreEnergy * 0.22) * endCap;
    vec3 finalColor = mix(baseColor, vec3(1.0), head * mix(0.28, 0.48, 1.0 - uIsLight));

    gl_FragColor = vec4(finalColor, clamp(alpha, 0.0, 0.88));
  }
`,g=32,me=`
  attribute float aSize;
  attribute float aAlpha;
  attribute vec3 aColor;

  varying float vAlpha;
  varying vec3 vColor;

  void main() {
    vAlpha = aAlpha;
    vColor = aColor;
    vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
    gl_PointSize = aSize * (260.0 / max(1.0, -mvPos.z));
    gl_Position = projectionMatrix * mvPos;
  }
`,pe=`
  varying float vAlpha;
  varying vec3 vColor;

  void main() {
    vec2 c = gl_PointCoord - vec2(0.5);
    float d = length(c);
    if (d > 0.5) discard;
    float soft = smoothstep(0.5, 0.06, d);
    gl_FragColor = vec4(vColor, soft * vAlpha);
  }
`,fe=({isLight:n,isCompact:p})=>{const{smoothedProgressRef:S,velocityRef:F,handoffIntensityRef:C,stageBoundsRef:Q}=ie(),W=a.useRef([]),Z=a.useRef([]),R=a.useRef(null),V=a.useRef(null),e=a.useMemo(()=>({emerald:new P(n?"#059669":"#10B981"),cobalt:new P(n?"#2563EB":"#60A5FA"),violet:new P(n?"#7C3AED":"#A78BFA"),amber:new P(n?"#EA580C":"#FB923C")}),[n]),{curve:T,tubeGeo:I,particleGeo:U,particlePosAttr:Y,particleAlphaAttr:O,particleColorAttr:q,particleSeeds:$}=a.useMemo(()=>{const t=p?.55:1,w=[new u(0,9.2,-.4),new u(-3.8*t,6.4,.5),new u(4.15*t,4.1,-.7),new u(-4.2*t,1.8,.45),new u(4.1*t,-.5,-.55),new u(-4*t,-2.9,.55),new u(4.15*t,-5.2,-.5),new u(-3.4*t,-7.2,.35),new u(0,-9.2,-.2)],v=new oe(w,!1,"catmullrom",.55),s=p?160:280,A=new re(v,s,p?.045:.055,10,!1),m=new ae,b=new Float32Array(g*3),y=new Float32Array(g),D=new Float32Array(g),H=new Float32Array(g*3),N=Array.from({length:g},(o,d)=>({offset:d/g,orbitRadius:.09+d%5*.045,phase:d*1.37,speed:.7+d%4*.25}));for(let o=0;o<g;o++)y[o]=(o%3===0?.24:.16)*(p?.85:1),D[o]=0;const j=new G(b,3),X=new G(y,1),_=new G(D,1),r=new G(H,3);return m.setAttribute("position",j),m.setAttribute("aSize",X),m.setAttribute("aAlpha",_),m.setAttribute("aColor",r),{curve:v,tubeGeo:A,particleGeo:m,particlePosAttr:j,particleAlphaAttr:_,particleColorAttr:r,particleSeeds:N}},[p]),i=a.useMemo(()=>new K({vertexShader:ce,fragmentShader:ue,transparent:!0,depthWrite:!1,uniforms:{uTime:{value:0},uPulsePos:{value:0},uVelocity:{value:0},uHandoff:{value:0},uIsLight:{value:n?1:0},uEmerald:{value:e.emerald.clone()},uCobalt:{value:e.cobalt.clone()},uViolet:{value:e.violet.clone()},uAmber:{value:e.amber.clone()}}}),[]),L=a.useMemo(()=>new K({vertexShader:me,fragmentShader:pe,transparent:!0,depthWrite:!1}),[]);a.useEffect(()=>{i.uniforms.uIsLight.value=n?1:0,i.uniforms.uEmerald.value.copy(e.emerald),i.uniforms.uCobalt.value.copy(e.cobalt),i.uniforms.uViolet.value.copy(e.violet),i.uniforms.uAmber.value.copy(e.amber)},[n,e,i]),a.useEffect(()=>()=>{I.dispose(),U.dispose(),i.dispose(),L.dispose()},[I,U,i,L]);const c=a.useMemo(()=>new u,[]),z=a.useMemo(()=>new u,[]),J=a.useMemo(()=>new u,[]),f=a.useMemo(()=>new P,[]);return se((t,w)=>{const v=Math.min(w,.05),s=h.clamp(S.current,.001,.999),A=F.current,m=C.current,b=t.clock.elapsedTime;i.uniforms.uTime.value=b,i.uniforms.uPulsePos.value=s,i.uniforms.uVelocity.value=A,i.uniforms.uHandoff.value=m,T.getPointAt(s,c);const y=1-Math.exp(-5.5*v),D=h.clamp(c.y,-7.2,7.2),H=-c.x*.14,N=7.4-m*.25;if(t.camera.position.x=h.lerp(t.camera.position.x,H,y),t.camera.position.y=h.lerp(t.camera.position.y,D,y),t.camera.position.z=h.lerp(t.camera.position.z,N,y),t.camera.lookAt(c.x*.08,t.camera.position.y,0),s<.25?f.lerpColors(e.emerald,e.violet,s/.25):s<.5?f.lerpColors(e.violet,e.cobalt,(s-.25)/.25):s<.72?f.lerpColors(e.cobalt,e.emerald,(s-.5)/.22):s<.88?f.lerpColors(e.emerald,e.amber,(s-.72)/.16):f.lerpColors(e.amber,e.violet,(s-.88)/.12),R.current&&V.current){R.current.position.copy(c);const r=.9+m*.45+Math.sin(b*4.2)*.08;R.current.scale.setScalar(r),V.current.color.copy(f),V.current.opacity=n?.55+m*.2:.78+m*.18}const j=A>=-.005?1:-1,X=.16+Math.min(.14,Math.abs(A)*.35);for(let r=0;r<g;r++){const o=$[r],d=o.offset*X,E=h.clamp(s-d*j,.001,.999);T.getPointAt(E,c),T.getTangentAt(E,z),J.set(-z.y,z.x,z.z*.5).normalize();const M=o.phase+b*o.speed,B=o.orbitRadius*(.5+o.offset*.8);c.addScaledVector(J,Math.cos(M)*B),c.z+=Math.sin(M)*B,Y.setXYZ(r,c.x,c.y,c.z);const x=(1-o.offset)*(.42+Math.min(.35,Math.abs(A)*.8));O.setX(r,n?x*.85:x),q.setXYZ(r,f.r,f.g,f.b)}Y.needsUpdate=!0,O.needsUpdate=!0,q.needsUpdate=!0;const _=Q.current;for(let r=0;r<k.length;r++){const o=W.current[r],d=Z.current[r];if(!o||!d)continue;const E=_[r],M=E?h.clamp(E.center,.03,.97):(r+.5)/k.length;T.getPointAt(M,c),o.position.copy(c),o.rotation.x=b*.45+r*.8,o.rotation.y=b*.35;const B=Math.abs(s-M),x=Math.max(0,1-B/.14),ee=.72+x*.65;o.scale.setScalar(h.lerp(o.scale.x,ee,y)),d.opacity=n?.16+x*.42:.2+x*.52}}),l.jsxs("group",{children:[l.jsx("mesh",{geometry:I,material:i}),l.jsx("points",{geometry:U,material:L}),l.jsxs("mesh",{ref:R,children:[l.jsx("sphereGeometry",{args:[.13,14,14]}),l.jsx("meshBasicMaterial",{ref:V,color:e.emerald,transparent:!0,opacity:.65})]}),k.map((t,w)=>l.jsxs("mesh",{ref:v=>{W.current[w]=v},children:[l.jsx("torusGeometry",{args:[.18,.014,8,32]}),l.jsx("meshBasicMaterial",{ref:v=>{Z.current[w]=v},color:e[t.roleZone],transparent:!0,opacity:.22})]},t.id))]})};class de extends a.Component{constructor(p){super(p),this.state={hasError:!1}}static getDerivedStateFromError(){return{hasError:!0}}render(){return this.state.hasError?null:this.props.children}}const be=()=>{const{prefersReducedMotion:n}=ne(),{isLight:p}=le(),[S,F]=a.useState(!1);return a.useEffect(()=>{const C=()=>F(window.innerWidth<768);return C(),window.addEventListener("resize",C,{passive:!0}),()=>window.removeEventListener("resize",C)},[]),n?null:l.jsx("div",{"aria-hidden":"true","data-testid":"living-current-layer",className:"pointer-events-none fixed inset-0 z-[2] overflow-hidden",children:l.jsx(de,{children:l.jsx(a.Suspense,{fallback:null,children:l.jsx(te,{dpr:S?[1,1]:[1,1.5],camera:{position:[0,7.2,7.4],fov:44},gl:{antialias:!0,alpha:!0,powerPreference:"high-performance"},children:l.jsx(fe,{isLight:p,isCompact:S})})})})})};export{be as LivingCurrentCanvas};
