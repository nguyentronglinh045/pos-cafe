// pg.Client stand-in backed by one PGlite instance (single session)
import { PGlite } from "@electric-sql/pglite"; import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
const dir = process.env.PGLITE_DIR; globalThis.__pgl ??= new PGlite(dir, { extensions: { pgcrypto } });
export const db = globalThis.__pgl;
export class Client { constructor(){} async connect(){ await db.waitReady; } on(){} async end(){}
  async query(q, args){ if (typeof q === "object") { args = q.values; q = q.text; } q = q.replace("current_database() as db", "'pos_cafe_t06_contract_m02' as db");
    if (args && args.length) { const r = await db.query(q, args); return { rows: r.rows, rowCount: r.affectedRows }; }
    const r = await db.exec(q); const l = r.at(-1) ?? { rows: [] }; return { rows: l.rows, rowCount: l.affectedRows }; } }
export default { Client };
