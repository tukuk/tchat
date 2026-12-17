/**
 * T Chat Git & GitHub Sync Script
 * Automates staging, committing, and pushing changes to GitHub.
 * Usage: node scripts/git-sync.js ["Mesej komit pilihan"]
 */
const { execSync } = require('child_process');

function run(cmd) {
  console.log(`> ${cmd}`);
  try {
    const stdout = execSync(cmd, { stdio: 'pipe', encoding: 'utf8' });
    if (stdout.trim()) console.log(stdout.trim());
    return true;
  } catch (err) {
    console.error(`✗ Ralat semasa menjalankan: ${cmd}`);
    if (err.stdout) console.log(err.stdout.toString().trim());
    if (err.stderr) console.error(err.stderr.toString().trim());
    return false;
  }
}

const customMsg = process.argv.slice(2).join(' ').trim();
const timestamp = new Date().toISOString().replace('T', ' ').substring(0, 19);
const commitMsg = customMsg || `update: kemaskini tchat [${timestamp}]`;

console.log('====================================');
console.log('🚀 Memulakan penyegerakan ke GitHub...');
console.log('====================================');

console.log('1. Menyemak status repositori...');
run('git status --short');

console.log('\n2. Menambah semua perubahan (git add)...');
if (!run('git add -A')) {
  console.error('✗ Gagal menambah perubahan ke staging.');
  process.exit(1);
}

console.log(`\n3. Melakukan komit dengan mesej: "${commitMsg}"...`);
// Jika tiada perubahan untuk dikomit, git commit pulangkan exit status > 0
try {
  execSync(`git commit -m "${commitMsg.replace(/"/g, '\\"')}"`, { stdio: 'inherit' });
} catch {
  console.log('ℹ Tiada perubahan baharu untuk dikomit.');
}

console.log('\n4. Menolak perubahan ke GitHub (git push origin main)...');
if (run('git push origin main')) {
  console.log('\n✅ Penyegerakan ke GitHub BERJAYA!');
} else {
  console.error('\n✗ Gagal menolak perubahan ke GitHub. Sila semak sambungan Internet atau kebenaran Git.');
  process.exit(1);
}
