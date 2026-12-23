import { registerHooks } from "node:module"; const shim = new URL("./shim.mjs", import.meta.url).href;
registerHooks({ resolve(s, c, n){ return s === "pg" ? { url: shim, shortCircuit: true } : n(s, c); } });
