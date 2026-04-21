#!/usr/bin/env node

const { execSync } = require('child_process');
const path = require('path');
const fs = require('fs');

const MB = 1024 * 1024;
const MAX_FILE_SIZE = 2 * MB;

const ALLOWED_EXTENSIONS = [
  '.ts',
  '.tsx',
  '.js',
  '.mjs',
  '.cjs',
  '.json',
  '.html',
  '.scss',
  '.css',
  '.yml',
  '.yaml',
  '.md',
  '.sh',
  '.ico',
];

const ALLOWED_DOTFILES = new Set([
  '.gitignore',
  '.prettierignore',
  '.prettierrc',
  '.prettierrc.json',
  '.prettierc.js',
  '.eslintrc',
  '.eslintrc.json',
  '.eslintignore',
  '.editorconfig',
  '.dockerignore',
  '.gitkeep',
]);

const ALLOWED_BASENAMES = new Set(['Dockerfile']);

const IGNORED_FOLDERS = ['.husky'];

const SECRET_FILES = ['.env'];

const stagedFiles = execSync('git diff --cached --name-only --diff-filter=ACM')
  .toString()
  .trim()
  .split('\n')
  .filter(Boolean);

let hasSizeError = false;
let hasExtensionError = false;
let hasEnvError = false;

stagedFiles.forEach((file) => {
  const normalizedFile = file.replace(/\\/g, '/');

  if (IGNORED_FOLDERS.some((folder) => normalizedFile.startsWith(folder + '/'))) {
    return;
  }

  if (
    SECRET_FILES.some(
      (secret) =>
        path.basename(normalizedFile) === secret || normalizedFile.endsWith(`/${secret}`)
    )
  ) {
    console.error(`❌ ${file} is not allowed. Because it is a secret file.`);
    hasEnvError = true;
  }

  const ext = path.extname(file);
  const baseName = path.basename(file);

  if (
    !ALLOWED_EXTENSIONS.includes(ext) &&
    !ALLOWED_DOTFILES.has(baseName) &&
    !ALLOWED_BASENAMES.has(baseName)
  ) {
    console.error(`❌ ${file} has an invalid extension.`);
    hasExtensionError = true;
  }

  const filePath = path.resolve(file);
  if (!fs.existsSync(filePath)) return;

  const stats = fs.statSync(filePath);
  if (stats.size > MAX_FILE_SIZE) {
    console.error(
      `❌ ${file} is too large (${(stats.size / (1024 * 1024)).toFixed(
        2
      )} MB). Max allowed is ${(MAX_FILE_SIZE / (1024 * 1024)).toFixed(2)} MB.`
    );
    hasSizeError = true;
  }
});

if (hasExtensionError) {
  console.info(`✅ Allowed extensions are: ${ALLOWED_EXTENSIONS.join(', ')}`);
  console.info(
    'ℹ️ You can configure allowed extensions in the .husky/file-check.js file.'
  );
  process.exit(1);
}

if (hasSizeError) {
  console.info('ℹ️ You can configure max file size in the .husky/file-check.js file.');
  process.exit(1);
}

if (hasEnvError) {
  console.info('ℹ️ You can configure secret files in the .husky/file-check.js file.');
  process.exit(1);
}

process.exit(0);
