import { createClient } from "@libsql/client";

let pronto;

// Sem banco configurado devolve null (no computador, use TURSO_DATABASE_URL=file:local.db).
export function banco() {
  const url = process.env.TURSO_DATABASE_URL;
  if (!url) return null;
  pronto ??= (async () => {
    const db = createClient({ url, authToken: process.env.TURSO_AUTH_TOKEN });
    await db.execute(
      "CREATE TABLE IF NOT EXISTS inscritos (email TEXT PRIMARY KEY, criado_em TEXT NOT NULL DEFAULT (datetime('now')))",
    );
    return db;
  })().catch((erro) => {
    pronto = undefined;
    throw erro;
  });
  return pronto;
}

// só há coleta com banco, um responsável e um contato
export const ligado = () =>
  !!(process.env.TURSO_DATABASE_URL && process.env.RESPONSAVEL && process.env.CONTATO);
