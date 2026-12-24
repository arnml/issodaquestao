// npm run emails                      -> salva emails.csv (fora do git)
// npm run emails -- apagar a@b.com    -> apaga quem pediu para sair
import { writeFileSync } from "node:fs";
import { banco } from "../lib/db.js";

const db = await banco();
if (!db) throw new Error("Falta TURSO_DATABASE_URL em .env.local");

const [acao, email] = process.argv.slice(2);
if (acao === "apagar" && email) {
  const r = await db.execute({ sql: "DELETE FROM inscritos WHERE email = ?", args: [email.trim().toLowerCase()] });
  console.log(r.rowsAffected ? "Apagado." : "Não estava na lista.");
} else {
  const { rows } = await db.execute("SELECT email, criado_em FROM inscritos ORDER BY criado_em");
  // o apóstrofo impede a planilha de tratar o texto como fórmula
  const celula = (v) => `"${String(v).replace(/^[=+\-@]/, "'$&").replaceAll('"', '""')}"`;
  writeFileSync("emails.csv", ["email,criado_em", ...rows.map((r) => `${celula(r.email)},${celula(r.criado_em)}`)].join("\n") + "\n");
  console.log(`${rows.length} e-mails em emails.csv`);
}
