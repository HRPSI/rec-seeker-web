#!/usr/bin/env node

const { execSync } = require('child_process');

let BRANCH = '';
try {
  BRANCH = execSync('git rev-parse --abbrev-ref HEAD').toString().trim();
} catch (error) {
  console.error('🚫 Failed to determine current branch name.');
  process.exit(1);
}
const ALLOWED = [
  'build',
  'chore',
  'ci',
  'docs',
  'feat',
  'fix',
  'hotfix',
  'perf',
  'refactor',
  'release',
  'revert',
  'style',
  'test',
];
const ALLOWED_EXACT = ['main', 'testing'];
const errors = [];

if (ALLOWED_EXACT.includes(BRANCH)) {
  process.exit(0);
}

if (!BRANCH.includes('/')) {
  errors.push(
    "❌ Branch must be in 'prefix/postfix' format, e.g., 'feat/my-new-feature'."
  );
} else {
  const [prefix, postfix] = BRANCH.split('/', 2);
  if (!ALLOWED.includes(prefix)) {
    errors.push(`❌ Invalid prefix '${prefix}'. Allowed: ${ALLOWED.join(' ')}.`);
  }
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(postfix)) {
    errors.push(
      `❌ Invalid postfix '${postfix}'. Use lowercase letters, numbers, and hyphens (-) only. Example: 'my-new-feature'.`
    );
  }
}

if (errors.length) {
  console.error(`🚫 Invalid branch name: '${BRANCH}'`);
  errors.forEach((e) => console.error(e));
  process.exit(1);
}

process.exit(0);
