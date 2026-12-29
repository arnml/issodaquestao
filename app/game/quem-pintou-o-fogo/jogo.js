"use client";

import { useEffect, useRef, useState } from "react";
import { criarMundo, NA, INICIO } from "./mundo.js";
import { sons, ligar, calar } from "./som.js";

const PROVA = "https://download.inep.gov.br/educacao_basica/enem/provas/2017/2017_PV_impresso_D2_CD7.pdf";
const GABARITO = "https://download.inep.gov.br/educacao_basica/enem/gabaritos/2017/cad_7_gabarito_azul_12112017.pdf";

const OPCOES = [
  ["A", "Reação do gás de cozinha com o sal, volatilizando gás cloro.", "Cadê o gás cloro no seu pulo? Volte e veja.", "queda"],
  ["B", "Emissão de fótons pelo sódio, excitado por causa da chama.", "Foi exatamente o que você fez."],
  ["C", "Produção de derivado amarelo, pela reação com o carboidrato.", "A cor não é de uma coisa amarela. É luz.", "queda"],
  ["D", "Reação do gás de cozinha com a água, formando gás hidrogênio.", "Cadê o sódio nessa história?", "gota"],
  ["E", "Excitação das moléculas de proteínas, com formação de luz amarela.", "Quase: excitação, sim. Mas quem pulou não foi a proteína.", "pulo"],
];

const FALAS_GENIO = [
  "Tinta? Nenhuma. Quem pintou o fogo fui eu.",
  "Você subiu com o calor. Na volta, devolveu a energia: eu.",
  "Nenhum elemento novo nasceu. O sódio continua sódio.",
  "Agora prova que entendeu. Isto caiu no ENEM.",
];

const SAIS = [
  { id: "sodio", nome: "Sódio", cor: "#ffc421", luz: "amarelo" },
  { id: "potassio", nome: "Potássio", cor: "#b36bff", luz: "lilás" },
  { id: "estroncio", nome: "Estrôncio", cor: "#ff3b30", luz: "vermelho" },
  { id: "bario", nome: "Bário", cor: "#9dff5c", luz: "verde-claro" },
  { id: "cobre", nome: "Cobre", cor: "#19e3c2", luz: "verde-azulado" },
];
const ETAPAS = ["panela", "gota", "chama", "pulo", "genio", "questao", "premio"];
const TITULOS = { panela: "A panela", gota: "Dentro da gota", chama: "Na chama", pulo: "O pulo", queda: "A queda", genio: "O gênio", questao: "Caiu no ENEM", premio: "Seus fogos" };

const novo = () => ({
  cena: "panela", comecou: false, tempo: 0, px: INICIO.x, py: INICIO.y, carga: 0, segurando: false, altura: 0, batida: 0, clarao: 0, treme: false,
  faixa: [0.55, 0.85], quedas: 0, revisao: false, rojoes: [], sentido: 1, agora: 0, impacto: false,
});

export default function Jogo() {
  const alvo = useRef(null);
  const topo = useRef(null);
  const painel = useRef(null);
  const barra = useRef(null);
  const mundo = useRef(null);
  const s = useRef(novo());
  const [comecou, setComecou] = useState(false);
  const [cena, setCena] = useState("panela");
  const [fala, setFala] = useState("A água do arroz derramou…");
  const [passo, setPasso] = useState(0);
  const [marcada, setMarcada] = useState(null);
  const [sal, setSal] = useState(null);
  const [pronta, setPronta] = useState(false);
  const [quedas, setQuedas] = useState(0);
  const [mudo, setMudo] = useState(false);
  const [semCena, setSemCena] = useState(false);

  function ir(nome, texto) {
    const e = s.current;
    Object.assign(e, { cena: nome, tempo: 0, carga: 0, segurando: false, batida: 0, clarao: 0, treme: false, sentido: 1, altura: 0 });
    if (nome === "gota") Object.assign(e, { px: INICIO.x, py: INICIO.y });
    sons.carregar(null);
    setCena(nome); setFala(texto || ""); setPronta(false);
  }
  const irGota = () => { sons.entrar(); ir("gota", "No sal, o sódio está sem um elétron. Arraste o pato até o lugar que sobrou."); };
  const irPulo = () => ir("pulo", "Segure para juntar a pancada. Solte quando a barra estiver no verde.");
  const irQueda = (texto) => { ir("queda", texto); Object.assign(s.current, { altura: 1, treme: true, brilhou: false }); };
  const irQuestao = () => { setMarcada(null); ir("questao"); };

  function jogar() {
    ligar(); sons.toque();
    Object.assign(s.current, { comecou: true, tempo: 0, avisou: false });
    setComecou(true);
  }
  function apertar(ev) {
    ligar();
    const e = s.current;
    if (e.cena === "chama" && !e.pousou) { e.segurando = true; sons.fogo(); }
    if (e.cena === "pulo" && e.batida <= 0 && e.altura < 0.05) { e.segurando = true; e.carga = 0; e.sentido = 1; }
    if (e.cena === "gota") { e.segurando = true; if (ev) mover(ev); }
  }
  function mover(ev) {
    const e = s.current;
    if (e.cena !== "gota" || !e.segurando) return;
    const p = mundo.current?.ponto(ev);
    if (p) { e.px = p.x; e.py = p.y; }
  }
  function soltar() {
    const e = s.current;
    if (!e.segurando) return;
    e.segurando = false;
    sons.carregar(null);
    if (e.cena === "pulo") Object.assign(e, { batida: 1, forca: e.carga, bateu: false });
  }

  // um passo da regra do jogo; o 3D chama isto a cada quadro
  function regra(dt, t) {
    const e = s.current;
    e.agora = t;
    if (e.comecou) e.tempo += dt;
    if (e.cena === "panela" && e.tempo > 2.6 && !e.avisou) { e.avisou = true; sons.fogo(); setFala("Ué. Quem pintou o fogo?"); setPronta(true); }
    if (e.cena === "gota" && Math.hypot(e.px - NA.x, e.py - (NA.y + NA.r)) < 0.55) {
      sons.subiu();
      if (e.revisao) irQuestao();
      else ir("chama", "A gota caiu no fogo e a água foi embora. Segure para o pato se agarrar ao átomo.");
    }
    if (e.cena === "chama" && !e.pousou) {
      e.carga = Math.max(0, Math.min(1, e.carga + (e.segurando ? dt / 1.6 : -dt)));
      if (e.segurando) sons.carregar(e.carga);
      if (e.carga >= 1) { e.pousou = true; e.segurando = false; e.impacto = true; sons.carregar(null); sons.subiu(); setFala("Na chama, o sódio ganha o elétron de volta. O elétron é você."); setPronta(true); }
    }
    if (e.cena === "pulo") {
      if (e.segurando) {
        e.carga += e.sentido * dt * (0.75 + e.quedas * 0.2);
        if (e.carga >= 1) { e.carga = 1; e.sentido = -1; }
        if (e.carga <= 0) { e.carga = 0; e.sentido = 1; }
        sons.carregar(e.carga);
      }
      if (e.batida > 0) {
        e.batida -= dt * 0.9;
        const k = 1 - e.batida;
        const certo = e.forca >= e.faixa[0] && e.forca <= e.faixa[1];
        if (k >= 0.42 && !e.bateu) { e.bateu = true; sons.pancada(); if (certo) sons.subiu(); }
        const voo = Math.max(0, Math.min(1, (k - 0.42) / 0.45));
        if (certo) e.altura = 1 - (1 - voo) ** 3;
        else e.altura = Math.sin(voo * Math.PI) * (e.forca < e.faixa[0] ? 0.55 * (e.forca / e.faixa[0]) : 0.8);
        if (e.batida <= 0) {
          e.batida = 0;
          if (certo) irQueda("Lá em cima não dá para ficar…");
          else { e.altura = 0; e.carga = 0; sons.errou(); setFala(e.forca < e.faixa[0] ? "Não existe meio degrau. Junte mais pancada." : "Passou do ponto para este degrau. De novo."); }
        }
      }
    }
    if (e.cena === "queda") {
      if (e.tempo < 1.3) e.altura = 1;
      else {
        e.treme = false;
        e.altura = Math.max(0, 1 - ((e.tempo - 1.3) * 3) ** 2);
        if (e.altura === 0 && !e.brilhou) {
          e.brilhou = true; e.clarao = 1; e.impacto = true; e.quedas += 1;
          sons.luz(); setQuedas(Math.min(e.quedas, 3));
          setFala(e.quedas === 1 ? "Luz amarela! Ela sai na volta, não na subida." : `Mais um clarão amarelo (${Math.min(e.quedas, 3)} de 3).`);
          setPronta(true);
        }
      }
      if (e.clarao > 0) e.clarao = Math.max(0, e.clarao - dt * 0.55);
    }
    if (barra.current) barra.current.style.transform = `scaleX(${Math.max(0.02, e.carga)})`;
    return e;
  }

  const passos = useRef({});
  passos.current = { regra, apertar, soltar };

  useEffect(() => {
    try { mundo.current = criarMundo(alvo.current, (dt, t) => passos.current.regra(dt, t)); }
    catch { setSemCena(true); return; }
    const tecla = (ev) => {
      if (ev.code !== "Space" || ev.target.closest?.("button,a,summary")) return;
      ev.preventDefault();
      if (ev.type === "keyup") return passos.current.soltar();
      if (ev.repeat) return;
      if (s.current.cena === "gota") return Object.assign(s.current, { px: NA.x, py: NA.y + NA.r });
      passos.current.apertar();
    };
    const solta = () => passos.current.soltar();
    window.addEventListener("keydown", tecla);
    window.addEventListener("keyup", tecla);
    window.addEventListener("pointerup", solta);
    window.addEventListener("pointercancel", solta);
    return () => {
      window.removeEventListener("keydown", tecla);
      window.removeEventListener("keyup", tecla);
      window.removeEventListener("pointerup", solta);
      window.removeEventListener("pointercancel", solta);
      mundo.current?.destruir();
      mundo.current = null;
    };
  }, []);

  // diz à câmera quanto da tela o painel cobre
  useEffect(() => {
    const medir = () => mundo.current?.margens(topo.current?.offsetHeight || 0, painel.current?.offsetHeight || 0);
    const olho = new ResizeObserver(medir);
    if (painel.current) olho.observe(painel.current);
    medir();
    return () => olho.disconnect();
  }, [cena, comecou]);

  function continuar() {
    const e = s.current;
    sons.toque();
    if (cena === "panela") return irGota();
    if (cena === "chama") return irPulo();
    if (cena === "queda") {
      if (e.revisao) return irQuestao();
      if (e.quedas < 3) return irPulo();
      setPasso(0); sons.luz();
      return ir("genio");
    }
    if (cena === "genio") return passo < FALAS_GENIO.length - 1 ? setPasso(passo + 1) : irQuestao();
  }

  function revisar(onde) {
    sons.toque();
    s.current.revisao = true;
    if (onde === "gota") return irGota();
    if (onde === "queda") return irQueda("Olhe bem o que sai na volta.");
    irPulo();
  }

  function responder(letra) {
    setMarcada(letra);
    if (letra === "B") sons.acertou(); else sons.errou();
  }

  function rojao(qual) {
    const e = s.current;
    const item = SAIS.find((x) => x.id === qual);
    setSal(qual);
    ligar(); sons.rojao();
    const n = e.rojoes.length ? e.rojoes[e.rojoes.length - 1].n + 1 : 0;
    e.rojoes.push({ n, cor: item.cor, t0: e.agora, x: ((n * 1.93 + 2.2) % 4.4) - 2.2, y: 1.2 + ((n * 1.37) % 2.6) });
    if (e.rojoes.length > 14) e.rojoes.shift();
    setFala(`${item.nome}: ${item.luz}. Cada elemento tem os seus degraus, por isso tem a sua cor.`);
  }

  function compartilhar() {
    mundo.current?.foto(async (blob) => {
      const arquivo = new File([blob], "meus-fogos.png", { type: "image/png" });
      if (navigator.canShare?.({ files: [arquivo] })) {
        try { await navigator.share({ files: [arquivo], text: "Pintei o fogo! Isso dá questão." }); } catch {}
        return;
      }
      const a = document.createElement("a");
      a.href = URL.createObjectURL(blob); a.download = arquivo.name; a.click();
      URL.revokeObjectURL(a.href);
    });
  }

  function premiar() {
    sons.toque();
    s.current.rojoes = [];
    ir("premio", "Escolha um sal e solte um rojão.");
    setSal(null);
  }

  const escolhida = OPCOES.find((o) => o[0] === marcada);
  const etapa = ETAPAS.indexOf(cena === "queda" ? "pulo" : cena);
  const segurar = comecou && ((cena === "gota") || (cena === "chama" && !pronta) || cena === "pulo");

  return (
    <main className="jogo" data-cena={cena}>
      <div className="palco" ref={alvo} onPointerDown={apertar} onPointerMove={mover} aria-label={`Jogo: ${TITULOS[cena]}`} />
      {cena !== "panela" && <div key={cena === "queda" ? "pulo" : cena} className="corte" />}
      <header className="topo" ref={topo} hidden={!comecou}>
        <ol aria-hidden="true">{ETAPAS.map((n, i) => <li key={n} className={i <= etapa ? "feita" : ""} />)}</ol>
        <div>
          <span className="fase">{TITULOS[cena]}</span>
          {(cena === "pulo" || cena === "queda") && <span className="claroes" aria-label={`${quedas} de 3 clarões`}>{[0, 1, 2].map((i) => <i key={i} className={i < quedas ? "aceso" : ""} />)}</span>}
          <button type="button" className="mudo" aria-pressed={!mudo} onClick={() => { calar(!mudo); setMudo(!mudo); }}>{mudo ? "Som: não" : "Som: sim"}</button>
        </div>
      </header>

      {!comecou ? (
        <section className="abertura" ref={painel}>
          <p className="marca">Isso dá questão · fase 1</p>
          <h1>Quem pintou<br /><em>o fogo?</em></h1>
          <p>Entre num átomo, pule como um elétron e resolva o que o ENEM perguntou.</p>
          {semCena ? <p>Seu navegador não mostra 3D. Tente em outro.</p> : <button type="button" className="acao" onClick={jogar}>Jogar</button>}
          <p className="mini">3 minutos · um dedo · sem cadastro</p>
        </section>
      ) : (
        <section className="folha" ref={painel}>
          {cena === "pulo" && <div className="medidor"><span ref={barra} /><b /></div>}
          {cena === "chama" && !pronta && <div className="medidor liso"><span ref={barra} /></div>}
          {cena !== "genio" && cena !== "questao" && <p className="fala" role="status" key={fala}>{fala}</p>}
          {segurar && cena !== "gota" && <p className="mini">Segure na tela, em qualquer lugar.</p>}
          {cena === "panela" && pronta && <button type="button" className="acao" onClick={continuar}>Entrar na gota</button>}
          {cena === "chama" && pronta && <button type="button" className="acao" onClick={continuar}>Ficar no átomo</button>}
          {cena === "queda" && pronta && <button type="button" className="acao" onClick={continuar}>{s.current.revisao ? "Voltar à questão" : s.current.quedas < 3 ? "Pular de novo" : "Quem é essa luz?"}</button>}
          {cena === "genio" && (
            <>
              <p className="genio" role="status" key={passo}>{FALAS_GENIO[passo]}</p>
              <button type="button" className="acao" onClick={continuar}>{passo < FALAS_GENIO.length - 1 ? "E aí?" : "Ver a questão"}</button>
            </>
          )}
          {cena === "questao" && (
            <div className="questao">
              <p className="selo">ENEM 2017 · 2º dia · caderno azul · questão 97</p>
              <p>A água do arroz derrama no fogo, e a chama azul fica amarela. Nessa água há sal de cozinha, carboidratos, proteínas e sais minerais. Por que a cor muda?</p>
              {OPCOES.map(([letra, texto]) => (
                <button key={letra} type="button" disabled={!!marcada} className={marcada === letra ? (letra === "B" ? "certa" : "errada") : ""} onClick={() => responder(letra)}>
                  <b>{letra}</b><span>{texto}</span>
                </button>
              ))}
              <div role="status">
                {escolhida && (
                  <div className="resposta">
                    <p><b>{escolhida[2]}</b></p>
                    {marcada === "B" ? (
                      <>
                        <p><b>Como usar na prova:</b> cor na chama é elétron que subiu com o calor e voltou soltando luz. Desconfie das alternativas que explicam a cor com um produto novo.</p>
                        <button type="button" className="acao" onClick={premiar}>Fazer meus fogos</button>
                      </>
                    ) : (
                      <button type="button" className="acao" onClick={() => revisar(escolhida[3])}>Voltar e ver</button>
                    )}
                  </div>
                )}
              </div>
              <p className="nota">Contada com as nossas palavras. <a href={PROVA} target="_blank" rel="noopener">Prova</a> e <a href={GABARITO} target="_blank" rel="noopener">gabarito</a> do Inep.</p>
            </div>
          )}
          {cena === "premio" && (
            <>
              <div className="sais">
                {SAIS.map((x) => (
                  <button key={x.id} type="button" aria-pressed={sal === x.id} style={{ "--c": x.cor }} onClick={() => rojao(x.id)}><i />{x.nome}</button>
                ))}
              </div>
              <button type="button" className="acao" onClick={compartilhar}>Guardar meu céu</button>
              <p className="mini">Siga o canal <b>Isso dá questão</b>.</p>
            </>
          )}
          <details>
            <summary>O que é faz de conta?</summary>
            <table>
              <tbody>
                <tr><td>O elétron é um pato num anel</td><td>Elétron não é bolinha em trilho; anéis e degraus são um modelo</td></tr>
                <tr><td>O átomo cabe na tela, com núcleo grande</td><td>O núcleo é minúsculo perto do átomo</td></tr>
                <tr><td>Você escolhe a força do pulo</td><td>São colisões ao acaso; só alguns átomos sobem a cada instante</td></tr>
                <tr><td>Um clarão que enche a tela</td><td>Cada volta solta um fóton, fraco demais para ver sozinho</td></tr>
                <tr><td>Um degrau por elemento</td><td>Há vários degraus; a cor vista mistura os que dão luz visível</td></tr>
              </tbody>
            </table>
          </details>
        </section>
      )}
    </main>
  );
}
