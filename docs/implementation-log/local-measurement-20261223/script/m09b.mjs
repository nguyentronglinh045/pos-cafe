import { readFileSync, writeFileSync } from "node:fs"; const { ci, pv, rel } = JSON.parse(readFileSync("runs-raw.json"));
const min = (a,b) => (new Date(b)-new Date(a))/60000; const stat = (l) => { const s=[...l].sort((a,b)=>a-b); const q=(p)=>s[Math.ceil(p*s.length)-1]; return `n=${s.length} min=${s[0].toFixed(1)} median=${q(.5).toFixed(1)} p95=${q(.95).toFixed(1)} max=${s.at(-1).toFixed(1)} <=30: ${s.filter(x=>x<=30).length}`; };
const ciBy = Object.fromEntries(ci.filter(x=>x.event==="push").map(x=>[x.sha,x]));
const rows = (list, tag) => list.filter(x=>x.c==="success").map(x=>{ const auto=x.event==="workflow_run"; const start = auto ? ciBy[x.sha]?.created : x.created; return { tag, sha:x.sha.slice(0,7), id:x.id, event:x.event, attempt:x.attempt, start, end:x.updated, minutes: start? +min(start,x.updated).toFixed(2):null, own:+min(x.created,x.updated).toFixed(2) }; });
const p=rows(pv,"preview"), r=rows(rel,"demo");
for (const [n,l] of [["preview",p],["demo",r]]) { console.log(n,"rows",l.length,"sha",new Set(l.map(x=>x.sha)).size,"attempt>1",l.filter(x=>x.attempt>1).length,"no start",l.filter(x=>!x.start).length);
 for (const e of ["workflow_run","workflow_dispatch"]) { const k=l.filter(x=>x.event===e&&x.minutes!=null); if(k.length) console.log("  ",e,"distinct sha",new Set(k.map(x=>x.sha)).size,stat(k.map(x=>x.minutes)),"| own",stat(k.map(x=>x.own))); }
 const bySha={}; for(const x of l) if(x.minutes!=null) (bySha[x.sha]??=[]).push(x.minutes); const best=Object.values(bySha).map(a=>Math.min(...a)); console.log("   per version best", stat(best)); }
console.log(p.filter(x=>x.minutes>30).map(x=>[x.sha,x.event,x.start,x.end,x.minutes,x.attempt].join(" ")).join("\n")); console.log(r.map(x=>[x.sha,x.event,x.minutes,x.own,x.attempt].join(" ")).join("\n"));
writeFileSync("m09.json", JSON.stringify({p,r},null,1));
