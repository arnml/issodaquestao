// A célula animal, toda desenhada por código. É um esquema: fora de escala e com cores inventadas.
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { PARTES } from "./partes.js";

const COR = Object.fromEntries(PARTES.map((p) => [p.id, p.cor]));
const V = (x, y, z) => new THREE.Vector3(x, y, z);

export function criarCena(alvo, { aoEscolher, rotulo }) {
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true }); // falha sem WebGL
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  alvo.appendChild(renderer.domElement);

  const cena = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 100);
  cena.add(new THREE.HemisphereLight("#ffffff", "#3a2a78", 1.6));
  const sol = new THREE.DirectionalLight("#ffffff", 1.6);
  sol.position.set(3, 5, 7);
  cena.add(sol);

  const tocaveis = [];
  const grupos = {};   // id -> materiais, para acender
  const ancoras = {};  // id -> ponto do rótulo

  const material = (id, cor = COR[id], extra = {}) => {
    const m = new THREE.MeshStandardMaterial({ color: cor, roughness: 0.55, emissive: cor, emissiveIntensity: 0, ...extra });
    m.userData.cor = m.color.clone();
    (grupos[id] ??= []).push(m);
    return m;
  };
  const por = (id, malha, pai = cena) => {
    malha.userData.id = id;
    tocaveis.push(malha);
    pai.add(malha);
    return malha;
  };
  const sombra = new THREE.Color("#241a5c");
  const invisivel = new THREE.MeshBasicMaterial({ visible: false });
  const bola = (r, m, p) => {
    const malha = new THREE.Mesh(new THREE.SphereGeometry(r, 20, 14), m);
    malha.position.copy(p);
    return malha;
  };
  const tubo = (pontos, r, m, fechado = false) =>
    new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pontos, fechado), 48, r, 10, fechado), m);

  // membrana: uma cuia aberta para quem olha
  const meia = (r, m) => {
    const malha = new THREE.Mesh(new THREE.SphereGeometry(r, 64, 40, Math.PI, Math.PI), m);
    return por("membrana", malha);
  };
  meia(3.12, material("membrana", "#2f9d93", { side: THREE.DoubleSide }));
  meia(2.98, material("membrana", "#3d2f8f", { side: THREE.BackSide }));
  por("membrana", new THREE.Mesh(new THREE.TorusGeometry(3.05, 0.13, 16, 128), material("membrana")));
  ancoras.membrana = V(-2.15, 2.15, 0);

  // núcleo, com uma fatia tirada para aparecer o nucléolo
  const nucleo = new THREE.Group();
  nucleo.position.set(-0.45, 0.25, -0.55);
  cena.add(nucleo);
  const corte = Math.PI * 0.55; // abertura virada para a frente (+z)
  por("nucleo", new THREE.Mesh(
    new THREE.SphereGeometry(1.05, 48, 32, Math.PI / 2 + corte / 2, Math.PI * 2 - corte),
    material("nucleo", COR.nucleo, { side: THREE.DoubleSide }),
  ), nucleo);
  por("nucleo", bola(0.36, material("nucleo", "#4a2fb0"), V(0.05, -0.05, 0.35)), nucleo);
  for (let i = 0; i < 6; i++) { // cromatina
    const a = i * 1.7;
    const pts = [0, 1, 2, 3, 4].map((j) =>
      V(Math.cos(a + j * 1.3) * 0.62, Math.sin(a * 2 + j) * 0.55, Math.sin(a + j * 1.3) * 0.3 + 0.1));
    por("nucleo", tubo(pts, 0.035, material("nucleo", "#d9d0ff")), nucleo);
  }
  ancoras.nucleo = V(-0.45, 1.3, -0.2);

  // retículo rugoso: folhas curvas em volta do núcleo, com ribossomos em cima
  const grao = new THREE.SphereGeometry(0.055, 10, 8);
  const ribMat = material("ribossomo");
  const ribossomo = (p, escala = 1) => {
    const g = new THREE.Mesh(grao, ribMat);
    g.position.copy(p);
    g.scale.setScalar(escala);
    por("ribossomo", g);
  };
  [[1.32, 2.0, 4.5], [1.6, 2.25, 4.7], [1.88, 2.55, 4.4]].forEach(([r, de, ate], k) => {
    const pts = Array.from({ length: 12 }, (_, i) => {
      const a = de + ((ate - de) * i) / 11;
      return V(-0.45 + Math.cos(a) * r, 0.25 + Math.sin(a) * r + Math.sin(i * 1.4 + k) * 0.05, -0.45 + k * 0.08);
    });
    const folha = tubo(pts, 0.085, material("reticulo"));
    folha.geometry.translate(0, 0, 0.45 - k * 0.08).scale(1, 1, 2.6).translate(0, 0, -0.45 + k * 0.08); // achata
    por("reticulo", folha);
    pts.forEach((p, i) => { if (i % 2 === k % 2) ribossomo(V(p.x, p.y, p.z + 0.25), 0.8); });
  });
  ancoras.reticulo = V(-1.95, -0.55, -0.2);

  // ribossomos soltos, em fileiras como num RNA mensageiro
  [[V(0.55, 1.75, 0.2), 0.2], [V(-2.25, 0.9, 0.1), 1.4], [V(0.15, -1.35, 0.55), -0.3]].forEach(([p, giro]) => {
    for (let i = 0; i < 5; i++) {
      ribossomo(V(p.x + Math.cos(giro) * i * 0.18, p.y + Math.sin(giro) * i * 0.18 + (i % 2) * 0.07, p.z), 1.4);
    }
    const alvoToque = bola(0.34, invisivel, V(p.x + Math.cos(giro) * 0.36, p.y + Math.sin(giro) * 0.36, p.z));
    por("ribossomo", alvoToque);
  });
  ancoras.ribossomo = V(0.9, 1.85, 0.2);

  // complexo golgiense: pilha de bolsas e vesículas
  const golgi = new THREE.Group();
  golgi.position.set(1.05, -0.3, -0.2);
  golgi.rotation.z = -0.5;
  cena.add(golgi);
  for (let i = 0; i < 5; i++) {
    const meio = 0.82 - Math.abs(i - 2) * 0.1;
    const pts = [-1, -0.5, 0, 0.5, 1].map((t) => V(i * 0.23 + t * t * 0.28, t * meio, 0));
    por("golgi", tubo(pts, 0.085, material("golgi")), golgi);
    por("golgi", bola(0.1, material("golgi"), pts[0]), golgi);
    por("golgi", bola(0.1, material("golgi"), pts[4]), golgi);
  }
  [[1.35, 0.55], [1.45, 0.05], [1.25, -0.6]].forEach(([x, y]) => por("golgi", bola(0.13, material("golgi"), V(x, y, 0.1)), golgi));
  ancoras.golgi = V(2.05, -0.5, 0);

  // mitocôndrias cortadas, mostrando as cristas
  [[1.5, 1.35, -0.35, 0.6, 1], [-1.6, -1.55, 0.05, -0.5, 1.05], [0.75, -2.05, -0.3, 0.15, 0.9], [-1.55, 1.75, -0.75, 2.3, 0.75]]
    .forEach(([x, y, z, giro, s]) => {
      const m = new THREE.Group();
      m.position.set(x, y, z);
      m.rotation.z = giro;
      m.scale.setScalar(s);
      cena.add(m);
      const casca = new THREE.CapsuleGeometry(0.36, 0.6, 8, 24).rotateZ(Math.PI / 2);
      por("mitocondria", new THREE.Mesh(casca, material("mitocondria")), m);
      const dentro = new THREE.Mesh(casca, material("mitocondria", "#ffd0b8"));
      dentro.scale.set(0.86, 0.76, 0.3);
      dentro.position.z = 0.3;
      por("mitocondria", dentro, m);
      const crista = Array.from({ length: 11 }, (_, i) => V(-0.45 + i * 0.09, (i % 2 ? 0.16 : -0.16), 0.43));
      por("mitocondria", tubo(crista, 0.038, material("mitocondria", "#b8322a")), m);
    });
  ancoras.mitocondria = V(1.5, 1.75, -0.2);

  // lisossomos, com as enzimas dentro
  [[2.15, 0.45, 0, 0.33], [-0.55, -2.25, 0, 0.27], [0.4, 2.35, -0.6, 0.25]].forEach(([x, y, z, r]) => {
    const p = V(x, y, z);
    por("lisossomo", bola(r, material("lisossomo"), p));
    for (let i = 0; i < 6; i++) {
      const a = i * 1.05;
      por("lisossomo", bola(r * 0.17, material("lisossomo", "#4f7a12"),
        V(x + Math.cos(a) * r * 0.52, y + Math.sin(a) * r * 0.52, z + r * 0.86)));
    }
  });
  ancoras.lisossomo = V(2.2, 0.85, 0.1);

  // citoesqueleto: fios que cruzam o fundo da célula
  [
    [V(-2.7, 0.4, -1), V(-1.2, -0.6, -1.7), V(0.6, -0.9, -1.9), V(2.6, -1.2, -1)],
    [V(-1.6, 2.4, -0.9), V(0.2, 0.9, -2.1), V(1.6, 0.1, -2), V(2.7, 0.9, -0.9)],
    [V(-0.2, -2.8, -0.8), V(0.7, -1.2, -1.6), V(1.3, 0.8, -2.2), V(0.9, 2.6, -1.1)],
    [V(-2.5, -1.3, -0.9), V(-1.4, -0.1, -1.9), V(-1.9, 1.3, -1.6), V(-2.3, 1.8, -0.7)],
    [V(2.8, 0.1, -0.5), V(2.05, -1.2, -0.4), V(1.6, -1.85, -0.7), V(1.4, -2.6, -0.6)],
  ].forEach((pts) => {
    por("citoesqueleto", tubo(pts, 0.032, material("citoesqueleto")));
    por("citoesqueleto", tubo(pts, 0.16, invisivel));
  });
  ancoras.citoesqueleto = V(2.3, -1.5, -0.45);

  // girar, aproximar e tocar
  const controles = new OrbitControls(camera, renderer.domElement);
  controles.enablePan = false;
  controles.enableDamping = true;
  controles.minAzimuthAngle = -1;
  controles.maxAzimuthAngle = 1;
  controles.minPolarAngle = Math.PI / 2 - 0.7;
  controles.maxPolarAngle = Math.PI / 2 + 0.7;
  renderer.domElement.style.touchAction = "none";

  const calmo = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let mexeu = calmo;
  let escolhida = null;
  let base = 12;
  controles.addEventListener("start", () => { mexeu = true; });

  const ajustar = () => {
    const { clientWidth: w, clientHeight: h } = alvo;
    if (!w || !h) return;
    renderer.setSize(w, h);
    camera.aspect = w / h;
    // distância em que a célula inteira cabe, em tela em pé ou deitada
    const meio = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
    base = 3.4 / (meio * Math.min(1, camera.aspect));
    controles.minDistance = base * 0.55;
    controles.maxDistance = base * 1.15;
    camera.position.setLength(base);
    camera.updateProjectionMatrix();
  };
  camera.position.set(0, 0, 12);
  const olho = new ResizeObserver(ajustar);
  olho.observe(alvo);
  ajustar();

  const raio = new THREE.Raycaster();
  const ponto = new THREE.Vector2();
  const acerto = (ev) => {
    const r = renderer.domElement.getBoundingClientRect();
    ponto.set(((ev.clientX - r.left) / r.width) * 2 - 1, -((ev.clientY - r.top) / r.height) * 2 + 1);
    raio.setFromCamera(ponto, camera);
    return raio.intersectObjects(tocaveis, false)[0]?.object.userData.id;
  };
  let desceu = null;
  const baixar = (ev) => { desceu = ev.isPrimary ? [ev.clientX, ev.clientY] : null; };
  const soltar = (ev) => {
    // arrastar gira; só um toque parado escolhe
    if (!desceu || Math.hypot(ev.clientX - desceu[0], ev.clientY - desceu[1]) > 8) return;
    const id = acerto(ev);
    if (id) aoEscolher(id);
  };
  const passar = (ev) => { if (ev.pointerType === "mouse") renderer.domElement.style.cursor = acerto(ev) ? "pointer" : "grab"; };
  renderer.domElement.addEventListener("pointerdown", baixar);
  renderer.domElement.addEventListener("pointerup", soltar);
  renderer.domElement.addEventListener("pointermove", passar);

  renderer.setAnimationLoop((t) => {
    if (!mexeu) camera.position.set(Math.sin(t / 2600) * 0.22, 0, 1).setLength(base);
    controles.update();
    const pulso = calmo ? 0.5 : 0.5 + Math.sin(t / 260) * 0.15;
    for (const [id, mats] of Object.entries(grupos)) {
      for (const m of mats) {
        // a escolhida acende e as outras apagam um pouco
        m.emissiveIntensity = id === escolhida ? (id === "membrana" ? pulso * 0.4 : pulso * 0.6) : 0;
        m.color.copy(m.userData.cor);
        if (escolhida && id !== escolhida) m.color.lerp(sombra, 0.62);
      }
    }
    renderer.render(cena, camera);
    if (escolhida) {
      const p = ancoras[escolhida].clone().project(camera);
      const meiaLargura = rotulo.offsetWidth / 2 + 6;
      const x = THREE.MathUtils.clamp(((p.x + 1) / 2) * alvo.clientWidth, meiaLargura, alvo.clientWidth - meiaLargura);
      const y = THREE.MathUtils.clamp(((1 - p.y) / 2) * alvo.clientHeight, 40, alvo.clientHeight - 6);
      rotulo.style.transform = `translate(${x}px, ${y}px) translate(-50%, -100%)`;
    }
  });

  return {
    escolher(id) { escolhida = id; if (id) mexeu = true; },
    destruir() {
      renderer.setAnimationLoop(null);
      olho.disconnect();
      controles.dispose();
      cena.traverse((o) => { o.geometry?.dispose(); o.material?.dispose(); });
      renderer.dispose();
      renderer.domElement.remove();
    },
  };
}
