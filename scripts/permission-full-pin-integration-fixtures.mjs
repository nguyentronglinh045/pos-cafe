// Synthetic P integrated contract factory, no I/O or module execution.
import{createPinFixture}from'./permission-full-pin-test-fixtures.mjs';import{sha256,contentHash,PIN19_INTERFACE}from'./permission-full-pin-plan.mjs';
const J=JSON.stringify,H='a'.repeat(64),identity=t=>({file:t.file,fullName:t.fullName,project:t.project});
export function createPinIntegrationFixture(manifest){const m=JSON.parse(manifest);
function fixture(){const groups=new Map();for(const r of m.mappings.filter(r=>r.identityState==='STATIC_INFERRED')){if(!groups.has(r.stage))groups.set(r.stage,[]);groups.get(r.stage).push(r);}
 const fullStages=[...groups].map(([stage,rows])=>({stage,configPath:rows[0].config.path,configSha256:H,tests:rows.map(identity)}));
 const fullFile=fullStages.filter(s=>['pin-onboard-closeout','pin-tc18-wrapper'].includes(s.stage)).flatMap(s=>s.tests),registrationReceiptJson=J({version:'permission-closeout-registrations-v1',origin:'FROZEN_P03_NAMES_FOR_SYNTHETIC_CONSISTENCY_ONLY_NOT_ACTUAL_DISCOVERY',source:{path:fullFile[0].file,sha256:H},configs:['playwright.pin-onboard-closeout.config.ts','playwright.pin-tc18.config.ts'].map(path=>({path,sha256:H})),tests:fullFile});
 const paths=new Set(['package-lock.json','ci/permission-full-plan.json','tests/permissions/full-pin19-integrated.json','tests/permissions/full-pin-closeout-registrations.json',...fullStages.map(s=>s.configPath),...fullStages.flatMap(s=>s.tests.map(t=>t.file))]);const sourceFiles=[...paths].sort(compareDefaultOrder).map(path=>({path,sha256:path.endsWith('full-pin-closeout-registrations.json')?sha256(registrationReceiptJson):H,bytes:path.endsWith('full-pin-closeout-registrations.json')?Buffer.byteLength(registrationReceiptJson):50000,lines:path.endsWith('full-pin-closeout-registrations.json')?1:20000,canonicalGitBlobSha1:'1'.repeat(40)}));
 const sourceIdentity={baseCommit:'567af2191400ef559e90b3eccae0a0e4992f82e5',targetCommit:'2da0d7e10d65ed4e79c8628d65220582a6cbd32b',sourceFingerprint:sha256(J(sourceFiles.map(({path,bytes,sha256})=>({path,bytes,sha256})))),lockSha256:H,recipeSha256:H,graphSha256:H},partition={sourceIdentity,fullFile,ordinary:fullFile.filter(t=>!/TC-PIN-18/.test(t.fullName)),tc18:fullFile.filter(t=>/TC-PIN-18/.test(t.fullName)),wrapperRequired:true};
 const context={sourceIdentity,integratedManifestSha256:H,sourceIndexJson:J(sourceFiles),fullStages,partition,dependencyDigests:m.dependencies.map(d=>({id:d.id,sha256:H})),registrationReceiptJson},expectedIndex={sourceFingerprint:sourceIdentity.sourceFingerprint,graphSha256:sourceIdentity.graphSha256,expectedSourceIndexSha256:sha256(J(sourceFiles))},evidence=createPinFixture(manifest);evidence.sourceFingerprint=sourceIdentity.sourceFingerprint;evidence.manifestSha256=H;evidence.lockSha256=H;evidence.recipeSha256=H;evidence.dependencies=context.dependencyDigests.map(d=>({...d,state:'SIMULATION_VERIFIED'}));
 for(const s of evidence.stages){s.sourceFingerprint=evidence.sourceFingerprint;s.manifestSha256=H;s.lockSha256=H;s.configSha256=H;s.recipeSha256=H;const options=JSON.parse(s.documents.options);options.config.sha256=H;options.noFilter=!['pin-onboard-closeout','pin-tc18-wrapper'].includes(s.stage);s.documents.options=J(options);rehash(s);}
 return{context,evidence,expectedIndex};}
function rehash(s){for(const[k,v]of Object.entries(s.documents))s.artifacts[k]={rawSha256:sha256(v),contentSha256:contentHash(JSON.parse(v)),bytes:Buffer.byteLength(v)};s.attestation=Object.fromEntries(PIN19_INTERFACE.attestation.map(k=>[k,structuredClone(s[k])]));}
return fixture();}

// Same order as sort() with no compare function: compare as strings by UTF-16 code units (SonarQube S2871).
function compareDefaultOrder(left, right) {
  const a = String(left);
  const b = String(right);
  return a < b ? -1 : a > b ? 1 : 0;
}
