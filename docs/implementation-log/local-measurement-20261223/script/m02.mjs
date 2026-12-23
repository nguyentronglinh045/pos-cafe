import { writeFileSync } from "node:fs"; import { db, q, rng, uuid, rpc, register, execute, getOp, codeOf, run, makeStore, login, makeLines, unit, sum, pl } from "./lib.mjs";
const N = +(process.argv[2] ?? 200), rand = rng(20261223), t0 = Date.now();
const staff = [{ key: "owner", role: "owner" }, { key: "manager", role: "manager" }, { key: "cashier1", role: "cashier" }, { key: "cashier2", role: "cashier" }];
const cases = {}; const fails = []; const tick = (g, ok, info) => { (cases[g] ??= { n: 0, ok: 0 }).n++; if (ok) cases[g].ok++; else if (fails.length < 40) fails.push([g, info]); };
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b); const ledgers = [];
for (const name of ["Quán A", "Quán B"]) {
  const s = await makeStore(name, staff); const c1 = (await login(s, "cashier1")).ctx, c2 = (await login(s, "cashier2")).ctx, mg = (await login(s, "manager")).ctx, ow = (await login(s, "owner")).ctx;
  const L = { s, mg, orders: new Map(), pays: new Map() }; ledgers.push(L); let faultNo = 0, applied = 0;
  // send one operation through a chosen fault, return the applied result
  async function send(ctx, payload, label) {
    const key = uuid(), mode = ["normal", "resend", "lostResult", "lostRegister", "lostBeforeExecute", "tamper", "otherDevice"][faultNo++ % 7]; let r;
    await register(ctx, key, payload);
    if (mode === "lostRegister") { const again = await register(ctx, key, payload); tick("Gửi lại lệnh đăng ký", again?.operation?.status === "pending", again); }
    if (mode === "lostBeforeExecute") { const g = await getOp(ctx, key); tick("Mất kết nối trước khi thực hiện, tra lại thấy lệnh đang chờ", g?.operation?.status === "pending", g); }
    r = await execute(ctx, key, payload); applied += r?.operation?.status === "applied" ? 1 : 0;
    if (r?.operation?.status !== "applied") { tick("Lệnh hợp lệ được ghi", false, [label, r]); return null; }
    tick("Lệnh hợp lệ được ghi", true); const res = r.operation.result;
    if (mode === "resend") for (let i = 0; i < 3; i++) { const x = await execute(ctx, key, payload); tick("Gửi lại lệnh đã ghi", x?.operation?.status === "applied" && same(x.operation.result, res), x); }
    if (mode === "lostResult") { const g = await getOp(ctx, key); tick("Mất phản hồi, tra lại đúng kết quả đã ghi", g?.operation?.status === "applied" && same(g.operation.result, res), g); const x = await execute(ctx, key, payload); tick("Gửi lại lệnh đã ghi", same(x?.operation?.result, res), x); }
    if (mode === "tamper") { const p2 = payload.receivedAmount != null ? { ...payload, receivedAmount: payload.receivedAmount + 1000 } : { ...payload, orderId: uuid() }; const x = await execute(ctx, key, p2); tick("Dùng lại khóa với nội dung khác bị từ chối", codeOf(x) === "IDEMPOTENCY_KEY_REUSED", x); }
    if (mode === "otherDevice") { const g = await getOp(ctx === mg ? ow : ctx === c1 ? c2 : c1, key); tick("Máy khác cùng quán tra lại đúng kết quả", same(g?.operation?.result, res), g); }
    return res;
  }
  const cash = (a) => Math.ceil(a / 50000) * 50000; const setPaid = (id, total, pid) => { L.orders.set(id, { status: "paid", total }); L.pays.set(pid, { order: id, amount: total }); };
  for (let i = 0; i < N; i++) {
    const ctx = i % 2 ? c1 : c2, other = i % 2 ? c2 : c1, id = uuid(), kind = i % 5; let lines = makeLines(s, rand), v;
    if (kind === 0) { const p = pl.takeaway(id, cash(sum(lines)), lines); const r = await send(ctx, p, "takeaway"); if (!r) continue; setPaid(id, sum(lines), p.paymentId); v = r.order?.lockVersion ?? r.paidOrder?.lockVersion;
      tick("Tiền thu, tiền thối đúng", r.payment.amount === sum(lines) && r.payment.changeAmount === cash(sum(lines)) - sum(lines), r.payment); }
    else {
      let r = await send(ctx, pl.create(id, s.tables[i % s.tables.length], lines), "create"); if (!r) continue; v = r.order.lockVersion; L.orders.set(id, { status: "open", total: sum(lines) });
      if (rand() < .5) { const add = makeLines(s, rand, 1); r = await send(ctx, pl.update(id, v, lines.map((l) => ({ sourceItemId: l.id, quantity: l.quantity })), add), "update"); if (!r) continue; lines = [...lines, ...add]; v = r.order.lockVersion; L.orders.get(id).total = sum(lines); }
      if (kind === 1) { r = await send(ctx, pl.voidOpen(id, v), "voidOpen"); if (r) L.orders.set(id, { status: "void", total: 0, open: true }); continue; }
      if (kind === 2) { // several customers pay their own items
        while (lines.length > 1 || lines[0].quantity > 1) { const l = lines[0], qty = l.quantity > 1 ? 1 : l.quantity; const part = unit(l) * qty; const p = pl.split(id, v, cash(part), [{ orderItemId: l.id, quantity: qty, splitItemId: uuid() }]); r = await send(ctx, p, "split"); if (!r) break;
          setPaid(p.newOrderId, part, p.paymentId); l.quantity -= qty; if (!l.quantity) lines = lines.slice(1); L.orders.set(id, { status: "open", total: sum(lines) }); v = r.sourceOrder.lockVersion;
          tick("Tách đơn: phần thu cộng phần còn lại bằng tổng cũ", r.payment.amount === part && r.sourceOrder.total === sum(lines), [r.payment.amount, part, r.sourceOrder.total, sum(lines)]); if (rand() < .4) break; } }
      if (kind === 3) { // two devices read the same version, both try to pay
        const a = pl.pay(id, v, cash(sum(lines))), b = pl.pay(id, v, cash(sum(lines))), ka = uuid(), kb = uuid(); await register(ctx, ka, a); await register(other, kb, b); const ra = await execute(ctx, ka, a), rb = await execute(other, kb, b);
        const okA = ra?.operation?.status === "applied", okB = rb?.operation?.status === "applied"; tick("Hai máy thu cùng một đơn, chỉ một lần được ghi", okA !== okB, [ra, rb]); if (okA) setPaid(id, sum(lines), a.paymentId); if (okB) setPaid(id, sum(lines), b.paymentId); v = (okA ? ra : rb).operation.result.order.lockVersion; }
      else { const low = await run(ctx, pl.pay(id, v, sum(lines) - 1000)); tick("Thu thiếu tiền bị từ chối", codeOf(low) === "PAYMENT_AMOUNT_TOO_LOW", low); const p = pl.pay(id, v, cash(sum(lines))); r = await send(ctx, p, "pay"); if (!r) continue; setPaid(id, sum(lines), p.paymentId); v = r.order.lockVersion; }
    }
    if (rand() < .15) { const r = await send(mg, pl.voidPaid(id, v), "voidPaid"); if (r) L.orders.get(id).status = "void"; }
  }
}
// reconcile against tables and the sales report
const recon = [];
for (const { s, mg, orders, pays } of ledgers) {
  const o = await q("select id,status,total,business_date::text d from public.orders where store_id=$1", [s.store]), p = await q("select id,order_id,amount,received_amount,change_amount from public.payments where store_id=$1", [s.store]);
  const badO = [...orders].filter(([id, e]) => { const x = o.find((y) => y.id === id); return !x || x.status !== e.status || x.total !== e.total; }); const badP = [...pays].filter(([id, e]) => { const x = p.find((y) => y.id === id); return !x || x.order_id !== e.order || x.amount !== e.amount; });
  const exp = [...orders.values()], rev = exp.filter((x) => x.status === "paid").reduce((t, x) => t + x.total, 0), vd = exp.filter((x) => x.status === "void" && !x.open); const days = [...new Set(o.map((x) => x.d))]; const rep = { revenue: 0, paidOrders: 0, voidCount: 0, voidAmount: 0 };
  for (const d of days) { const r = await rpc(mg, "permission_get_sales_report", [{ businessDate: d }], ["jsonb"]); for (const k of Object.keys(rep)) rep[k] += Number(r.data[k]); }
  const dup = (await q("select count(*)::int n from (select payment_id from public.order_events where store_id=$1 and payment_id is not null and action<>'void_order' group by 1 having count(*)>1) x", [s.store]))[0].n; const dupPay = (await q("select count(*)::int n from (select order_id from public.payments where store_id=$1 group by 1 having count(*)>1) x", [s.store]))[0].n;
  recon.push({ quan: s.name, donDuKien: orders.size, donThucTe: o.length, donSai: badO.length, khoanThuDuKien: pays.size, khoanThuThucTe: p.length, khoanThuSai: badP.length, tongThuDuKien: [...pays.values()].reduce((t, x) => t + x.amount, 0), tongThuThucTe: p.reduce((t, x) => t + x.amount, 0), doanhThuDuKien: rev, doanhThuBaoCao: rep.revenue, donDaTraDuKien: exp.filter((x) => x.status === "paid").length, donDaTraBaoCao: rep.paidOrders, donHuyDuKien: vd.length, donHuyBaoCao: rep.voidCount, tienHuyDuKien: vd.reduce((t, x) => t + x.total, 0), tienHuyBaoCao: rep.voidAmount, donThuHaiLan: dupPay, suKienThuTrung: dup, tienKhachDuaTruTienThoi: p.reduce((t, x) => t + x.received_amount - x.change_amount, 0) });
}
const ops = await q("select kind||coalesce('/'||action,'') k,status::text s,count(*)::int n,sum(replay_count)::int r from public.write_operations group by 1,2 order by 1,2");
const out = { at: new Date().toISOString(), engine: (await q("select version() v"))[0].v, seconds: (Date.now() - t0) / 1000, cases, recon, ops, fails }; writeFileSync("m02.json", JSON.stringify(out, null, 1)); console.log(JSON.stringify({ ...out, fails: fails.slice(0, 6) }, null, 1).slice(0, 9000)); await db.close();
