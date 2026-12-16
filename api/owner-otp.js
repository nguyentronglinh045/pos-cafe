import { createHash, createHmac } from "node:crypto";
import { isIP } from "node:net";

const stagingProject = "ineckiashpwloncxnbqx";
const stagingUrl = `https://${stagingProject}.supabase.co`;
const publishableKey = /^sb_publishable_[A-Za-z0-9_-]{16,256}(?![\s\S])/;
const receiptId = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const forgotReceiptHeader = "x-pos-cafe-forgot-receipt";

export function publicDemoClientKey(env) {
  if (env.VERCEL !== "1" || env.VERCEL_ENV !== "production" || env.VERCEL_TARGET_ENV !== "production"
    || env.VERCEL_GIT_COMMIT_REF !== "main" || !/^[a-f0-9]{40}$/.test(env.POS_PUBLIC_DEMO_SHA ?? "")
    || env.POS_PUBLIC_DEMO_SHA !== env.VERCEL_GIT_COMMIT_SHA
    || !publishableKey.test(env.POS_PUBLIC_DEMO_CLIENT_KEY ?? "")) return null;
  return env.POS_PUBLIC_DEMO_CLIENT_KEY;
}

// The Edge pairs each pairing code with exactly one HTTP status; anything else is unavailable.
const pairingStatus = new Map([
  ["PAIRING_CODE_INVALID", 400], ["PAIRING_STORE_SUSPENDED", 403], ["PAIRING_RATE_LIMITED", 429], ["PAIRING_UNAVAILABLE", 503],
]);
const accessTokenPattern = /^[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+$/;
// QRP-T01 measured a 12-character base64url refresh token on staging (15/12/2026); this pattern is kept.
const refreshTokenPattern = /^[A-Za-z0-9_-]{8,512}$/;

function previewReady(env, apiKey) {
  return env.VERCEL === "1" && env.VERCEL_ENV === "preview" && env.VERCEL_TARGET_ENV === "preview"
    && env.POS_PREVIEW_DATA_MODE === "supabase"
    && env.POS_PREVIEW_SUPABASE_URL === stagingUrl && env.POS_CAFE_OWNER_SUPABASE_PROJECT_REF === stagingProject
    && publishableKey.test(apiKey) && apiKey === env.POS_PREVIEW_SUPABASE_PUBLISHABLE_KEY;
}

async function redeemPairingCode(input, request, response, { env, fetchImpl, clock }) {
  const unavailable = () => response.status(503).json({ ok: false, code: "PAIRING_UNAVAILABLE" });
  if (typeof input.token !== "string" || input.token.length > 64) {
    return response.status(400).json({ ok: false, code: "PAIRING_CODE_INVALID" });
  }
  // Same ingress as the other actions: the public demo signs with its own key, a Preview with the Preview key.
  const ip = request.headers["x-vercel-forwarded-for"];
  const demoKey = publicDemoClientKey(env);
  const key = Buffer.from((demoKey ? env.POS_PUBLIC_DEMO_OTP_INGRESS_KEY : env.POS_CAFE_OTP_INGRESS_KEY) ?? "", "base64");
  const apiKey = demoKey ?? env.POS_CAFE_OWNER_SUPABASE_PUBLISHABLE_KEY ?? "";
  if ((!demoKey && !previewReady(env, apiKey)) || typeof ip !== "string" || !isIP(ip) || key.byteLength !== 32) return unavailable();

  const raw = JSON.stringify({ action: "redeemPairingCode", token: input.token });
  const now = String(clock());
  const digest = createHash("sha256").update(raw).digest("hex");
  const signature = createHmac("sha256", key).update(`pos-cafe-otp-v1\n${now}\n${ip}\n${digest}`).digest("hex");
  try {
    const reply = await fetchImpl(`${stagingUrl}/functions/v1/owner-provisioning`, {
      method: "POST", redirect: "error", signal: AbortSignal.timeout(15_000), body: raw,
      headers: {
        "content-type": "application/json", apikey: apiKey,
        "x-pos-cafe-ip": ip, "x-pos-cafe-time": now, "x-pos-cafe-signature": signature,
      },
    });
    const result = await reply.json();
    if (reply.status === 200 && result?.ok === true) {
      const { accessToken, refreshToken, storeNo } = result.data ?? {};
      if (typeof accessToken === "string" && accessToken.length <= 4096 && accessTokenPattern.test(accessToken)
        && typeof refreshToken === "string" && refreshTokenPattern.test(refreshToken)
        && Number.isSafeInteger(storeNo) && storeNo > 0) {
        return response.status(200).json({ ok: true, data: { accessToken, refreshToken, storeNo } });
      }
      return unavailable();
    }
    if (result?.ok === false && pairingStatus.get(result.code) === reply.status) {
      return response.status(reply.status).json({ ok: false, code: result.code });
    }
    return unavailable();
  } catch {
    return unavailable();
  }
}

const issueErrors = new Set([
  "A_EMAIL_INVALID", "A_REQUEST_INVALID", "A_REQUEST_ID_STALE", "A_REQUEST_ID_REUSED",
  "CREATE_INTENT_ID_REUSED", "A_SEND_UNAVAILABLE",
  "AUTH_REQUIRED", "EMPLOYEE_SESSION_REQUIRED", "OWNER_ROLE_REQUIRED", "PIN_CHANGE_REQUIRED",
  "STORE_SUSPENDED", "STORE_NAME_MISMATCH",
  "OWNER_PROOF_REQUIRED", "TRANSFER_EMPLOYEE_INVALID", "TRANSFER_TARGET_INVALID",
]);

export function ownerOtpGateway({ env = process.env, fetchImpl = fetch, clock = Date.now } = {}) {
  return async (request, response) => {
    response.setHeader("Cache-Control", "no-store");
    if (request.method !== "POST") {
      response.setHeader("Allow", "POST");
      return response.status(405).json({ ok: false, code: "A_REQUEST_INVALID" });
    }
    let input;
    try {
      input = typeof request.body === "string" ? JSON.parse(request.body) : request.body;
    } catch {
      return response.status(400).json({ ok: false, code: "A_REQUEST_INVALID" });
    }
    if (input && typeof input === "object" && !Array.isArray(input) && input.action === "redeemPairingCode") {
      return redeemPairingCode(input, request, response, { env, fetchImpl, clock });
    }
    if (!input || typeof input !== "object" || Array.isArray(input) ||
      !["requestCreateStoreOtp", "requestRotateStoreKeyOtp", "requestOwnerPinResetOtp", "requestOwnershipTransferOtp", "requestCurrentOwnerEmailOtp", "requestNewOwnerEmailOtp",
        "forgotStoreKey", "confirmForgotStoreKeyReceipt"].includes(input.action)) {
      return response.status(400).json({ ok: false, code: "A_REQUEST_INVALID" });
    }
    const rotation = input.action === "requestRotateStoreKeyOtp";
    const pinReset = input.action === "requestOwnerPinResetOtp";
    const transfer = input.action === "requestOwnershipTransferOtp";
    const emailChange = input.action === "requestCurrentOwnerEmailOtp" || input.action === "requestNewOwnerEmailOtp";
    const hasEmployeeAuth = rotation || transfer || emailChange;
    const hasStoreAuth = hasEmployeeAuth || pinReset;
    const forgot = input.action === "forgotStoreKey";
    const confirmForgot = input.action === "confirmForgotStoreKeyReceipt";
    if (forgot && input.receiptProtocol !== 1) {
      return response.status(503).json({ ok: false, code: "A_SEND_UNAVAILABLE" });
    }
    if (confirmForgot && (typeof input.receipt !== "string" || !receiptId.test(input.receipt))) {
      return response.status(400).json({ ok: false, code: "A_REQUEST_INVALID" });
    }
    const authorization = request.headers.authorization;
    const employeeToken = request.headers["x-pos-employee-token"];
    if (hasStoreAuth && (typeof authorization !== "string" || authorization.length > 4103
      || !/^Bearer [\w-]+\.[\w-]+\.[\w-]+$/i.test(authorization))) {
      return response.status(401).json({ ok: false, code: "AUTH_REQUIRED" });
    }
    if (hasEmployeeAuth && (typeof employeeToken !== "string" || !/^[A-Za-z0-9_-]{43}$/.test(employeeToken))) {
      return response.status(401).json({ ok: false, code: "EMPLOYEE_SESSION_REQUIRED" });
    }
    const inputJson = JSON.stringify(input);
    if (Buffer.byteLength(inputJson) > 8192) return response.status(400).json({ ok: false, code: "A_REQUEST_INVALID" });
    const raw = forgot ? JSON.stringify({ action: "prepareForgotStoreKey", email: input.email })
      : confirmForgot ? JSON.stringify({ action: input.action, receipt: input.receipt }) : inputJson;

    const ip = request.headers["x-vercel-forwarded-for"];
    const demoKey = publicDemoClientKey(env);
    const key = Buffer.from((demoKey ? env.POS_PUBLIC_DEMO_OTP_INGRESS_KEY : env.POS_CAFE_OTP_INGRESS_KEY) ?? "", "base64");
    const apiKey = demoKey ?? env.POS_CAFE_OWNER_SUPABASE_PUBLISHABLE_KEY ?? "";
    if (((forgot || confirmForgot || pinReset || transfer || emailChange) && demoKey) || (!demoKey && !previewReady(env, apiKey))
      || typeof ip !== "string" || !isIP(ip) || key.byteLength !== 32) {
      return response.status(503).json({ ok: false, code: "A_SEND_UNAVAILABLE" });
    }

    const now = String(clock());
    const digest = createHash("sha256").update(raw).digest("hex");
    const signature = createHmac("sha256", key).update(`pos-cafe-otp-v1\n${now}\n${ip}\n${digest}`).digest("hex");
    try {
      const reply = await fetchImpl(`${stagingUrl}/functions/v1/owner-provisioning`, {
        method: "POST", redirect: "error", signal: AbortSignal.timeout(15_000), body: raw,
        headers: {
          "content-type": "application/json", apikey: apiKey,
          "x-pos-cafe-ip": ip, "x-pos-cafe-time": now, "x-pos-cafe-signature": signature,
          ...(hasStoreAuth ? { authorization } : {}),
          ...(hasEmployeeAuth ? { "x-pos-employee-token": employeeToken } : {}),
        },
      });
      const result = await reply.json();
      if (forgot || confirmForgot) {
        if (reply.status === 202 && result?.ok === true) {
          if (forgot) {
            const receipt = reply.headers.get(forgotReceiptHeader);
            if (!receipt || !receiptId.test(receipt)) return response.status(503).json({ ok: false, code: "A_SEND_UNAVAILABLE" });
            response.setHeader(forgotReceiptHeader, receipt);
          }
          return response.status(202).json({ ok: true });
        }
        if (reply.status === 400 && result?.ok === false && ["A_EMAIL_INVALID", "A_REQUEST_INVALID"].includes(result.code)) {
          return response.status(400).json({ ok: false, code: result.code });
        }
        return response.status(503).json({ ok: false, code: "A_SEND_UNAVAILABLE" });
      }
      if (rotation && reply.status === 200 && ["pending", "applied", "completed"].includes(result?.status)) {
        return response.status(200).json({ status: result.status });
      }
      if (reply.status === 202 && result?.ok === true) {
        const receipt = result.receipt;
        if (typeof receipt?.challengeRef === "string" && (hasStoreAuth || typeof receipt.emailDisplay === "string")
          && typeof receipt.serverNow === "number" && typeof receipt.resendNotBefore === "number") {
          const { challengeRef, emailDisplay, serverNow, resendNotBefore } = receipt;
          return response.status(202).json({ ok: true, receipt: { challengeRef, serverNow, resendNotBefore,
            ...(!hasStoreAuth ? { emailDisplay } : {}) } });
        }
      }
      const allowedErrors = hasStoreAuth ? [400, 401, 403, 409, 503] : [400, 409, 503];
      if (result?.ok === false && (issueErrors.has(result.code)
        || (input.action === "requestNewOwnerEmailOtp" && reply.status === 409 && result.code === "NEW_EMAIL_UNAVAILABLE")) && allowedErrors.includes(reply.status)) {
        return response.status(reply.status).json({ ok: false, code: result.code,
          ...(typeof result.serverNow === "number" ? { serverNow: result.serverNow } : {}) });
      }
      return response.status(503).json({ ok: false, code: "A_SEND_UNAVAILABLE" });
    } catch {
      return response.status(503).json({ ok: false, code: "A_SEND_UNAVAILABLE" });
    }
  };
}

export default ownerOtpGateway();
