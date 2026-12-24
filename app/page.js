import Pegar from "./pegar.js";

export default function Pagina() {
  const { RESPONSAVEL, CONTATO } = process.env;
  const ligado = !!(process.env.TURSO_DATABASE_URL && RESPONSAVEL && CONTATO);

  return (
    <div className="col" id="inicio">
      <h1 style={{ fontSize: 0, lineHeight: 0 }}>Parece difícil, a revista do Isso dá questão</h1>
      <img className="capa" src="/img/capa.webp" width="1080" height="1352" fetchPriority="high" alt="Capa: o título Parece difícil sobre um monstro laranja. Dentro da boca dele, um patinho lê em paz." />
      <main className="chao">
        <p className="linha">6 questões do ENEM 2025 que a maioria errou, <b>abertas ao meio.</b></p>
        <a className="fatia ler" href="#pegar"><span>Pegar a revista</span></a>
        <p className="mini">Grátis, em PDF. Só pede o e-mail.</p>

        <Pegar ligado={ligado} />

        <details id="privacidade">
          <summary>O que fazemos com o seu e-mail</summary>
          <p><b>O que pedimos:</b> só o e-mail. Ele é a condição para baixar a revista por aqui.</p>
          <p><b>Para quê:</b> liberar o PDF e avisar quando sair a próxima revista do Isso dá questão. Mais nada: não vendemos, não emprestamos e não usamos para anúncio.</p>
          {ligado && <p><b>Onde fica:</b> num banco de dados da Turso, usado por este site na Vercel. Os dados podem ficar fora do Brasil.</p>}
          <p><b>Até quando:</b> até você pedir para sair ou apagar. A revista continua sua.</p>
          {ligado && <p><b>Quem cuida:</b> {RESPONSAVEL}. Fale com a gente em {CONTATO}.</p>}
          <p><b>Seus direitos:</b> você pode pedir para ver, corrigir ou apagar o seu e-mail quando quiser, de graça.</p>
          <p><b>Menos de 12 anos:</b> a lei pede a autorização de um responsável. Por isso o e-mail tem de ser dele.</p>
        </details>

        <footer><span>Canal independente, sem ligação com o Inep ou o MEC.</span><img src="/img/logo.svg" width="1000" height="780" alt="Isso dá questão" /></footer>
      </main>
    </div>
  );
}
