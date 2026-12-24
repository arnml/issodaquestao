import { banco, ligado } from "../../../lib/db.js";
import { limpar } from "../../../lib/email.js";

export async function POST(request) {
  if (!ligado()) return Response.json({ erro: "desligado" }, { status: 503 });

  const corpo = await request.json().catch(() => null);
  const email = limpar(corpo?.email);
  if (!email) return Response.json({ erro: "email" }, { status: 400 });
  // campo escondido: só robô preenche
  if (corpo.site) return Response.json({ ok: true });

  try {
    const db = await banco();
    await db.execute({ sql: "INSERT OR IGNORE INTO inscritos (email) VALUES (?)", args: [email] });
    return Response.json({ ok: true });
  } catch (erro) {
    console.error("inscrever:", erro.code ?? erro.name);
    return Response.json({ erro: "banco" }, { status: 500 });
  }
}
