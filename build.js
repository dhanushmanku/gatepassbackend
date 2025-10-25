const fs = require('fs');
const path = require('path');

const projectRoot = __dirname;
const buildName = process.argv[2] || 'build';
const buildDir = path.join(projectRoot, buildName);

const exclude = new Set([
  'node_modules',
  'build',
  'server.js',
  'database.json',
  'package-lock.json',
  'build.js'
]);

async function removeDir(dir) {
  if (fs.existsSync(dir)) {
    await fs.promises.rm(dir, { recursive: true, force: true });
  }
}

async function copyRecursive(src, dest) {
  const stat = await fs.promises.stat(src);
  if (stat.isDirectory()) {
    const baseName = path.basename(src);
    if (exclude.has(baseName)) return;
    await fs.promises.mkdir(dest, { recursive: true });
    const items = await fs.promises.readdir(src);
    for (const item of items) {
      await copyRecursive(path.join(src, item), path.join(dest, item));
    }
  } else if (stat.isFile()) {
    const baseName = path.basename(src);
    if (exclude.has(baseName)) return;
    await fs.promises.mkdir(path.dirname(dest), { recursive: true });
    await fs.promises.copyFile(src, dest);
  }
}

async function build() {
  try {
    console.log('Cleaning build directory...');
    await removeDir(buildDir);
    console.log('Copying files...');
    // Copy everything from project root except excluded files
    const items = await fs.promises.readdir(projectRoot);
    for (const item of items) {
      if (exclude.has(item)) continue;
      await copyRecursive(path.join(projectRoot, item), path.join(buildDir, item));
    }
    console.log(`Build complete. \`${buildName}/\` folder is ready for deployment.`);
  } catch (err) {
    console.error('Build failed:', err);
    process.exit(1);
  }
}

build();
