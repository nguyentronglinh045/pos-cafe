#!/usr/bin/env node
// Recount a jscpd JSON report by physical lines.
//
// jscpd 4 reports one side of each clone and splits a .tsx file into a tsx part
// and embedded javascript/css parts, summing lines per part. This script counts
// each scanned file's physical lines once and takes the union of the line
// ranges of both sides of every clone, which is a stricter duplication ratio.
//
// Usage: node scripts/jscpd-recount.mjs artifacts/jscpd/product/jscpd-report.json
import { readFileSync } from 'node:fs';

const reportPath = process.argv[2];
if (!reportPath) {
  console.error('Usage: node scripts/jscpd-recount.mjs <jscpd-report.json>');
  process.exit(2);
}

const report = JSON.parse(readFileSync(reportPath, 'utf8'));
const normalize = (name) => name.replaceAll('\\', '/');

const files = new Set();
for (const format of Object.values(report.statistics.formats)) {
  for (const name of Object.keys(format.sources)) files.add(normalize(name));
}

let physicalLines = 0;
for (const name of files) {
  const bytes = readFileSync(name);
  for (const byte of bytes) if (byte === 0x0a) physicalLines += 1;
}

const duplicated = new Map();
for (const clone of report.duplicates) {
  for (const side of [clone.firstFile, clone.secondFile]) {
    const name = normalize(side.name);
    if (!duplicated.has(name)) duplicated.set(name, new Set());
    const lines = duplicated.get(name);
    for (let line = side.start; line <= side.end; line += 1) lines.add(line);
  }
}

let duplicatedLines = 0;
for (const lines of duplicated.values()) duplicatedLines += lines.size;

const total = report.statistics.total;
console.log(JSON.stringify({
  files: files.size,
  clones: total.clones,
  jscpdLines: total.lines,
  jscpdDuplicatedLines: total.duplicatedLines,
  jscpdPercentage: total.percentage,
  physicalLines,
  duplicatedLinesBothSides: duplicatedLines,
  percentageBothSides: physicalLines === 0 ? 0 : Math.round((10000 * duplicatedLines) / physicalLines) / 100,
}, null, 2));
