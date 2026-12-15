import test from "node:test";
import assert from "node:assert/strict";
import { randomBytes, randomUUID } from "node:crypto";
import { charsetOf, checkSql, jwtFacts, readConfig, runSpike, shape } from "./qr-pairing-spike.mjs";

const storeId = randomUUID();
const env = {
  QRP_SPIKE_SUPABASE_URL: "https://abcdefghijklmnopqrst.supabase.co",
  QRP_SPIKE_ANON_KEY: "sb_publishable_synthetic_spike_key",
  QRP_SPIKE_SERVICE_ROLE_KEY: "sb_secret_synthetic_spike_service_key",
  QRP_SPIKE_STORE_NO: "9012",
  QRP_SPIKE_CONFIRM_TEST_STORE: "quan-thu-9012",
};
const b64 = value => Buffer.from(JSON.stringify(value)).toString("base64url");
const jwt = (sessionId, iat = 1_800_000_000) =>
  `${b64({ alg: "HS256" })}.${b64({ sub: storeId, session_id: sessionId, iat, exp: iat + 3600, role: "authenticated", aal: "aal1", amr: [{ method: "otp" }] })}.${randomBytes(16).toString("base64url")}`;

function fakeSupabase() {
  const secrets = new Set([env.QRP_SPIKE_ANON_KEY, env.QRP_SPIKE_SERVICE_ROLE_KEY]);
  const hashes = new Map();
  const live = new Map();
  const calls = { generateLink: 0, verifyOtp: 0, signOut: 0, refresh: 0 };
  const secret = value => { secrets.add(value); return value; };
  const newSession = () => {
    const id = randomUUID();
    const session = { access_token: secret(jwt(id)), refresh_token: secret(randomBytes(9).toString("base64url")), expires_in: 3600 };
    live.set(session.refresh_token, id);
    return session;
  };
  const sessionIdOf = token => JSON.parse(Buffer.from(token.split(".")[1], "base64url")).session_id;
  const auth = {
    admin: {
      async generateLink({ type, email }) {
        calls.generateLink++;
        secret(email);
        const hashed = secret(randomBytes(28).toString("hex"));
        hashes.set(hashed, false);
        return { data: { user: { id: storeId }, properties: { hashed_token: hashed, verification_type: type,
          action_link: secret(`https://example.invalid/verify?token=${hashed}`), email_otp: secret("123456") } }, error: null };
      },
      async signOut(accessToken) {
        calls.signOut++;
        const id = sessionIdOf(accessToken);
        for (const [refresh, owner] of live) if (owner === id) live.delete(refresh);
        return { data: null, error: null };
      },
    },
    async verifyOtp({ token_hash: tokenHash }) {
      calls.verifyOtp++;
      if (hashes.get(tokenHash) !== false) return { data: { user: null, session: null }, error: { name: "AuthApiError", status: 403, code: "otp_expired", message: `bad ${tokenHash}` } };
      hashes.set(tokenHash, true);
      return { data: { user: { id: storeId }, session: newSession() }, error: null };
    },
    current: null,
    async setSession(pair) { this.current = pair; return { data: { user: { id: storeId }, session: pair }, error: null }; },
    async refreshSession(input) {
      calls.refresh++;
      const refresh = input?.refresh_token ?? this.current?.refresh_token;
      const id = live.get(refresh);
      if (!id) return { data: { session: null }, error: { name: "AuthApiError", status: 400, code: "refresh_token_not_found", message: refresh } };
      live.delete(refresh);
      const session = { access_token: secret(jwt(id)), refresh_token: secret(randomBytes(9).toString("base64url")) };
      live.set(session.refresh_token, id);
      return { data: { session }, error: null };
    },
  };
  const query = { select() { return this; }, eq() { return this; }, async maybeSingle() { return { data: { id: storeId, store_no: 9012, status: "active" }, error: null }; } };
  const factory = () => ({ auth: Object.create(auth), from: () => query,
    async rpc() { return { data: { ok: true, data: { storeId, storeNo: 9012, status: "active" } }, error: null }; } });
  factory.secrets = secrets;
  factory.live = live;
  factory.calls = calls;
  return factory;
}

test("QRP-T01 spike refuses to run without explicit test-store confirmation", async () => {
  let created = 0;
  const lines = [];
  const report = await runSpike({ env: { ...env, QRP_SPIKE_CONFIRM_TEST_STORE: "quan-thu-1" }, createClient() { created++; }, write: line => lines.push(line) });
  assert.equal(report.ok, false);
  assert.equal(created, 0);
  assert.match(lines.join("\n"), /QRP_SPIKE_CONFIRM_TEST_STORE=quan-thu-9012/);
  for (const broken of [{ QRP_SPIKE_SUPABASE_URL: "http://localhost:54321" }, { QRP_SPIKE_SERVICE_ROLE_KEY: "" }, { QRP_SPIKE_STORE_NO: "0" }]) {
    assert.ok(readConfig({ ...env, ...broken }).problems.length > 0);
  }
});

test("QRP-T01 spike reports facts, revokes every issued session and never prints a secret", async () => {
  const factory = fakeSupabase();
  const lines = [];
  let pauses = 0;
  const report = await runSpike({ env, createClient: factory, write: line => lines.push(line), delay: async () => {}, pause: async () => { pauses++; } });
  assert.equal(pauses, 1, "the run pauses once, after step (a), for the SQL check");
  const sql = lines.find(line => line.startsWith("SQL CẦN CHẠY"));
  assert.ok(sql, "the run prints one SQL query to paste");
  assert.match(sql, /from auth\.sessions where id = '[0-9a-f-]{36}'::uuid and user_id = '[0-9a-f-]{36}'::uuid/);
  const output = lines.join("\n") + JSON.stringify(report);
  for (const value of factory.secrets) assert.equal(output.includes(value), false, "output leaked a secret value");
  assert.equal(report.acceptedType, "magiclink");
  assert.equal(report.steps["a.generateLink"].verificationType, "magiclink");
  assert.deepEqual(report.steps["a.generateLink"].hashedToken, { length: 56, charset: "hex-lower" });
  assert.equal(report.steps["a.verifyOtp"].accessToken.hasSessionId, true);
  assert.equal(report.steps["a.otherClient"].storeSession.storeNoMatches, true);
  assert.equal(report.steps["a.otherClient"].refreshSession.sameSessionId, true);
  assert.equal(report.steps["d.reuse"].hasSession, false);
  assert.deepEqual(report.steps["d.reuse"].error, { name: "AuthApiError", status: 403, code: "otp_expired" });
  assert.equal(report.steps["f.signOutLocal"].refreshP1.hasSession, false);
  assert.equal(report.steps["f.signOutLocal"].refreshP2.hasSession, true);
  assert.equal(report.steps["c.overlapping"].length, 3);
  assert.equal(factory.live.size, 0, "every issued session is revoked at the end");
  assert.equal(report.steps["e.cleanup"].failed.length, 0);
});

test("QRP-T01 spike helpers describe values by shape only", () => {
  assert.deepEqual(shape("abc_-1"), { length: 6, charset: "base64url" });
  assert.equal(charsetOf("0af9"), "hex-lower");
  assert.deepEqual(shape(null), { type: "null" });
  const facts = jwtFacts(jwt(randomUUID()));
  assert.equal(facts.sessionIdIsUuid, true);
  assert.equal(facts.lifetimeSeconds, 3600);
  assert.equal(JSON.stringify(facts).includes(storeId), false);
});

test("QRP-T01 spike SQL check inlines only UUIDs", () => {
  const sessionId = randomUUID();
  const sql = checkSql(sessionId, storeId);
  assert.ok(sql.includes(`id = '${sessionId}'::uuid and user_id = '${storeId}'::uuid`));
  assert.match(sql, /has_table_privilege\(r\.rolname, 'auth\.sessions', 'select'\) as sessions_select/);
  assert.match(sql, /\x27public\.permission_get_store_session\(\)'::regprocedure;$/);
  const unsafe = checkSql("x'; drop table stores; --", null);
  assert.ok(unsafe.includes("id = null::uuid and user_id = null::uuid"));
  assert.equal(unsafe.includes("drop table"), false);
});
