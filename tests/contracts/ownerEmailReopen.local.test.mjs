import assert from "node:assert/strict";
import { mkdtemp } from "node:fs/promises";
import { join } from "node:path";
import { test } from "node:test";
import { chromium, expect } from "@playwright/test";
import { createServer } from "vite";
import { loginAsAdmin } from "../smoke/helpers.ts";
import { createFixture, edgeFixture, one, openFixture, otp, pinA, start, uuid7, waitForVerificationLock } from "./ownerActionFixture.local.mjs";

// Keep the POS shell local. Exercise the production email adapter with a synthetic paired
// credential. The test routes its two endpoints to the real Edge handler and loopback SQL.
const browserPort = `
  import { createEmailChangePort } from "/src/adapters/supabase/ownershipTransferPort.ts";
  import { employeeCredential } from "/src/adapters/supabase/employeeCredential.ts";
  const client = { auth: { getSession: async () => ({ data: { session: { access_token: "fixture" } } }) } };
  employeeCredential(client).token = "fixture";
  export const ownerEmailChangeFixture = createEmailChangePort({ client, url: location.origin, publicKey: "fixture" });
`;

async function openForm(page, url) {
  await page.goto(url);
  await page.getByTestId("landing-screen").or(page.getByTestId("passcode-screen")).or(page.getByTestId("floor-view")).first().waitFor();
  if (!await page.getByTestId("floor-view").isVisible()) await loginAsAdmin(page);
  await page.getByTestId("nav-settings").click();
  await page.getByTestId("settings-section-email").click();
  return page.getByTestId("owner-email-change-panel");
}

test("interrupted owner email confirmation after offline reload or full browser restart", async t => {
  const profileRoot = process.env.POS_CAFE_REOPEN_PROFILE_DIR;
  assert.ok(profileRoot, "Set POS_CAFE_REOPEN_PROFILE_DIR to a dedicated local fixture directory");
  const connect = () => openFixture(process.env.POS_CAFE_EMAIL_TEST_DSN, /^\/pos_cafe_t06_contract_t09emailreopen[a-z0-9]*$/);
  const db = await connect();
  t.after(() => db.end());
  const service = await connect();
  t.after(() => service.end());
  await service.query("set role service_role");
  process.env.VITE_DATA_MODE = "mock";
  process.env.VITE_SUPABASE_URL = "";
  process.env.VITE_SUPABASE_ANON_KEY = "";
  const vite = await createServer({ logLevel: "error", server: { host: "127.0.0.1", port: 0, strictPort: true } });
  t.after(() => vite.close());
  await vite.listen();
  const origin = "http://127.0.0.1:" + vite.httpServer.address().port;
  const url = origin + "/?owner-email-change-mock=1";

  for (const navigation of ["reload", "close"]) for (const boundary of ["before delivery", "in flight", "after commit"]) {
    await t.test(navigation + " " + boundary, async t => {
      const edge = await edgeFixture(service);
      const a = await createFixture(db);
      const b = await createFixture(db);
      await db.query("update public.stores set owner_account_id=$1 where id=$2", [a.oldAccount,b.store]);
      let token = (await start(db,a.store,a.owner,pinA)).token;
      const profile = await mkdtemp(join(profileRoot,"chromium-"));
      const calls = [];
      const reads = [];
      let receiptRef;
      let interruptLookup = false;
      let lookupLost = false;
      const interrupted = Promise.withResolvers();
      let context;
      let pending;
      let locked = false;
      t.after(async () => {
        if (locked) await db.query("rollback");
        if (pending) await pending;
      });
      async function launch() {
        context = await chromium.launchPersistentContext(profile, { headless: true, viewport: { width: 1366, height: 768 } });
        await context.route(origin + "/src/adapters/mock/ownerEmailChangeFixture.ts*", route =>
          route.fulfill({ contentType: "application/javascript", body: browserPort }));
        async function transport(route) {
          try {
            const { action, ...fields } = route.request().postDataJSON();
            calls.push(action);
            if (action === "readOwnerEmailReceipt") {
              assert.deepEqual(fields, { receiptRef });
              if (interruptLookup) {
                await route.abort("internetdisconnected");
                lookupLost = true;
                return;
              }
              const reader = await connect();
              try {
                await reader.query("set role service_role");
                const lookup = await edgeFixture(reader);
                const reply = await lookup.post(a,token,action,fields);
                assert.equal(lookup.mail.length,0);
                reads.push(reply.body);
                await route.fulfill({ status:reply.status, json:reply.body });
              } finally { await reader.end(); }
              return;
            }
            if (action === "changeOwnerEmail") {
              receiptRef = fields.challengeRef;
              if (boundary === "in flight") {
                await db.query("begin");
                locked = true;
                await db.query("select private.owner_rotation_lock_store($1)", [a.store]);
                pending = edge.post(a,token,action,fields);
                await waitForVerificationLock(db,service);
              }
              if (boundary === "after commit") assert.deepEqual(await edge.post(a,token,action,fields), { status:200,body:{changed:true} });
              await context.setOffline(true);
              await route.abort("internetdisconnected");
              interrupted.resolve();
              return;
            }
            const reply = await edge.post(a,token,action,fields);
            await edge.flush();
            await route.fulfill({ status:reply.status, json:reply.body });
          } catch (error) { interrupted.reject(error); throw error; }
        }
        await context.route(origin + "/api/owner-otp", transport);
        await context.route(origin + "/functions/v1/owner-provisioning", transport);
        return context.pages()[0] ?? await context.newPage();
      }
      t.after(async () => { if (context) await context.close(); });
      let page = await launch();
      const panel = await openForm(page,url);
      const submit = panel.getByTestId("email-change-submit");
      await panel.getByLabel("Email hiện tại").fill(a.email);
      await submit.click();
      await panel.getByLabel("Mã ở email hiện tại").waitFor();
      await panel.getByLabel("Mã ở email hiện tại").fill(otp(edge.mail,a.email));
      await submit.click();
      await panel.getByLabel("Email mới",{exact:true}).fill(a.emailB);
      await submit.click();
      await panel.getByLabel("Mã ở email mới").waitFor();
      const flowLabel = await panel.getByText(/^Lượt [A-F0-9]{8}$/).innerText();
      await panel.getByLabel("Mã ở email mới").fill(otp(edge.mail,a.emailB));
      await submit.click();
      await Promise.race([interrupted.promise, new Promise((_,reject) => {
        const timer = setTimeout(() => reject(new Error("Confirmation did not reach the loss boundary")), 10_000);
        timer.unref();
      })]);
      if (navigation === "reload") {
        // An uncached local shell may fail to load until the network comes back.
        try { await page.reload({ waitUntil:"commit" }); }
        catch (error) { assert.match(String(error), /ERR_INTERNET_DISCONNECTED|ERR_NETWORK_CHANGED/); }
      } else {
        await context.close();
      }
      if (locked) {
        await db.query("commit");
        locked = false;
        assert.deepEqual(await pending, { status:200,body:{changed:true} });
      }
      if (navigation === "reload") await context.setOffline(false);
      else page = await launch(); // Same disk profile and origin, fresh browser process.

      // The read projection is available under a fresh normal employee session.
      token = (await start(db,a.store,a.owner,pinA)).token;
      interruptLookup = true;
      const reopened = await openForm(page,url);
      await expect.poll(() => lookupLost).toBe(true);
      await expect(reopened.getByRole("button",{name:"Kiểm tra lại"})).toBeEnabled();
      await expect(reopened.getByLabel("Email hiện tại")).toBeEnabled();
      interruptLookup = false;
      await page.evaluate(() => window.dispatchEvent(new Event("online")));
      const commit = boundary !== "before delivery";
      if (commit) await expect(reopened.getByText(/Đã đổi email thành công cho 2 quán/)).toBeVisible();
      else {
        await expect.poll(() => reads.at(-1)?.state).toBe("pending");
        await expect(reopened.getByText("Chưa xác định được kết quả.",{exact:false})).toBeVisible();
        await db.query("update private.owner_email_receipts set issued_at=issued_at-interval '10 minutes' where receipt_ref=$1",[receiptRef]);
        await db.query("update private.otp_challenges set issued_at=issued_at-interval '10 minutes',expires_at=expires_at-interval '10 minutes' where id=$1",[receiptRef]);
        await reopened.getByRole("button",{name:"Kiểm tra lại"}).click();
        await expect(reopened.getByText(/Lần này chưa đổi email cho quán nào/)).toBeVisible();
      }
      await expect(reopened.getByText(flowLabel,{exact:true})).toBeVisible();
      const stored = await page.evaluate(() => Object.entries(localStorage).filter(([k])=>k.startsWith("pos.owner-email-receipt.")));
      assert.equal(stored.length,1);
      assert.match(stored[0][0],/^pos\.owner-email-receipt\.v1:[0-9a-f]{64}:[0-9a-f-]{36}$/);
      assert.ok(stored[0][0].endsWith(":"+receiptRef));
      assert.equal(stored[0][1],"1");
      assert.ok(!JSON.stringify([...stored,...reads]).includes("@"));
      assert.ok(!(await reopened.innerText()).includes("@"));
      assert.deepEqual(Object.keys(reads.at(-1)).sort(),
        (commit ? ["state","shopCount","changedAt","refreshAfterMs"] : ["state","refreshAfterMs"]).sort());
      const field = reopened.getByLabel("Email hiện tại");
      await expect(field).toHaveValue("");
      await expect(field).toBeEnabled();
      await expect(reopened.getByRole("button",{name:"Thử lại cùng yêu cầu"})).toHaveCount(0);
      await field.fill(a.emailB);
      await expect(reopened.getByTestId("email-change-submit")).toBeEnabled();
      await page.evaluate(() => {
        window.dispatchEvent(new Event("online"));
        window.dispatchEvent(new Event("focus"));
      });
      const active = commit ? a.emailB : a.email;
      const bindings = await db.query(`select s.id,o.canonical_email from public.stores s join private.owner_accounts o on o.id=s.owner_account_id
        where s.id=any($1::uuid[]) order by s.id`,[[a.store,b.store]]);
      assert.deepEqual(bindings.rows.map(x=>[x.id,x.canonical_email]),[a.store,b.store].sort().map(id=>[id,active]));
      for (const shop of [a,b]) assert.equal(await one(db,`select count(*)::int as value from private.store_admin_log
        where store_id=$1 and action='owner_email_changed'`,[shop.store]),commit ? 1 : 0);
      await edge.flush();
      assert.deepEqual(edge.mail.filter(m=>m.subject==="POS Cafe - Doi email chu quan").map(m=>m.to), commit ? [a.email] : []);
      assert.ok(reads.length > 0);
      let secondTab;
      if (navigation === "close" && boundary === "after commit") {
        secondTab = await context.newPage();
        const otherPanel = await openForm(secondTab,url);
        await expect(otherPanel.getByText(/Đã đổi email thành công cho 2 quán/)).toBeVisible();
      }
      await reopened.getByRole("button",{name:"Đã xem"}).click();
      if (secondTab) {
        await expect(secondTab.getByText("Chưa có biên nhận trên thiết bị này.")).toBeVisible();
        await secondTab.close();
      }
      await expect(reopened.getByRole("button",{name:"Đã xem"})).toHaveCount(0);
      const reopenedAgain = await openForm(page,url);
      await expect(reopenedAgain.getByText("Chưa có biên nhận trên thiết bị này.")).toBeVisible();
      await expect(field).toBeEnabled();
      await field.fill(a.emailB);
      await expect(reopened.getByTestId("email-change-submit")).toBeEnabled();
      assert.deepEqual(calls.filter(action=>action!=="readOwnerEmailReceipt"),["requestCurrentOwnerEmailOtp","verifyEmailChangeProof","requestNewOwnerEmailOtp","changeOwnerEmail"]);
    });
  }
});
