"use client";

import { useEffect, useRef, useState } from "react";
import { PARTES, prova } from "./partes.js";

const LETRAS = "ABCDE";

function Questao({ q }) {
  const [marcada, setMarcada] = useState(null);
  return (
    <div className="questao">
      <p className="selo">ENEM {q.ano} · questão {q.numero} do caderno azul</p>
      {q.ligacao && <p className="nota">{q.ligacao}</p>}
      <p>{q.texto}</p>
      <ul>
        {q.opcoes.map((opcao, i) => {
          const letra = LETRAS[i];
          const estado = marcada && (letra === q.certa ? "certa" : letra === marcada ? "errada" : "apagada");
          return (
            <li key={letra}>
              <button type="button" className={estado || ""} disabled={!!marcada} onClick={() => setMarcada(letra)}>
                <b>{letra}</b><span>{opcao}</span>
              </button>
            </li>
          );
        })}
      </ul>
      <div role="status">
        {marcada && (
          <div className="resposta">
            <p><b>{marcada === q.certa ? "Acertou!" : `Não foi dessa vez: é a ${q.certa}.`}</b> {q.porque}</p>
            <button type="button" className="link" onClick={() => setMarcada(null)}>Tentar de novo</button>
          </div>
        )}
      </div>
      <p className="nota">
        Contada com as nossas palavras. <a href={prova(q)} target="_blank" rel="noopener">Ver a original na prova do Inep</a> (página {q.pagina} do PDF).
      </p>
    </div>
  );
}

export default function Celula() {
  const [id, setId] = useState(null);
  const [n, setN] = useState(0);
  const [semCena, setSemCena] = useState(false);
  const alvo = useRef(null);
  const rotulo = useRef(null);
  const painel = useRef(null);
  const cena = useRef(null);
  const atual = useRef(null);
  const parte = PARTES.find((p) => p.id === id);

  function escolher(novo) {
    setId(novo);
    setN(0);
    history.replaceState(null, "", `#${novo}`);
  }

  // o endereço com #mitocondria já abre a parte
  useEffect(() => {
    const h = location.hash.slice(1);
    if (PARTES.some((p) => p.id === h)) setId(h);
  }, []);

  useEffect(() => {
    let saiu = false;
    import("./cena.js")
      .then(({ criarCena }) => {
        if (saiu) return;
        cena.current = criarCena(alvo.current, { aoEscolher: escolher, rotulo: rotulo.current });
        cena.current.escolher(atual.current);
      })
      .catch(() => setSemCena(true));
    return () => {
      saiu = true;
      cena.current?.destruir();
      cena.current = null;
    };
  }, []);

  useEffect(() => {
    atual.current = id;
    cena.current?.escolher(id);
    if (!id || matchMedia("(min-width: 900px)").matches) return;
    // no celular, sobe o bastante para o começo da explicação aparecer
    const falta = painel.current.getBoundingClientRect().top - innerHeight * 0.62;
    if (falta > 0) scrollBy({ top: falta, behavior: "smooth" });
  }, [id]);

  const q = parte?.questoes[n];

  return (
    <div className="celula">
      <header>
        <h1>A célula por dentro</h1>
        <p>Toque numa parte, veja o que ela faz e resolva <b>o que o ENEM já perguntou.</b> De graça, sem cadastro.</p>
      </header>

      <div className="corpo">
      <div className="palco">
        <div className="tela">
          <div ref={alvo} className="desenho" role="img" aria-label="Célula animal em três dimensões. Os botões abaixo escolhem as mesmas partes." />
          <span ref={rotulo} className="rotulo" hidden={!parte || semCena}>{parte?.nome}</span>
          {semCena && <p className="sem">O desenho em 3D não abriu neste aparelho. Os botões abaixo funcionam do mesmo jeito.</p>}
          <p className="dica">Arraste para girar · toque para escolher</p>
        </div>
        <nav aria-label="Partes da célula">
          {PARTES.map((p) => (
            <button key={p.id} type="button" aria-pressed={p.id === id} onClick={() => escolher(p.id)}>
              <i style={{ background: p.cor }} />{p.nome.replace("Retículo endoplasmático rugoso", "Retículo rugoso")}
            </button>
          ))}
        </nav>
      </div>

      <main ref={painel} className="painel" aria-live="polite">
        {!parte && <p className="vazio">Escolha uma parte da célula para começar.</p>}
        {parte && (
          <article key={parte.id}>
            <h2><i style={{ background: parte.cor }} />{parte.nome}</h2>
            <p>{parte.oque}</p>
            {parte.semQuestao && (
              <div className="questao">
                <p>{parte.semQuestao.texto}</p>
                <button type="button" className="outra" onClick={() => escolher(parte.semQuestao.ir)}>Ver a questão do retículo</button>
              </div>
            )}
            {q && <Questao key={`${q.ano}-${q.numero}`} q={q} />}
            {parte.questoes.length > 1 && (
              <button type="button" className="outra" onClick={() => setN((n + 1) % parte.questoes.length)}>
                Outra questão ({n + 1} de {parte.questoes.length})
              </button>
            )}
          </article>
        )}
      </main>
      </div>

      <footer>
        <p>Desenho esquemático de uma célula animal: fora de escala, com cores inventadas e só as partes principais. Gabaritos oficiais do Inep, 2º dia, caderno azul.</p>
        <p><a href="/">Pegue também a revista grátis “Parece difícil”</a></p>
        <p className="marca"><span>Canal independente, sem ligação com o Inep ou o MEC.</span><img src="/img/logo.svg" width="1000" height="780" alt="Isso dá questão" /></p>
      </footer>
    </div>
  );
}
