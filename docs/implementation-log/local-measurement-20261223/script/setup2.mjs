import { readFileSync } from "node:fs"; import { db } from "./shim.mjs"; await db.waitReady;
const root = process.argv[2]; const q = async (s) => (await db.query(s)).rows;
console.log("version", (await q("select version() v"))[0].v);
const has = async (f) => (await q(`select to_regprocedure('${f}') r`))[0].r; console.log("takeaway", await has("private.prepare_takeaway_checkout(jsonb)"));
for (const f of ["owner-store-key-rotation","owner-store-key-rotation-otp","owner-store-key-rotation-mail","owner-store-key-forgot","owner-store-key-forgot-receipt","owner-forgot-pin","employee-pin-attempt-limit","employee-pin-lock-holds","store-pairing-code"]) {
  try { await db.exec(readFileSync(`${root}/supabase/candidate/${f}.sql`, "utf8")); console.log("ok", f); } catch (e) { console.log("FAIL", f, e.message.slice(0,200)); try { await db.exec("rollback"); } catch {} } }
if (!(await has("private.prepare_takeaway_checkout(jsonb)"))) { try { await db.exec("begin;" + readFileSync(`${root}/supabase/candidate/permission-takeaway-checkout.sql`,"utf8") + ";commit;"); console.log("ok takeaway"); } catch(e){ console.log("FAIL takeaway", e.message); } }
await db.close();
