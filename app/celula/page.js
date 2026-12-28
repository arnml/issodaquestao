import Celula from "./celula.js";
import "./celula.css";

const title = "A célula em 3D, com questões do ENEM";
const description = "Toque numa parte da célula, veja o que ela faz e resolva o que o ENEM já perguntou. Grátis, do Isso dá questão.";

export const metadata = {
  title,
  description,
  openGraph: { title, description, images: ["/img/celula.jpg"], locale: "pt_BR", type: "website" },
};

export default function Pagina() {
  return <Celula />;
}
