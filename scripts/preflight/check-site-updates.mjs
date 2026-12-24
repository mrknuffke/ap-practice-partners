// Preflight: the site update log (src/constants/site-updates.ts) is kept current.
//
// 1. Format: dates are real YYYY-MM-DD, entries run newest first, and every
//    entry has a title and at least one change.
// 2. Release protocol (CLAUDE.md): if the commits being pushed (everything on
//    this branch that origin/main doesn't have) change src/ or public/, the log
//    must change too. A commit whose subject line contains [no-log] is exempt,
//    for changes no student or teacher can see (refactors, test-only, docs in
//    src). Only the subject counts, so a body that merely mentions the tag
//    doesn't exempt its commit.
//
// Run under Node 22 with --experimental-strip-types (preflight does this).
// If origin/main isn't available (a shallow CI checkout), step 2 is skipped
// with a notice: the local pre-push hook is the real gate.
import { execFileSync } from 'node:child_process';
import { SITE_UPDATES } from '../../src/constants/site-updates.ts';

const LOG_FILE = 'src/constants/site-updates.ts';
const USER_FACING = /^(src|public)\//;
const problems = [];

// --- 1. Format ------------------------------------------------------------
if (!Array.isArray(SITE_UPDATES) || SITE_UPDATES.length === 0) {
	problems.push(`${LOG_FILE} exports no entries`);
} else {
	SITE_UPDATES.forEach((u, i) => {
		const where = `entry ${i + 1} ("${u.title ?? '?'}")`;
		const d = /^\d{4}-\d{2}-\d{2}$/.test(u.date ?? '') ? new Date(`${u.date}T12:00:00Z`) : null;
		if (!d || Number.isNaN(d.getTime()) || d.toISOString().slice(0, 10) !== u.date) {
			problems.push(`${where}: date "${u.date}" is not a real YYYY-MM-DD date`);
		}
		if (!u.title?.trim()) problems.push(`${where}: missing title`);
		if (!Array.isArray(u.changes) || u.changes.length === 0 || u.changes.some(c => !c?.trim())) {
			problems.push(`${where}: needs at least one non-empty change`);
		}
		if (i > 0 && u.date > SITE_UPDATES[i - 1].date) {
			problems.push(`${where}: dated ${u.date}, after the entry above it (${SITE_UPDATES[i - 1].date}); newest goes first`);
		}
	});
}

// --- 2. Release protocol --------------------------------------------------
const git = (...args) => execFileSync('git', args, { encoding: 'utf8' }).trim();
let base = null;
try {
	git('rev-parse', '--verify', '--quiet', 'origin/main');
	base = git('merge-base', 'HEAD', 'origin/main');
} catch {
	console.log('  (origin/main not available here; skipping the "log updated" check)');
}

if (base) {
	const range = `${base}..HEAD`;
	const shas = git('rev-list', '--no-merges', range).split('\n').filter(Boolean);
	const logTouched = git('diff', '--name-only', range).split('\n').includes(LOG_FILE);
	const needLog = [];
	for (const sha of shas) {
		const subject = git('log', '-1', '--format=%s', sha);
		if (subject.includes('[no-log]')) continue;
		const files = git('diff-tree', '--no-commit-id', '--name-only', '-r', sha).split('\n');
		if (files.some(f => USER_FACING.test(f) && f !== LOG_FILE)) {
			needLog.push(`${sha.slice(0, 7)} ${subject}`);
		}
	}
	if (needLog.length > 0 && !logTouched) {
		problems.push(
			`these commits change src/ or public/ but ${LOG_FILE} has no new entry:\n` +
			needLog.map(l => `      ${l}`).join('\n') +
			`\n    Add a dated entry for students and teachers (see "Release protocol" in CLAUDE.md),\n` +
			`    or put [no-log] in the commit subject if nobody can see the change.`,
		);
	} else {
		console.log(`  ${shas.length} commit(s) ahead of origin/main; ${needLog.length} need a log entry; log ${logTouched ? 'updated' : 'unchanged'}`);
	}
}

if (problems.length > 0) {
	console.error(problems.map(p => `  ✗ ${p}`).join('\n'));
	process.exit(1);
}
console.log(`  ✓ site update log OK (${SITE_UPDATES.length} entries, latest ${SITE_UPDATES[0].date})`);
