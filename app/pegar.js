"use client";

import { useEffect, useRef, useState } from "react";

export default function Pegar({ ligado }) {
  const [recado, setRecado] = useState(null);
  const [erro, setErro] = useState("");
  const [enviando, setEnviando] = useState(false);
  const titulo = useRef(null);

  // com #baixar no endereço, quem reabre em outro navegador não preenche de novo
  useEffect(() => {
    if (location.hash === "#baixar") setRecado("Boa leitura!");
  }, []);

  useEffect(() => {
    if (recado === null) return;
    history.replaceState(null, "", "#baixar");
    titulo.current?.scrollIntoView({ block: "center" });
    titulo.current?.focus({ preventScroll: true });
  }, [recado]);

  async function enviar(ev) {
    ev.preventDefault();
    const { email, site } = ev.currentTarget.elements;
    const valor = email.value.trim();
    if (!/^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i.test(valor)) {
      setErro("Confira o e-mail: falta alguma coisa nele.");
      email.focus();
      return;
    }
    if (!ligado) return setRecado("Aqui a pessoa baixa a revista. Nesta prévia, o e-mail não foi guardado.");

    setEnviando(true);
    let status = 0;
    try {
      const r = await fetch("/api/inscrever", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: valor, site: site.value }),
        signal: AbortSignal.timeout(8000),
      });
      status = r.status;
    } catch {}
    setEnviando(false);
    if (status === 400) return setErro("Confira o e-mail: falta alguma coisa nele.");
    // se o cadastro falhar, a pessoa não fica sem a revista
    setRecado(status === 200
      ? "Boa leitura! Quando sair a próxima, a gente avisa."
      : "Boa leitura! Não conseguimos guardar o seu e-mail agora, então o aviso da próxima pode não chegar.");
  }

  return (
    <section className="fatia bloco" id="pegar">
      <div className="dentro">
        {!ligado && <p className="previa">Prévia: nenhum e-mail é guardado.</p>}
        {recado === null ? (
          <div>
            <h2>Falta só o e-mail</h2>
            <p>Ele <b>libera o PDF</b> aqui na hora. E a gente usa para <b>avisar da próxima</b> revista.</p>
            <form method="post" noValidate onSubmit={enviar}>
              <label htmlFor="campo-email">Seu e-mail</label>
              <input id="campo-email" name="email" type="email" inputMode="email" autoComplete="email" autoCapitalize="off" placeholder="voce@exemplo.com" required aria-invalid={!!erro} onChange={() => setErro("")} />
              <input className="isca" name="site" tabIndex={-1} autoComplete="off" aria-hidden="true" />
              {erro && <p className="estado" role="alert">{erro}</p>}
              <button type="submit" disabled={enviando}>{enviando ? "Um instante..." : "Liberar a revista"}</button>
            </form>
            <p className="aviso">Dá para sair da lista quando quiser, é só pedir. Tem menos de 12 anos? Quem preenche é seu pai, sua mãe ou responsável, com o e-mail deles.</p>
          </div>
        ) : (
          <div>
            <h2 ref={titulo} tabIndex={-1}>A revista é sua!</h2>
            <p role="status">{recado}</p>
            <a className="fatia baixar" href="/parece-dificil.pdf" download="Parece difícil - Isso dá questão.pdf"><span>Baixar o PDF</span></a>
            <p className="aviso">São 4 MB. Não baixou? Abra esta página no navegador do celular, pelo menu do aplicativo, e toque de novo.</p>
          </div>
        )}
        <noscript><p className="aviso"><a href="/parece-dificil.pdf">Baixar a revista em PDF</a></p></noscript>
      </div>
    </section>
  );
}
