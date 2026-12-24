import "./globals.css";

export const metadata = {
  metadataBase: new URL("https://issodaquestao.arnoldmoya.com"),
  title: "Parece difícil",
  description: "6 questões do ENEM 2025 que a maioria errou, abertas ao meio. Revista grátis do Isso dá questão.",
  icons: { icon: "/img/icone.png" },
  openGraph: { images: ["/img/capa.webp"], locale: "pt_BR", type: "website" },
};
export const viewport = { themeColor: "#2B1E6B" };

export default function Layout({ children }) {
  return (
    <html lang="pt-BR">
      <body>{children}</body>
    </html>
  );
}
