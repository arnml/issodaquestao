// As peças 3D da fase, todas feitas por código. Fora de escala e com cores inventadas.
import * as THREE from "three";

const V = (x, y, z) => new THREE.Vector3(x, y, z);
const PI2 = Math.PI * 2;

export const brilho = (cor, forca = 1) => new THREE.MeshBasicMaterial({ color: new THREE.Color(cor).multiplyScalar(forca), toneMapped: false });
export const fosco = (cor, extra = {}) => new THREE.MeshStandardMaterial({ color: cor, roughness: 0.55, ...extra });
export const verniz = (cor, extra = {}) => new THREE.MeshPhysicalMaterial({ color: cor, roughness: 0.28, clearcoat: 1, clearcoatRoughness: 0.18, ...extra });

const esfera = new THREE.SphereGeometry(1, 40, 28);
export function bola(mat, [x, y, z], r, pai) {
  const m = new THREE.Mesh(esfera, mat);
  m.position.set(x, y, z);
  if (Array.isArray(r)) m.scale.set(...r); else m.scale.setScalar(r);
  pai?.add(m);
  return m;
}

// um halo de luz que sempre olha para a câmera
let mancha;
export function halo(cor, tam, forca = 1) {
  if (!mancha) {
    const c = document.createElement("canvas"); c.width = c.height = 128;
    const g = c.getContext("2d");
    const d = g.createRadialGradient(64, 64, 0, 64, 64, 64);
    d.addColorStop(0, "rgba(255,255,255,1)"); d.addColorStop(0.3, "rgba(255,255,255,.45)"); d.addColorStop(1, "rgba(255,255,255,0)");
    g.fillStyle = d; g.fillRect(0, 0, 128, 128);
    mancha = new THREE.CanvasTexture(c);
  }
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: mancha, color: cor, opacity: forca, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
  s.scale.setScalar(tam);
  return s;
}

export function etiqueta(texto, { cor = "#fff", tam = 0.34, fundo = "rgba(20,12,48,.82)" } = {}) {
  const c = document.createElement("canvas");
  const g = c.getContext("2d");
  const fonte = "700 64px Inter, system-ui, sans-serif";
  g.font = fonte;
  c.width = Math.ceil(g.measureText(texto).width) + 56; c.height = 96;
  g.font = fonte; g.textAlign = "center"; g.textBaseline = "middle";
  if (fundo) { g.fillStyle = fundo; g.beginPath(); g.roundRect(0, 0, c.width, 96, 48); g.fill(); }
  g.fillStyle = cor; g.fillText(texto, c.width / 2, 52);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, transparent: true, depthWrite: false, depthTest: false }));
  s.scale.set((tam * c.width) / 96, tam, 1);
  s.renderOrder = 10;
  return s;
}

// o pato do canal (mesmas medidas do vídeo), olhando para -x
export function criarPato() {
  const g = new THREE.Group();
  const corpo = verniz("#ffc814"), asa = verniz("#f4ab00"), bico = verniz("#ff7a1a"), olho = verniz("#120a22", { roughness: 0.05 });
  bola(corpo, [0.06, 0.26, 0], [0.56, 0.34, 0.4], g);
  bola(corpo, [-0.2, 0.42, 0], [0.24, 0.26, 0.24], g);
  const rabo = new THREE.Mesh(new THREE.ConeGeometry(0.21, 0.4, 24), corpo);
  rabo.position.set(0.55, 0.42, 0); rabo.rotation.z = -0.95; g.add(rabo);
  const asas = [-1, 1].map((z) => { const a = bola(asa, [0.12, 0.32, z * 0.38], [0.3, 0.19, 0.08], g); a.rotation.set(-z * 0.15, 0, 0.15); return a; });
  const cabeca = new THREE.Group(); cabeca.position.set(-0.3, 0.68, 0); g.add(cabeca);
  bola(corpo, [0, 0, 0], [0.33, 0.32, 0.32], cabeca);
  [[0.06, 0.36, 0, -0.5], [-0.02, 0.37, 0.02, 0.35]].forEach(([x, y, z, giro]) => {
    const p = new THREE.Mesh(new THREE.CapsuleGeometry(0.035, 0.14, 4, 10), corpo);
    p.position.set(x, y, z); p.rotation.z = giro; cabeca.add(p);
  });
  bola(bico, [-0.36, -0.01, 0], [0.24, 0.065, 0.17], cabeca);
  bola(bico, [-0.33, -0.09, 0], [0.19, 0.045, 0.14], cabeca);
  [-1, 1].forEach((z) => {
    bola(olho, [-0.28, 0.1, z * 0.19], 0.075, cabeca);
    bola(brilho("#ffffff"), [-0.345, 0.135, z * 0.215], 0.022, cabeca);
  });
  const aura = new THREE.Group(); g.add(aura); aura.visible = false;
  const h = halo("#35c8ff", 2.6, 0.55); h.position.set(-0.05, 0.45, -0.2); aura.add(h);
  const anel = new THREE.Mesh(new THREE.TorusGeometry(0.82, 0.022, 8, 80), brilho("#6fe4ff", 1.6));
  anel.position.y = 0.42; aura.add(anel);
  const menos = etiqueta("−", { cor: "#0b2a3a", fundo: "#6fe4ff", tam: 0.34 }); menos.position.set(0.55, 1.15, 0); aura.add(menos);

  g.userData.vestir = (eletron) => {
    aura.visible = eletron;
    corpo.color.set(eletron ? "#45c9f5" : "#ffc814");
    asa.color.set(eletron ? "#1e9fd4" : "#f4ab00");
  };
  g.userData.animar = (t, bate) => {
    asas.forEach((a, i) => { const z = i ? 1 : -1; a.rotation.x = -z * (0.15 + bate * (0.5 + 0.5 * Math.sin(t * 22))); });
    cabeca.rotation.z = Math.sin(t * 2.1) * 0.06;
    anel.rotation.set(1.25 + Math.sin(t * 1.7) * 0.25, t * 1.4, 0);
  };
  g.rotation.y = 0.95;
  return g;
}

// uma língua de fogo que se mexe
const chamaVert = `uniform float t; uniform float fase; varying float v; varying vec3 n;
void main(){ vec3 p=position; v=uv.y;
  float onda=sin(p.y*7.0-t*11.0+fase)+sin(p.y*13.0-t*17.0+fase*2.3)*0.5;
  p.x+=onda*0.07*v; p.z+=cos(p.y*9.0-t*13.0+fase)*0.06*v; p.y*=1.0+0.14*sin(t*9.0+fase*3.0);
  n=normalize(normalMatrix*normal); gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.0); }`;
const chamaFrag = `uniform vec3 cor; uniform vec3 miolo; uniform float ganho; varying float v; varying vec3 n;
void main(){ float borda=pow(abs(n.z),1.6); float a=borda*(1.0-smoothstep(0.35,1.0,v))*0.95;
  vec3 c=mix(miolo,cor,smoothstep(0.0,0.45,v)); gl_FragColor=vec4(c*ganho,a); }`;
const gomo = new THREE.LatheGeometry(
  [[0, 0], [0.13, 0.08], [0.16, 0.22], [0.12, 0.45], [0.06, 0.72], [0.001, 1]].map(([x, y]) => new THREE.Vector2(x, y)), 20);
export function criarFogo(pontos, cor = "#2f8cff", miolo = "#d8f4ff", ganho = 1.35) {
  const g = new THREE.Group();
  const uni = { t: { value: 0 }, cor: { value: new THREE.Color(cor) }, miolo: { value: new THREE.Color(miolo) }, ganho: { value: ganho } };
  pontos.forEach(([x, y, z, s], i) => {
    const m = new THREE.Mesh(gomo, new THREE.ShaderMaterial({
      uniforms: { t: uni.t, cor: uni.cor, miolo: uni.miolo, ganho: uni.ganho, fase: { value: i * 1.9 } },
      vertexShader: chamaVert, fragmentShader: chamaFrag, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    }));
    m.position.set(x, y, z); m.scale.set(s, s * 1.35, s); g.add(m);
  });
  const luz = new THREE.PointLight(cor, 6, 8, 1.6); luz.position.set(0, pontos[0][1] + 0.6, 0.8); g.add(luz);
  g.userData.uni = uni; g.userData.luz = luz;
  return g;
}

// núcleo do sódio: 11 prótons e 12 nêutrons
export function criarNucleo(r = 0.16) {
  const g = new THREE.Group();
  const p = verniz("#ff5d52", { emissive: "#7a1608", emissiveIntensity: 0.7 }), n = verniz("#cfc6ff", { emissive: "#2c2266", emissiveIntensity: 0.6 });
  for (let i = 0; i < 23; i++) {
    const y = 1 - (i / 22) * 2, raio = Math.sqrt(1 - y * y), a = i * 2.39996;
    const d = i % 5 === 0 ? 0.55 : 1.55;
    bola(i % 2 ? p : n, [Math.cos(a) * raio * r * d, y * r * d, Math.sin(a) * raio * r * d], r, g);
  }
  g.add(halo("#ff8a5c", r * 11, 0.45));
  return g;
}

export function anel(r, cor = "#8f7bff", grossura = 0.014, forca = 0.9) {
  return new THREE.Mesh(new THREE.TorusGeometry(r, grossura, 8, 160), brilho(cor, forca));
}

export function tracejado(r, n = 44) {
  const g = new THREE.Group();
  const mat = brilho("#6d63a8");
  const geo = new THREE.TorusGeometry(r, 0.02, 8, 8, (PI2 / n) * 0.55);
  for (let i = 0; i < n; i++) { const m = new THREE.Mesh(geo, mat); m.rotation.z = (i * PI2) / n; g.add(m); }
  g.userData.mat = mat;
  return g;
}

// um elétron com rastro
export function criarEletron(tam = 0.09) {
  const g = new THREE.Group();
  const rastro = [0, 1, 2, 3, 4, 5, 6].map((i) => {
    const m = bola(brilho("#59d9ff", i ? 0.9 : 1.7), [0, 0, 0], tam * (1 - i * 0.12), g);
    m.material.transparent = true; m.material.opacity = 1 - i * 0.14;
    return m;
  });
  const h = halo("#35b8ff", tam * 8, 0.7); g.add(h);
  g.userData.girar = (r, a) => {
    rastro.forEach((m, i) => m.position.set(Math.cos(a - i * 0.07) * r, Math.sin(a - i * 0.07) * r, 0));
    h.position.copy(rastro[0].position);
  };
  return g;
}

export function criarGenio() {
  const g = new THREE.Group();
  bola(verniz("#f2b705", { emissive: "#8a5200", emissiveIntensity: 0.3, roughness: 0.45, envMapIntensity: 0.4 }), [0, 0, 0], 1, g);
  const h = halo("#ff9d00", 5, 0.42); h.position.z = -0.6; g.add(h);
  const tinta = verniz("#2a1540");
  const olhos = [-0.36, 0.36].map((x) => {
    const o = new THREE.Group(); o.position.set(x, 0.14, 0.9); g.add(o);
    bola(fosco("#d9d6e6"), [0, 0, 0], [0.24, 0.26, 0.14], o);
    bola(tinta, [0, -0.01, 0.13], 0.09, o);
    bola(brilho("#ffffff"), [0.035, 0.035, 0.215], 0.025, o);
    const aro = new THREE.Mesh(new THREE.TorusGeometry(0.31, 0.04, 12, 48), tinta); aro.position.z = 0.14; o.add(aro);
    return o;
  });
  const ponte = new THREE.Mesh(new THREE.CapsuleGeometry(0.035, 0.1, 4, 10), tinta);
  ponte.rotation.z = Math.PI / 2; ponte.position.set(0, 0.16, 1.05); g.add(ponte);
  const boca = new THREE.Mesh(new THREE.TorusGeometry(0.3, 0.045, 12, 40, Math.PI * 0.75), tinta);
  boca.rotation.z = Math.PI * 1.125; boca.position.set(0, -0.14, 0.95); g.add(boca);
  const cauda = [...Array(34)].map((_, i) => bola(brilho("#f5b400", 1), [0, 0, 0], 0.17 * (1 - i / 38), g));
  const faiscas = [...Array(14)].map(() => { const f = halo("#fff0a8", 0.32, 1); g.add(f); return f; });
  g.userData.animar = (t) => {
    cauda.forEach((c, i) => c.position.set(Math.sin(i / 4 - t * 6) * (i / 60), -1.02 - i * 0.055, -0.1));
    faiscas.forEach((f, i) => { const a = t * (0.5 + (i % 3) * 0.2) + i * 0.45; f.position.set(Math.cos(a) * 1.75, Math.sin(a * 1.3 + i) * 1.1, Math.sin(a) * 1.2); });
    const pisca = t % 3.4 < 0.12 ? 0.15 : 1;
    olhos.forEach((o) => { o.scale.y = pisca; });
  };
  return g;
}

// a panela de arroz no fogão
export function criarCozinha() {
  const g = new THREE.Group();
  const aco = fosco("#9d99b8", { metalness: 1, roughness: 0.34 });
  const ferro = fosco("#26213a", { metalness: 0.7, roughness: 0.45 });
  const perfil = [[0, 0], [1.28, 0], [1.42, 0.12], [1.46, 1.55], [1.56, 1.66], [1.5, 1.72], [1.38, 1.6], [1.34, 0.2], [0, 0.16]].map(([x, y]) => new THREE.Vector2(x, y));
  const panela = new THREE.Mesh(new THREE.LatheGeometry(perfil, 64), aco); g.add(panela);
  [-1, 1].forEach((l) => { const a = new THREE.Mesh(new THREE.TorusGeometry(0.3, 0.075, 12, 32, Math.PI), ferro); a.position.set(l * 1.5, 1.25, 0); a.rotation.z = (-l * Math.PI) / 2; g.add(a); });
  const espuma = fosco("#cfcabb", { roughness: 0.75, envMapIntensity: 0.3 });
  const bolhas = [...Array(70)].map((_, i) => {
    const a = i * 2.39996, r = 1.38 * Math.sqrt((i + 1) / 70);
    return bola(espuma, [Math.cos(a) * r, 1.62, Math.sin(a) * r], 0.11 + ((i * 7) % 5) * 0.028, g);
  });
  const pingos = [...Array(14)].map((_, i) => bola(verniz("#f6fbff", { transmission: 0.4 }), [0, -9, 0], 0.09 - (i % 3) * 0.015, g));
  const vapor = [...Array(12)].map(() => { const v = halo("#9fb4ff", 1.4, 0.08); g.add(v); return v; });
  // fogão
  const tampo = new THREE.Mesh(new THREE.BoxGeometry(14, 0.5, 7), fosco("#161229", { metalness: 0.25, roughness: 0.6 })); tampo.position.y = -0.95; g.add(tampo);
  const boca = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 1.1, 0.3, 48), ferro); boca.position.y = -0.62; g.add(boca);
  for (let i = 0; i < 4; i++) {
    const braco = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.13, 0.16), ferro);
    const a = (i * Math.PI) / 2 + Math.PI / 4;
    braco.position.set(Math.cos(a) * 1.45, -0.1, Math.sin(a) * 1.45); braco.rotation.y = -a; g.add(braco);
  }
  const fogo = criarFogo([...Array(18)].map((_, i) => { const a = (i * PI2) / 18; return [Math.cos(a) * 1.22, -0.5, Math.sin(a) * 1.22, 0.78]; }));
  g.add(fogo);
  // azulejos
  const azulejo = [fosco("#2c2463", { roughness: 0.22 }), fosco("#362b76", { roughness: 0.22 })];
  const quadro = new THREE.BoxGeometry(1.14, 1.14, 0.1);
  for (let x = -6; x <= 6; x++) for (let y = 0; y < 8; y++) {
    const m = new THREE.Mesh(quadro, azulejo[(x + y) & 1]); m.position.set(x * 1.2, -0.1 + y * 1.2, -3.2); g.add(m);
  }
  g.userData.animar = (t, tempo) => {
    const derramou = tempo > 2.2;
    const ferve = Math.min(1, tempo / 1.6);
    bolhas.forEach((b, i) => { b.position.y = 1.4 + ferve * 0.3 + Math.sin(t * 6 + i) * 0.05 * ferve + (i < 20 ? ferve * 0.14 : 0); });
    pingos.forEach((p, i) => {
      if (tempo < 1.3) return p.position.set(0, -9, 0);
      const k = (t * 0.9 + i / pingos.length) % 1;
      p.position.set(1.0 + Math.min(1, k * 3) * 0.1, 1.72 - k * k * 2.3, 1.15);
      p.scale.y = 0.09 + k * 0.12;
    });
    vapor.forEach((v, i) => {
      const k = (t * 0.22 + i / vapor.length) % 1;
      v.position.set(Math.sin(i * 2.7 + t) * 0.6, 1.8 + k * 2.6, Math.cos(i * 1.9) * 0.5);
      v.material.opacity = Math.sin(k * Math.PI) * 0.16 * ferve;
    });
    const mistura = Math.max(0, Math.min(1, (tempo - 2.2) * 2.5));
    fogo.userData.uni.cor.value.set("#2f8cff").lerp(new THREE.Color("#ff9d00"), mistura);
    fogo.userData.uni.miolo.value.set("#d8f4ff").lerp(new THREE.Color("#fff19a"), mistura);
    fogo.userData.uni.t.value = t;
    fogo.userData.luz.color.copy(fogo.userData.uni.cor.value);
    fogo.userData.luz.intensity = derramou ? 10 + Math.sin(t * 23) * 2 : 6;
    fogo.scale.setScalar(derramou ? 1.12 : 1);
  };
  return g;
}

// fogos de artifício: a posição de cada faísca sai de uma conta, então o rastro é a mesma conta um pouco antes
export function criarFogos(maximo = 14) {
  const POR = 130, RASTRO = 7, n = maximo * POR * RASTRO;
  const pos = new Float32Array(n * 3), cor = new Float32Array(n * 3);
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  geo.setAttribute("color", new THREE.BufferAttribute(cor, 3));
  const pontos = new THREE.Points(geo, new THREE.PointsMaterial({ size: 0.085, vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false }));
  pontos.frustumCulled = false;
  const dirs = [...Array(POR)].map((_, i) => {
    const y = 1 - (i / (POR - 1)) * 2, r = Math.sqrt(1 - y * y), a = i * 2.39996;
    return V(Math.cos(a) * r, y, Math.sin(a) * r).multiplyScalar(0.65 + ((i * 37) % 50) / 100);
  });
  const tinta = new THREE.Color();
  pontos.userData.animar = (t, rojoes) => {
    let k = 0;
    for (let f = 0; f < maximo; f++) {
      const r = rojoes[f];
      if (r) tinta.set(r.cor);
      for (let i = 0; i < POR; i++) for (let j = 0; j < RASTRO; j++, k += 3) {
        let luz = 0;
        if (r) {
          const idade = t - r.t0 - j * 0.035;
          if (idade > 0 && idade < 0.7) {
            if (i === 0) { const s = 1 - (1 - idade / 0.7) ** 2; pos[k] = r.x; pos[k + 1] = -2 + (r.y + 2) * s; pos[k + 2] = 0; luz = 1.2 - j * 0.15; }
          } else if (idade >= 0.7 && idade < 3.3) {
            const e = idade - 0.7, abre = (1 - Math.exp(-e * 3.2)) * 1.55, d = dirs[i];
            pos[k] = r.x + d.x * abre; pos[k + 1] = r.y + d.y * abre - e * e * 0.16; pos[k + 2] = d.z * abre;
            luz = Math.max(0, 1 - e / 2.6) * (1 - j / RASTRO) * 1.6 * (e > 1.4 && (i + Math.floor(t * 18)) % 3 === 0 ? 0.25 : 1);
          }
        }
        cor[k] = tinta.r * luz; cor[k + 1] = tinta.g * luz; cor[k + 2] = tinta.b * luz;
      }
    }
    geo.attributes.position.needsUpdate = geo.attributes.color.needsUpdate = true;
  };
  return pontos;
}
