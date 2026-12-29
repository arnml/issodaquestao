import Jogo from "./jogo.js";
import "./game.css";

const title = "Quem pintou o fogo? O jogo";
const description = "Entre num átomo, pule como um elétron e responda uma questão do ENEM. Do Isso dá questão.";

export const metadata = {
  title,
  description,
  openGraph: { title, description, locale: "pt_BR", type: "website" },
};

export default function Pagina() {
  return <Jogo />;
}
