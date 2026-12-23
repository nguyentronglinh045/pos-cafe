import { execFileSync } from "node:child_process"; import { writeFileSync } from "node:fs";
const R = "repos/nguyentronglinh045/pos-cafe"; const gh = (p) => JSON.parse(execFileSync("gh", ["api", p], { encoding: "utf8", maxBuffer: 1<<28 }));
const wf = gh(`${R}/actions/workflows?per_page=100`).workflows; const id = (n) => wf.find(w=>w.name===n)?.id;
const all = (n) => { let o=[]; for (let p=1;p<9;p++){ const r=gh(`${R}/actions/workflows/${id(n)}/runs?branch=main&per_page=100&page=${p}`).workflow_runs; o.push(...r.map(x=>({id:x.id,sha:x.head_sha,event:x.event,c:x.conclusion,created:x.created_at,started:x.run_started_at,updated:x.updated_at,attempt:x.run_attempt}))); if(r.length<100)break;} return o; };
const ci = all("POS light CI"), pv = all("Frontend Preview"), rel = all("Frontend public demo");
writeFileSync("runs-raw.json", JSON.stringify({ci,pv,rel}));
console.log(wf.map(w=>w.name).join(" | ")); console.log(ci.length, pv.length, rel.length, "preview ok", pv.filter(x=>x.c==="success").length, "rel ok", rel.filter(x=>x.c==="success").length);
