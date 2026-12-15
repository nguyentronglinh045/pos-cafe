// QRP-T01: magic link spike for QR device pairing (openspec add-qr-device-pairing, TC-QRP-25).
// Linh runs this in her own terminal against the staging test store. Keys come only from
// environment variables. The script never prints keys, tokens, hashed_token, OTP, action_link
// or email; it prints shapes (length, character set), claim facts and error codes.
import { createClient as supabaseCreateClient } from "@supabase/supabase-js";
import { appendFileSync } from "node:fs";
import { createInterface } from "node:readline/promises";
import { pathToFileURL } from "node:url";

const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const projectUrl = /^https:\/\/[a-z0-9]{20}\.supabase\.co$/;

export function charsetOf(value) {
  if (/^[0-9a-f]+$/.test(value)) return "hex-lower";
  if (/^[0-9A-F]+$/.test(value)) return "hex-upper";
  if (/^[A-Za-z0-9_-]+$/.test(value)) return "base64url";
  if (/^[A-Za-z0-9+/]+=*$/.test(value)) return "base64";
  if (/^[\x21-\x7e]+$/.test(value)) return "ascii-printable";
  return "other";
}

/** Length and character set only. Never the value. */
export function shape(value) {
  return typeof value === "string" ? { length: value.length, charset: charsetOf(value) } : { type: value === null ? "null" : typeof value };
}

/** Claim facts of an access token. Never the token or a claim value other than role/aal. */
export function jwtFacts(jwt) {
  if (typeof jwt !== "string") return { present: false };
  const parts = jwt.split(".");
  let payload = null;
  try { payload = JSON.parse(Buffer.from(parts[1] ?? "", "base64url").toString("utf8")); } catch { payload = null; }
  if (!payload || typeof payload !== "object") return { present: true, parts: parts.length, decodable: false };
  return {
    present: true, parts: parts.length, decodable: true,
    partsAreBase64url: parts.length === 3 && parts.every(part => /^[A-Za-z0-9_-]+$/.test(part)),
    length: jwt.length,
    hasSessionId: typeof payload.session_id === "string",
    sessionIdIsUuid: typeof payload.session_id === "string" && uuid.test(payload.session_id),
    hasIat: Number.isInteger(payload.iat),
    lifetimeSeconds: Number.isInteger(payload.exp) && Number.isInteger(payload.iat) ? payload.exp - payload.iat : null,
    role: typeof payload.role === "string" ? payload.role : null,
    aal: typeof payload.aal === "string" ? payload.aal : null,
    amrMethods: Array.isArray(payload.amr) ? payload.amr.map(item => item?.method).filter(item => typeof item === "string") : [],
  };
}

export function sessionIdOf(jwt) {
  try {
    const payload = JSON.parse(Buffer.from(jwt.split(".")[1], "base64url").toString("utf8"));
    return typeof payload.session_id === "string" && uuid.test(payload.session_id) ? payload.session_id : null;
  } catch {
    return null;
  }
}

/** Error facts without message text, which may echo request data. */
export function errorFacts(error) {
  if (!error) return null;
  return {
    name: typeof error.name === "string" ? error.name : null,
    status: Number.isInteger(error.status) ? error.status : null,
    code: typeof error.code === "string" ? error.code : null,
  };
}

/**
 * One read-only query for the SQL Editor: the session row count and the privileges of the role
 * that owns permission_get_store_session. Only UUIDs are inlined; anything else becomes null.
 */
export function checkSql(sessionId, userId) {
  const literal = value => (typeof value === "string" && uuid.test(value) ? `'${value}'::uuid` : "null::uuid");
  return [
    "select",
    `  (select count(*) from auth.sessions where id = ${literal(sessionId)} and user_id = ${literal(userId)}) as phien,`,
    "  r.rolname,",
    "  r.rolbypassrls,",
    "  has_schema_privilege(r.rolname, 'auth', 'usage') as auth_usage,",
    "  has_table_privilege(r.rolname, 'auth.sessions', 'select') as sessions_select,",
    "  (select c.relrowsecurity from pg_class c where c.oid = 'auth.sessions'::regclass) as sessions_rls",
    "from pg_proc p",
    "join pg_roles r on r.oid = p.proowner",
    "where p.oid = 'public.permission_get_store_session()'::regprocedure;",
  ].join("\n");
}

export function readConfig(env) {
  const url = env.QRP_SPIKE_SUPABASE_URL ?? "";
  const anonKey = env.QRP_SPIKE_ANON_KEY ?? "";
  const serviceKey = env.QRP_SPIKE_SERVICE_ROLE_KEY ?? "";
  const storeNo = Number(env.QRP_SPIKE_STORE_NO);
  const problems = [];
  if (!projectUrl.test(url)) problems.push("QRP_SPIKE_SUPABASE_URL phải có dạng https://<20 ký tự>.supabase.co");
  if (!anonKey) problems.push("Thiếu QRP_SPIKE_ANON_KEY");
  if (!serviceKey) problems.push("Thiếu QRP_SPIKE_SERVICE_ROLE_KEY");
  if (!/^[1-9][0-9]{0,8}$/.test(env.QRP_SPIKE_STORE_NO ?? "")) problems.push("QRP_SPIKE_STORE_NO phải là số quán thử");
  else if (env.QRP_SPIKE_CONFIRM_TEST_STORE !== `quan-thu-${storeNo}`) {
    problems.push(`Đặt QRP_SPIKE_CONFIRM_TEST_STORE=quan-thu-${storeNo} để xác nhận đây là quán thử trên staging`);
  }
  return problems.length ? { problems } : { url, anonKey, serviceKey, storeNo, email: `store${storeNo}@store.pos.local` };
}

const isolatedOptions = (extra = {}) => ({
  auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
  ...extra,
});

export async function runSpike({ env = process.env, createClient = supabaseCreateClient, write = console.log,
  pause = async () => {}, delay = ms => new Promise(resolve => setTimeout(resolve, ms)), now = Date.now } = {}) {
  const config = readConfig(env);
  if (config.problems) {
    for (const problem of config.problems) write(`CẤU HÌNH: ${problem}`);
    return { ok: false, problems: config.problems };
  }
  const { url, anonKey, serviceKey, storeNo, email } = config;
  const service = createClient(url, serviceKey, isolatedOptions());
  const isolated = () => createClient(url, anonKey, isolatedOptions());
  const reader = () => createClient(url, anonKey, isolatedOptions({ global: { headers: { "x-pos-permission-contract": "2" } } }));
  const report = { storeNo, startedAt: new Date(now()).toISOString(), steps: {} };
  const issued = new Map();
  const statuses = [];
  const remember = (session) => {
    const id = sessionIdOf(session?.access_token);
    if (id && typeof session.access_token === "string") issued.set(id, session.access_token);
    return id;
  };
  const note = (error) => { if (Number.isInteger(error?.status)) statuses.push(error.status); };
  const step = (name, value) => { report.steps[name] = value; write(`BƯỚC ${name}: ${JSON.stringify(value)}`); };

  let storeId = null;
  try {
    const { data, error } = await service.from("stores").select("id,store_no,status").eq("store_no", storeNo).maybeSingle();
    if (!error && data && uuid.test(data.id)) storeId = data.id;
    step("store", { readable: !error && Boolean(data), error: errorFacts(error), status: typeof data?.status === "string" ? data.status : null });
  } catch (error) {
    step("store", { readable: false, error: errorFacts(error) });
  }

  const link = async () => {
    const result = await service.auth.admin.generateLink({ type: "magiclink", email });
    note(result.error);
    const properties = result.data?.properties ?? {};
    return {
      hashedToken: typeof properties.hashed_token === "string" ? properties.hashed_token : null,
      facts: {
        error: errorFacts(result.error),
        userIsStore: storeId ? result.data?.user?.id === storeId : null,
        userIdIsUuid: uuid.test(result.data?.user?.id ?? ""),
        verificationType: typeof properties.verification_type === "string" ? properties.verification_type : null,
        hashedToken: shape(properties.hashed_token),
        hasActionLink: typeof properties.action_link === "string",
        hasEmailOtp: typeof properties.email_otp === "string",
      },
      userId: result.data?.user?.id ?? null,
    };
  };
  const verify = async (tokenHash, type) => {
    const client = isolated();
    const started = now();
    const result = await client.auth.verifyOtp({ token_hash: tokenHash, type });
    note(result.error);
    const session = result.data?.session ?? null;
    if (session) remember(session);
    return {
      session,
      facts: {
        type, error: errorFacts(result.error), elapsedMs: now() - started,
        hasSession: Boolean(session), userId: result.data?.user?.id ?? null,
        accessToken: jwtFacts(session?.access_token), refreshToken: shape(session?.refresh_token ?? null),
        expiresIn: Number.isInteger(session?.expires_in) ? session.expires_in : null,
      },
    };
  };
  const chain = async (type) => {
    const issuedLink = await link();
    if (!issuedLink.hashedToken) return { link: issuedLink.facts, verify: null, session: null };
    const verified = await verify(issuedLink.hashedToken, type);
    return { link: issuedLink.facts, verify: { ...verified.facts, userMatchesLink: verified.facts.userId === issuedLink.userId }, session: verified.session };
  };
  const strip = ({ userId, ...facts }) => facts;

  try {
    // (a) magiclink, then email as fallback, so the report names the accepted type.
    let type = "magiclink";
    let first = await link();
    step("a.generateLink", first.facts);
    let firstVerify = first.hashedToken ? await verify(first.hashedToken, type) : null;
    if (firstVerify && !firstVerify.session) {
      step("a.verifyOtp.magiclink", strip(firstVerify.facts));
      type = "email";
      first = await link();
      firstVerify = first.hashedToken ? await verify(first.hashedToken, type) : null;
    }
    const session = firstVerify?.session ?? null;
    step("a.verifyOtp", firstVerify ? { ...strip(firstVerify.facts), userMatchesLink: firstVerify.facts.userId === first.userId,
      userIsStore: storeId ? firstVerify.facts.userId === storeId : null } : null);
    report.acceptedType = session ? type : null;
    if (session) {
      const other = reader();
      const set = await other.auth.setSession({ access_token: session.access_token, refresh_token: session.refresh_token });
      note(set.error);
      const storeSession = await other.rpc("permission_get_store_session");
      note(storeSession.error);
      const before = sessionIdOf(session.access_token);
      const refreshed = await other.auth.refreshSession();
      note(refreshed.error);
      if (refreshed.data?.session) remember(refreshed.data.session);
      step("a.otherClient", {
        setSession: { error: errorFacts(set.error), userMatches: set.data?.user?.id === firstVerify.facts.userId },
        storeSession: { error: errorFacts(storeSession.error), ok: storeSession.data?.ok === true,
          storeNoMatches: storeSession.data?.data?.storeNo === storeNo,
          storeIdMatchesUser: storeSession.data?.data?.storeId === firstVerify.facts.userId },
        refreshSession: { error: errorFacts(refreshed.error), hasSession: Boolean(refreshed.data?.session),
          sameSessionId: sessionIdOf(refreshed.data?.session?.access_token) === before,
          refreshTokenChanged: typeof refreshed.data?.session?.refresh_token === "string"
            && refreshed.data.session.refresh_token !== session.refresh_token,
          refreshToken: shape(refreshed.data?.session?.refresh_token ?? null) },
      });
      // session_id and the store's user id identify rows; they are not credentials.
      write(`KIỂM auth.sessions: session_id = ${before ?? "(không đọc được)"}, user_id = ${firstVerify.facts.userId ?? "(không có)"}`);
      write(`SQL CẦN CHẠY (chép từ dòng select tới dấu chấm phẩy):\n${checkSql(before, firstVerify.facts.userId)}`);
      await pause("Dán câu SQL trên vào SQL Editor của staging, bấm Run, chụp dòng kết quả lưu thành 5-sql.png, rồi nhấn Enter để chạy tiếp...");
    }
    if (!session) {
      step("stop", "Không có phiên ở bước (a). Dừng QRP-T05, QRP-T06 và hỏi Linh theo Q-QRP-01.");
      return report;
    }

    // (b) two links in a row, then verify the older one first.
    const l1 = await link();
    const l2 = await link();
    const v1 = l1.hashedToken ? await verify(l1.hashedToken, type) : null;
    const v2 = l2.hashedToken ? await verify(l2.hashedToken, type) : null;
    step("b.sequential", { link1: l1.facts, link2: l2.facts, verify1: v1 && strip(v1.facts), verify2: v2 && strip(v2.facts) });

    // (c) three overlapping generateLink + verifyOtp chains within one second.
    const overlapping = await Promise.all([0, 1, 2].map(async index => {
      await delay(index * 300);
      const result = await chain(type);
      return { index, link: result.link, verify: result.verify && strip(result.verify) };
    }));
    step("c.overlapping", overlapping);

    // (d) reuse a hashed_token that already produced a session.
    const reused = await verify(first.hashedToken, type);
    step("d.reuse", strip(reused.facts));

    // (f) signOut(P1, "local") revokes only P1.
    const p1 = await chain(type);
    const p2 = await chain(type);
    if (p1.session && p2.session) {
      const revoke = await isolated().auth.admin.signOut(p1.session.access_token, "local");
      note(revoke.error);
      if (!revoke.error) issued.delete(sessionIdOf(p1.session.access_token));
      const r1 = await isolated().auth.refreshSession({ refresh_token: p1.session.refresh_token });
      note(r1.error);
      const r2 = await isolated().auth.refreshSession({ refresh_token: p2.session.refresh_token });
      note(r2.error);
      if (r2.data?.session) remember(r2.data.session);
      step("f.signOutLocal", { signOut: errorFacts(revoke.error),
        refreshP1: { error: errorFacts(r1.error), hasSession: Boolean(r1.data?.session) },
        refreshP2: { error: errorFacts(r2.error), hasSession: Boolean(r2.data?.session) } });
    } else {
      step("f.signOutLocal", { skipped: "Không tạo được P1 hoặc P2", p1: p1.verify && strip(p1.verify), p2: p2.verify && strip(p2.verify) });
    }
  } catch (error) {
    step("exception", errorFacts(error));
  } finally {
    // (e) revoke every session this run issued.
    let revoked = 0;
    const failed = [];
    for (const [sessionId, accessToken] of issued) {
      try {
        const result = await isolated().auth.admin.signOut(accessToken, "local");
        if (result.error) failed.push(errorFacts(result.error)); else revoked += 1;
      } catch (error) {
        failed.push(errorFacts(error));
      }
      issued.delete(sessionId);
    }
    report.rateLimited = statuses.filter(status => status === 429).length;
    step("e.cleanup", { revoked, failed, statuses429: report.rateLimited });
  }
  return report;
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  const interactive = !process.argv.includes("--no-pause") && process.stdin.isTTY;
  const prompt = interactive ? createInterface({ input: process.stdin, output: process.stdout }) : null;
  // --report <file>: also append every printed line to a local file (the wrapper keeps it under artifacts/).
  const reportIndex = process.argv.indexOf("--report");
  const reportFile = reportIndex > 0 ? process.argv[reportIndex + 1] : null;
  const write = line => { console.log(line); if (reportFile) appendFileSync(reportFile, `${line}\n`, "utf8"); };
  const report = await runSpike({ write, pause: async question => { if (prompt) await prompt.question(question); } });
  prompt?.close();
  write(`BÁO CÁO ${JSON.stringify(report)}`);
  if (report.ok === false) process.exitCode = 2;
}
