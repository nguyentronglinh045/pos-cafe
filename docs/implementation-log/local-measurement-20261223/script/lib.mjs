import { db } from "./shim.mjs"; import { randomUUID, randomBytes, createHash } from "node:crypto";
export { db }; export const uuid = randomUUID; await db.waitReady;
export const q = async (s, a) => (await db.query(s, a)).rows;
export const rng = (seed) => () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
export async function as(ctx, sql, args = [], role = "authenticated") {
  return db.transaction(async (tx) => {
    await tx.query("select set_config('request.jwt.claims',$1,true), set_config('request.headers',$2,true)",
      [JSON.stringify({ sub: ctx.store, role, session_id: uuid() }), JSON.stringify(ctx.token ? { "x-pos-employee-token": ctx.token } : {})]);
    await tx.query(`set local role ${role}`);
    return (await tx.query(sql, args)).rows;
  });
}
const PH = { uuid: "uuid", text: "text", jsonb: "jsonb", boolean: "boolean", bigint: "bigint" };
export async function rpc(ctx, name, args = [], types = []) {
  const ph = args.map((_, i) => `$${i + 1}${types[i] ? "::" + PH[types[i]] : ""}`).join(",");
  const vals = args.map((a, i) => types[i] === "jsonb" ? JSON.stringify(a) : a);
  try { return (await as(ctx, `select public.${name}(${ph}) as v`, vals))[0].v; } catch (e) { return { ok: false, error: { code: "SQL_" + (e.code ?? "ERR"), message: e.message } }; }
}
export const register = (c, k, p) => rpc(c, "register_write_operation", [k, p], ["uuid", "jsonb"]);
export const execute = (c, k, p) => rpc(c, "execute_write_operation", [k, p], ["uuid", "jsonb"]);
export const getOp = (c, k) => rpc(c, "get_write_operation", [k], ["uuid"]);
export const codeOf = (r) => r?.error?.code ?? r?.operation?.error?.code ?? null;
export async function run(ctx, payload, key = uuid()) { const a = await register(ctx, key, payload); if (!a?.ok) return a; return execute(ctx, key, payload); }

export async function makeStore(name, staff, { items = 50, tables = 20 } = {}) {
  const store = uuid(), owner = uuid(), s = { store, name, emp: {}, pin: {}, items: [], tables: [] };
  await db.transaction(async (t) => {
    await t.query("insert into auth.users(id) values($1)", [store]);
    await t.query("insert into private.owner_accounts(id,canonical_email) values($1,$2)", [owner, `${owner}@invalid.test`]);
    await t.query(`insert into public.stores(id,store_no,name,owner_account_id,key_secret_encrypted,key_encryption_version) values($1,nextval('public.store_no_seq'),$3,$2,'\\x01',1)`, [store, owner, name]);
    await t.query(`insert into private.initial_seed_workflows(workflow_id,store_id,requested,template_version,status,created_at,updated_at) values(gen_random_uuid(),$1,false,1,'skipped',now(),now())`, [store]);
    await t.query("insert into public.store_settings(store_id,timezone) values($1,'Asia/Ho_Chi_Minh')", [store]);
    let n = 0;
    for (const e of staff) { const id = uuid(); const pin = String(300000 + Math.floor(Math.random() * 600000)); s.emp[e.key] = id; s.pin[e.key] = pin;
      await t.query(`insert into public.employees(id,store_id,name,role,passcode_hash,pin_change_required,permission_overrides) values($1,$2,$3,$4,extensions.crypt($5,extensions.gen_salt('bf',4)),$6,$7)`,
        [id, store, `${name} ${e.key} ${++n}`, e.role, pin, e.must ?? false, e.overrides ? JSON.stringify(e.overrides) : null]); }
    const area = s.area = uuid(); await t.query("insert into public.floor_areas(id,store_id,name) values($1,$2,'Tầng trệt')", [area, store]);
    for (let i = 0; i < tables; i++) { const id = uuid(); s.tables.push(id); await t.query("insert into public.tables(id,store_id,area_id,name,pos_x,pos_y,width,height,shape) values($1,$2,$3,$4,$5,0,80,80,'square')", [id, store, area, `B${String(i + 1).padStart(2, "0")}`, i * 90]); }
    const cat = s.cat = uuid(); await t.query("insert into public.categories(id,store_id,name) values($1,$2,'Đồ uống')", [cat, store]);
    const g = uuid(); await t.query("insert into public.option_groups(id,store_id,name,select_type,is_required) values($1,$2,'Topping','multi',false)", [g, store]);
    s.opts = []; for (const [nm, d] of [["Trân châu", 5000], ["Thạch", 7000], ["Kem", 9000]]) { const id = uuid(); s.opts.push({ id, delta: d }); await t.query("insert into public.option_values(id,store_id,option_group_id,name,price_delta) values($1,$2,$3,$4,$5)", [id, store, g, nm, d]); }
    for (let i = 0; i < items; i++) { const id = uuid(), price = 15000 + i * 1000; s.items.push({ id, price }); await t.query("insert into public.menu_items(id,store_id,category_id,name,price) values($1,$2,$3,$4,$5)", [id, store, cat, `Món ${i + 1}`, price]);
      await t.query("insert into public.menu_item_option_groups(id,store_id,menu_item_id,option_group_id) values(gen_random_uuid(),$1,$2,$3)", [store, id, g]); }
  });
  return s;
}
export async function login(s, key) { const r = await rpc({ store: s.store }, "permission_start_session", [s.emp[key], s.pin[key]], ["uuid", "text"]); return { r, ctx: { store: s.store, token: r?.token, emp: s.emp[key], key } }; }
export function makeLines(s, rand, n = 1 + Math.floor(rand() * 4)) {
  return Array.from({ length: n }, () => { const it = s.items[Math.floor(rand() * s.items.length)], quantity = 1 + Math.floor(rand() * 3), k = Math.floor(rand() * 3);
    const options = s.opts.slice(0, k).map((o) => ({ id: uuid(), optionValueId: o.id, quantity: 1 + Math.floor(rand() * 2), quotedPriceDelta: o.delta }));
    return { id: uuid(), menuItemId: it.id, quantity, quotedBasePrice: it.price, options }; });
}
export const unit = (l) => l.quotedBasePrice + l.options.reduce((t, o) => t + o.quantity * o.quotedPriceDelta, 0);
export const sum = (ls) => ls.reduce((t, l) => t + unit(l) * l.quantity, 0);
export const pl = {
  create: (id, table, newLines) => ({ schemaVersion: 1, kind: "submit_order_changes", action: "create", orderId: id, orderType: table ? "dine_in" : "takeaway", tableId: table ?? null, expectedVersion: null, newLines }),
  update: (id, v, retained, newLines) => ({ schemaVersion: 1, kind: "submit_order_changes", action: "update", orderId: id, expectedVersion: v, retainedLines: retained, newLines }),
  voidOpen: (id, v) => ({ schemaVersion: 1, kind: "submit_order_changes", action: "void_open", orderId: id, expectedVersion: v }),
  pay: (id, v, amt) => ({ schemaVersion: 1, kind: "pay_order", orderId: id, paymentId: uuid(), expectedVersion: v, method: "cash", receivedAmount: amt }),
  split: (id, v, amt, lines) => ({ schemaVersion: 1, kind: "pay_order_items", orderId: id, paymentId: uuid(), expectedVersion: v, newOrderId: uuid(), method: "cash", receivedAmount: amt, lines }),
  takeaway: (id, amt, newLines) => ({ schemaVersion: 1, kind: "checkout_takeaway", orderId: id, paymentId: uuid(), method: "cash", receivedAmount: amt, newLines }),
  voidPaid: (id, v) => ({ schemaVersion: 1, kind: "void_order", orderId: id, expectedVersion: v, reason: "customer_request" }),
};
