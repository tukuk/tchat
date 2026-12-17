/**
 * T Chat Cloudflare Deployment Script
 * Deploys the worker and static assets to Cloudflare Workers / Edge.
 * Usage: node scripts/cf-deploy.js
 */
const { execSync } = require('child_process');

console.log('====================================');
console.log('☁️ Memulakan penyebaran ke Cloudflare...');
console.log('====================================');

try {
  console.log('1. Menyemak sintaks dan persediaan aset...');
  execSync('node scripts/check-syntax.js', { stdio: 'inherit' });

  console.log('\n2. Menjalankan Cloudflare Wrangler Deploy...');
  execSync('npx wrangler deploy', { stdio: 'inherit' });

  console.log('\n✅ Penyebaran ke Cloudflare BERJAYA!');
} catch (err) {
  console.error('\n✗ Ralat semasa penyebaran Cloudflare.');
  if (err.message) console.error(err.message);
  process.exit(1);
}
