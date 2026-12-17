#!/usr/bin/env node
// Recount a jscpd JSON report by physical lines.
//
// jscpd 4 reports one side of each clone and splits a .tsx file into a tsx part
// and embedded javascript/css parts, summing lines per part. This script counts
// each scanned file's physical lines once and takes the union of the line
// ranges of both sides of every clone, which is a stricter duplication ratio.
//
// jscpd 4.3.0 sometimes reports an impossible line range for the second side
// of a clone: the end before the start, or the end past the last line of the
// file. Such a range is replaced by a range of the first side's length from the
// reported start line, clipped to the file, and listed in the output. A valid
// range is kept even when its length differs from the first side's, because
// the same tokens can be spread over a different number of lines.
//
// Run from the repository root, because jscpd writes paths relative to it:
//   node scripts/jscpd-recount.mjs artifacts/jscpd/product/jscpd-report.json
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

const lineCount = new Map();
let physicalLines = 0;
for (const name of files) {
  const bytes = readFileSync(name);
  let lines = 0;
  for (const byte of bytes) if (byte === 0x0a) lines += 1;
  if (bytes.length > 0 && bytes[bytes.length - 1] !== 0x0a) lines += 1;
  lineCount.set(name, lines);
  physicalLines += lines;
}

const duplicated = new Map();
const adjusted = [];
const addRange = (name, start, end) => {
  if (!duplicated.has(name)) duplicated.set(name, new Set());
  const lines = duplicated.get(name);
  const last = Math.min(end, lineCount.get(name) ?? end);
  for (let line = Math.max(start, 1); line <= last; line += 1) lines.add(line);
};
for (const clone of report.duplicates) {
  const first = clone.firstFile;
  const second = clone.secondFile;
  const firstName = normalize(first.name);
  const secondName = normalize(second.name);
  addRange(firstName, first.start, first.end);
  const firstLength = first.end - first.start;
  let secondEnd = second.end;
  const secondLines = lineCount.get(secondName) ?? 0;
  if (second.start < 1 || second.end < second.start || second.end > secondLines) {
    secondEnd = second.start + firstLength;
    adjusted.push({ file: secondName, reported: [second.start, second.end], used: [second.start, secondEnd] });
  }
  addRange(secondName, second.start, secondEnd);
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
  adjustedSecondSides: adjusted.length,
  adjusted,
}, null, 2));
