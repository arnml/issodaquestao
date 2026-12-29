// Monta o 3D, escolhe a câmera de cada cena e anima tudo a partir do estado do jogo.
import * as THREE from "three";
import { EffectComposer } from "three/examples/jsm/postprocessing/EffectComposer.js";
import { RenderPass } from "three/examples/jsm/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/examples/jsm/postprocessing/UnrealBloomPass.js";
import { OutputPass } from "three/examples/jsm/postprocessing/OutputPass.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import * as P from "./pecas.js";

export const NA = { x: 1.05, y: 0.55, r: 1.3 };
export const INICIO = { x: -1.5, y: -2.3 };
const R = [0.95, 1.6, 2.3], ALTO = 3.25;
const PI2 = Math.PI * 2;
const lerp = THREE.MathUtils.lerp;

// para onde a câmera olha e quanto precisa caber, em cada cena
const CAMERAS = {
  panela: { olha: [0, 0.7, 0], meiaL: 2.3, meiaA: 2.6, alto: 0.32 },
  gota: { olha: [0, 0, 0], meiaL: 3.05, meiaA: 3.4, alto: 0 },
  chama: { olha: [0, 0.1, 0], meiaL: 3.2, meiaA: 3.8, alto: 0 },
  pulo: { olha: [0, 0.45, 0], meiaL: 3.45, meiaA: 4, alto: 0 },
  queda: { olha: [0, 0.45, 0], meiaL: 3.45, meiaA: 4, alto: 0 },
  genio: { olha: [0, -0.2, 0], meiaL: 2.5, meiaA: 2.6, alto: 0.05 },
  questao: { olha: [0, -0.2, 0], meiaL: 2.5, meiaA: 2.6, alto: 0.05 },
  premio: { olha: [0, 0.2, 0], meiaL: 3.1, meiaA: 4.1, alto: 0.04 },
};

export function criarMundo(alvo, quadro) {
  const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: "high-performance" });
  const dpr = Math.min(devicePixelRatio || 1, 1.75);
  renderer.setPixelRatio(dpr);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  alvo.appendChild(renderer.domElement);

  const cena = new THREE.Scene();
  const ceu = document.createElement("canvas"); ceu.width = 8; ceu.height = 512;
  const cg = ceu.getContext("2d");
  const grad = cg.createLinearGradient(0, 0, 0, 512);
  grad.addColorStop(0, "#070418"); grad.addColorStop(0.55, "#1b1049"); grad.addColorStop(1, "#2e1a63");
  cg.fillStyle = grad; cg.fillRect(0, 0, 8, 512);
  cena.background = new THREE.CanvasTexture(ceu); cena.background.colorSpace = THREE.SRGBColorSpace;
  const pmrem = new THREE.PMREMGenerator(renderer);
  cena.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  cena.environmentIntensity = 0.45;
  const sol = new THREE.DirectionalLight("#fff2dd", 1.7); sol.position.set(3, 6, 7); cena.add(sol);
  const contra = new THREE.DirectionalLight("#7b5cff", 2.4); contra.position.set(-6, 1, -3); cena.add(contra);

  const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 200);
  const composer = new EffectComposer(renderer);
  composer.addPass(new RenderPass(cena, camera));
  const brilhar = new UnrealBloomPass(new THREE.Vector2(256, 256), 0.45, 0.5, 0.88);
  composer.addPass(brilhar);
  composer.addPass(new OutputPass());

  // poeira de luz ao fundo
  const po = new THREE.BufferGeometry();
  const pontos = new Float32Array(600 * 3);
  for (let i = 0; i < 600; i++) pontos.set([(Math.random() - 0.5) * 44, (Math.random() - 0.5) * 44, -4 - Math.random() * 22], i * 3);
  po.setAttribute("position", new THREE.BufferAttribute(pontos, 3));
  const poeira = new THREE.Points(po, new THREE.PointsMaterial({ color: "#a99bff", size: 0.07, transparent: true, opacity: 0.75, depthWrite: false }));
  cena.add(poeira);

  const grupo = () => { const g = new THREE.Group(); g.visible = false; cena.add(g); return g; };

  // o pato anda entre as cenas
  const pato = P.criarPato(); cena.add(pato);

  // 0. cozinha
  const cozinha = P.criarCozinha(); cozinha.visible = false; cena.add(cozinha);

  // 1. gota
  const gota = grupo();
  const casca = new THREE.Mesh(new THREE.SphereGeometry(3.6, 64, 48), new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { t: { value: 0 } },
    vertexShader: `uniform float t; varying vec3 n; varying vec3 v;
      void main(){ vec3 p=position*(1.0+0.012*sin(position.y*3.0+t*2.0)+0.01*sin(position.x*4.0-t*1.6));
        vec4 m=modelViewMatrix*vec4(p,1.0); n=normalize(normalMatrix*normal); v=-m.xyz; gl_Position=projectionMatrix*m; }`,
    fragmentShader: `varying vec3 n; varying vec3 v; void main(){ float f=pow(1.0-abs(dot(normalize(n),normalize(v))),2.6);
      gl_FragColor=vec4(vec3(0.25,0.65,1.0)*(f*0.95+0.025),1.0); }`,
  }));
  casca.scale.set(0.95, 1.05, 0.55); gota.add(casca);
  const cloro = P.verniz("#3ddc84", { emissive: "#0b5c34", emissiveIntensity: 0.6 }), sodio = P.verniz("#9d7bff", { emissive: "#2f1a8a", emissiveIntensity: 0.7 });
  const ions = [[-2, 1.9, 1], [-0.45, 2.5, 0], [2.3, 2.4, 1], [-2.45, 0.3, 0], [-0.65, 0.1, 1], [-1.5, -1.2, 1], [2.1, -1.5, 0], [0.55, -2.3, 0], [-0.2, -1.25, 0], [1.9, -2.9, 1]]
    .map(([x, y, cl], i) => {
      const g = new THREE.Group(); g.position.set(x, y, -0.3 - (i % 3) * 0.25);
      P.bola(cl ? cloro : sodio, [0, 0, 0], cl ? 0.4 : 0.3, g);
      const e = P.etiqueta(cl ? "Cl⁻" : "Na⁺", { tam: 0.34, fundo: null, cor: "#10052e" }); e.position.z = 0.45; g.add(e);
      g.userData = { x, y }; gota.add(g); return g;
    });
  const meuNa = new THREE.Group(); meuNa.position.set(NA.x, NA.y, 0); gota.add(meuNa);
  P.bola(sodio, [0, 0, 0], 0.36, meuNa);
  const nomeNa = P.etiqueta("Na⁺", { tam: 0.4, fundo: null, cor: "#10052e" }); nomeNa.position.z = 0.5; meuNa.add(nomeNa);
  const camadas = [[0.6, 2], [0.93, 8]].map(([r, n]) => {
    meuNa.add(P.anel(r, "#7d6ae0", 0.01));
    return { r, es: [...Array(n)].map(() => { const e = P.criarEletron(0.045); meuNa.add(e); return e; }) };
  });
  const vaga = P.tracejado(NA.r, 30); meuNa.add(vaga);
  const vagaLuz = P.halo("#ffd23f", 1.3, 1); vagaLuz.position.set(0, NA.r, 0); meuNa.add(vagaLuz);

  // 2 a 4. o átomo
  const atomo = grupo(); atomo.rotation.x = -0.34;
  const nucleo = P.criarNucleo(0.17); atomo.add(nucleo);
  R.forEach((r, i) => atomo.add(P.anel(r, i === 2 ? "#b4a2ff" : "#6f5ccc", i === 2 ? 0.022 : 0.014)));
  const eletrons = [2, 8].map((n, i) => [...Array(n)].map(() => { const e = P.criarEletron(0.085); atomo.add(e); return { e, i }; })).flat();
  const degrau = P.tracejado(ALTO, 60); atomo.add(degrau);
  const degrauAceso = P.anel(ALTO, "#ffd23f", 0.04, 1.8); atomo.add(degrauAceso);
  const nomes = [["3s", R[2]], ["3p", ALTO]].map(([txt, r]) => { const e = P.etiqueta(txt, { tam: 0.36 }); e.position.set(Math.cos(0.75) * r, Math.sin(0.75) * r, 0.1); atomo.add(e); return e; });
  const nomeNucleo = P.etiqueta("Na", { tam: 0.34 }); nomeNucleo.position.set(0, -0.62, 0.5); atomo.add(nomeNucleo);
  const quentes = [...Array(9)].map((_, i) => {
    const g = new THREE.Group();
    const m = P.verniz("#ff6a3d", { emissive: "#ff3b10", emissiveIntensity: 0.9 });
    P.bola(m, [-0.11, 0, 0], 0.13, g); P.bola(m, [0.11, 0, 0], 0.13, g);
    g.add(P.halo("#ff5a20", 0.9, 0.55)); atomo.add(g); return g;
  });
  const bala = new THREE.Group(); atomo.add(bala);
  const mb = P.verniz("#ff7a3d", { emissive: "#ff4a10", emissiveIntensity: 1.4 });
  P.bola(mb, [-0.17, 0, 0], 0.22, bala); P.bola(mb, [0.17, 0, 0], 0.22, bala);
  bala.add(P.halo("#ff6a20", 2.2, 0.8));
  const choque = P.anel(1, "#ffb05c", 0.04, 1.6); choque.material.transparent = true; atomo.add(choque);
  const fornalha = P.criarFogo([...Array(17)].map((_, i) => [-3.4 + i * 0.43, -4.4 - (i % 3) * 0.15, -0.5 - (i % 2) * 0.7, 1.5 + ((i * 7) % 4) * 0.3]), "#ff6a00", "#ffc94a", 0.85);
  fornalha.visible = false; cena.add(fornalha);
  // a luz que sai na queda
  const foton = [...Array(60)].map((_, i) => { const h = P.halo(i % 4 ? "#ffd23f" : "#fff6bf", 0.55, 0); cena.add(h); return h; });
  const clarao = P.halo("#ffcf2f", 1, 0); cena.add(clarao);

  // 5 e 6. o gênio
  const sala = grupo();
  const genio = P.criarGenio(); sala.add(genio);
  const palquinho = P.anel(1.7, "#ffd23f", 0.02, 0.8); palquinho.rotation.x = Math.PI / 2; palquinho.position.y = -3; sala.add(palquinho);

  // 7. o céu
  const festa = grupo();
  const predio = P.fosco("#0f0a2a", { roughness: 0.8 });
  const janelas = [P.brilho("#ffd98a", 0.85), P.brilho("#8fd8ff", 0.6), P.brilho("#2a2158")];
  const caixa = new THREE.BoxGeometry(1, 1, 1), vidro = new THREE.PlaneGeometry(0.09, 0.13);
  for (let i = 0; i < 19; i++) {
    const x = -7 + i * 0.78, h = 1.1 + ((i * 53) % 17) / 9, z = -1.2 - (i % 3) * 0.8;
    const b = new THREE.Mesh(caixa, predio); b.scale.set(0.68, h, 0.6); b.position.set(x, -3 + h / 2, z); festa.add(b);
    for (let c = 0; c < 3; c++) for (let l = 0; l < Math.floor(h / 0.28); l++) {
      const j = new THREE.Mesh(vidro, janelas[(i * 7 + c * 3 + l * 5) % 7 === 0 ? 0 : (i + c + l) % 11 === 0 ? 1 : 2]);
      j.position.set(x - 0.18 + c * 0.18, -2.8 + l * 0.28, z + 0.31); festa.add(j);
    }
  }
  const chao = new THREE.Mesh(new THREE.BoxGeometry(30, 0.4, 8), P.fosco("#120c30", { metalness: 0.8, roughness: 0.2 })); chao.position.y = -3.2; festa.add(chao);
  const fogos = P.criarFogos(); festa.add(fogos);

  // câmera e tamanho
  let folga = 0, folgaAlvo = 0, topo = 0;
  const olhar = new THREE.Vector3(), mira = new THREE.Vector3();
  let distancia = 10, nomeAntes = "";
  const calmo = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const ajustar = () => {
    const w = alvo.clientWidth, h = alvo.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h); composer.setPixelRatio(dpr); composer.setSize(w, h);
    camera.aspect = w / h;
  };
  const olho = new ResizeObserver(ajustar); olho.observe(alvo); ajustar();

  const relogio = new THREE.Clock();
  let tremor = 0;
  renderer.setAnimationLoop(() => {
    const dt = Math.min(0.05, relogio.getDelta());
    const t = relogio.elapsedTime;
    const e = quadro(dt, t);
    const nome = e.cena;
    const noAtomo = nome === "chama" || nome === "pulo" || nome === "queda";

    cozinha.visible = nome === "panela";
    gota.visible = nome === "gota";
    atomo.visible = noAtomo;
    sala.visible = nome === "genio" || nome === "questao";
    festa.visible = nome === "premio";
    fornalha.visible = nome === "chama";
    poeira.position.y = Math.sin(t * 0.1) * 0.6; poeira.rotation.z = t * 0.006;

    let bate = 0, eletron = false;
    pato.rotation.set(0, 0.95, 0);
    if (nome === "panela") {
      cozinha.userData.animar(t, e.tempo);
      pato.position.set(1.5, -0.68 + Math.abs(Math.sin(t * 2.4)) * 0.08, 2.15); pato.scale.setScalar(0.82); pato.rotation.y = 0.55;
      bate = e.tempo > 2.2 ? 1 : 0;
    }
    if (nome === "gota") {
      casca.material.uniforms.t.value = t;
      ions.forEach((g, i) => g.position.set(g.userData.x + Math.sin(t * 0.8 + i) * 0.14, g.userData.y + Math.cos(t * 0.65 + i * 2) * 0.14, g.position.z));
      camadas.forEach((c, i) => c.es.forEach((el, k) => el.userData.girar(c.r, t * (1.5 - i * 0.6) + (k * PI2) / c.es.length)));
      vaga.userData.mat.color.set("#ffd23f").multiplyScalar(1 + Math.sin(t * 6) * 0.6);
      vaga.rotation.z = t * 0.25;
      vagaLuz.scale.setScalar(1.2 + Math.sin(t * 6) * 0.4);
      pato.position.set(e.px, e.py - 0.3, 0.6); pato.scale.setScalar(0.72);
      bate = e.segurando ? 1 : 0.1;
    }
    if (noAtomo) {
      eletrons.forEach(({ e: el, i }, k) => el.userData.girar(R[i], t * (i ? 0.55 : 1.15) + ((k - (i ? 2 : 0)) * PI2) / (i ? 8 : 2)));
      nucleo.rotation.set(t * 0.3, t * 0.5, 0); nucleo.scale.setScalar(1 + Math.sin(t * 3) * 0.02);
      const aceso = e.altura > 0.97;
      degrau.visible = !aceso; degrauAceso.visible = aceso;
      degrau.rotation.z = t * 0.05;
      degrauAceso.scale.setScalar(1 + (e.treme ? Math.sin(t * 55) * 0.012 : 0));
      nomes.forEach((n) => { n.visible = nome !== "chama"; });
      quentes.forEach((q, i) => {
        const v = 1.1 + (i % 4) * 0.35;
        q.position.set(((t * v + i * 1.77) % 11) - 5.5, -3.6 + ((i * 2.3) % 7.6) + Math.sin(t * 2 + i) * 0.3, -1.4 + (i % 3) * 0.9);
        q.rotation.set(t * 3 + i, t * 2, t * 4 + i);
      });
      const raio = lerp(R[2], ALTO, e.altura);
      const chegada = nome === "chama" ? (1 - e.carga) * 1.6 : 0;
      atomo.updateMatrixWorld();
      pato.position.set(0, raio + chegada, 0.05).applyMatrix4(atomo.matrixWorld);
      pato.position.y -= 0.12;
      if (nome === "chama" && e.segurando) pato.position.x += Math.sin(t * 60) * 0.04;
      pato.scale.setScalar(0.78);
      eletron = nome !== "chama" || e.carga > 0.45;
      bate = e.segurando ? 0.7 : e.batida > 0 || (e.altura > 0 && e.altura < 0.98) ? 1 : 0.15;
      if (nome === "queda" && e.altura < 0.9 && !e.brilhou) pato.rotation.z = Math.sin(t * 18) * 0.3;
      // a molécula que dá a pancada
      const k = 1 - e.batida;
      bala.visible = e.batida > 0 && k < 0.45;
      if (bala.visible) { const s = k / 0.42; bala.position.set(lerp(-6, -0.35, s), lerp(R[2] - 1.4, R[2] + 0.15, s), 0.1); bala.rotation.z = t * 14; }
      choque.visible = e.batida > 0 && k >= 0.42 && k < 0.75;
      if (choque.visible) { const s = (k - 0.42) / 0.33; choque.position.set(0, R[2], 0); choque.scale.setScalar(0.12 + s * 0.8); choque.material.opacity = 1 - s; if (s < 0.1) tremor = Math.max(tremor, 0.09); }
      if (nome === "chama") {
        fornalha.userData.uni.t.value = t;
        fornalha.scale.set(1, 0.75 + e.carga * 0.55, 1);
        fornalha.userData.luz.intensity = 8;
      }
    }
    if (e.impacto) { tremor = 0.22; e.impacto = false; }
    // a luz que sai
    const c = e.clarao;
    foton.forEach((h, i) => {
      h.visible = c > 0 && noAtomo;
      if (!h.visible) return;
      const s = i / foton.length, anda = (1 - c) * 9;
      h.position.set(pato.position.x - 0.2 + anda - s * 4.5, pato.position.y + 0.15 + Math.sin(s * 26 - t * 18) * 0.42 * (1 - s * 0.5), 0.9);
      h.material.opacity = Math.min(1, c * 2) * (1 - s);
    });
    clarao.visible = c > 0 && noAtomo;
    if (clarao.visible) { clarao.position.copy(pato.position).setZ(1); clarao.scale.setScalar(2 + (1 - c) * 14); clarao.material.opacity = c * c; }

    if (sala.visible) {
      genio.position.set(0.35, 0.35 + Math.sin(t * 1.8) * 0.18, 0);
      genio.rotation.y = -0.2 + Math.sin(t * 0.7) * 0.18;
      const surge = Math.min(1, nome === "genio" ? e.tempo * 1.6 : 1);
      genio.scale.setScalar(surge * (1 + Math.sin(surge * Math.PI) * 0.25) * 1.05);
      genio.userData.animar(t);
      palquinho.rotation.z = t * 0.3;
      pato.position.set(-1.55, -2.1 + Math.sin(t * 2.2) * 0.07, 0.6); pato.rotation.y = 2.35; pato.scale.setScalar(0.9);
    }
    if (festa.visible) {
      fogos.userData.animar(e.agora, e.rojoes);
      pato.position.set(0, -3, 1); pato.scale.setScalar(0.95); pato.rotation.y = 1.45;
      bate = e.rojoes.length && e.agora - e.rojoes[e.rojoes.length - 1].t0 < 1.6 ? 1 : 0;
    }
    pato.userData.vestir(eletron);
    pato.userData.animar(t, bate);

    // câmera: cabe o que importa na parte da tela que o painel não cobre
    const cam = CAMERAS[nome];
    const h = alvo.clientHeight, w = alvo.clientWidth;
    folga = lerp(folga, folgaAlvo, 1 - Math.exp(-dt * 7));
    const livre = Math.max(0.36, 1 - (folga + topo) / h);
    const meio = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
    const querDist = Math.max(cam.meiaA / (meio * livre), cam.meiaL / (meio * camera.aspect));
    mira.set(...cam.olha);
    if (nome !== nomeAntes) { // cada cena começa mais longe e chega
      olhar.copy(mira); distancia = querDist * (nomeAntes === "pulo" || nomeAntes === "queda" ? 1.04 : 1.45);
      nomeAntes = nome;
    }
    olhar.lerp(mira, 1 - Math.exp(-dt * 5));
    distancia = lerp(distancia, querDist * (e.segurando && nome === "pulo" ? 0.95 : 1), 1 - Math.exp(-dt * 3.2));
    const giro = calmo ? 0 : Math.sin(t * 0.35) * (nome === "panela" ? 0.2 : 0.06);
    tremor = Math.max(0, tremor - dt * 0.6);
    const sacode = calmo ? 0 : tremor;
    camera.position.set(olhar.x + Math.sin(giro) * distancia + (Math.random() - 0.5) * sacode, olhar.y + cam.alto * distancia + (Math.random() - 0.5) * sacode, olhar.z + Math.cos(giro) * distancia);
    camera.lookAt(olhar);
    camera.setViewOffset(w, h, 0, (Math.min(folga, h * 0.62) - topo) / 2, w, h);
    brilhar.strength = 0.42 + c * 1.1;
    composer.render();
  });

  const raio = new THREE.Raycaster(), plano = new THREE.Plane(new THREE.Vector3(0, 0, 1), -0.6), ndc = new THREE.Vector2();
  return {
    // onde o dedo está, no plano em que o pato anda
    ponto(ev) {
      const r = renderer.domElement.getBoundingClientRect();
      ndc.set(((ev.clientX - r.left) / r.width) * 2 - 1, -((ev.clientY - r.top) / r.height) * 2 + 1);
      raio.setFromCamera(ndc, camera);
      return raio.ray.intersectPlane(plano, new THREE.Vector3());
    },
    margens(cima, baixo) { topo = cima; folgaAlvo = baixo; },
    foto(feito) { composer.render(); renderer.domElement.toBlob(feito); },
    destruir() {
      renderer.setAnimationLoop(null);
      olho.disconnect();
      cena.traverse((o) => { o.geometry?.dispose(); o.material?.dispose?.(); });
      pmrem.dispose(); composer.dispose(); renderer.dispose();
      renderer.domElement.remove();
    },
  };
}
