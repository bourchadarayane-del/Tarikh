// Récupère la configuration PUBLIQUE du site en ligne (adresse Supabase, clé publique, etc.) et l'écrit dans .env.local.
// Pratique sur un nouveau Mac : rien à copier-coller, aucun secret n'est concerné (config.js est public).
// Usage : node scripts/pull-public-config.mjs [adresse-du-site]
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const site = (process.argv[2] || 'https://tarikh-topaz.vercel.app').replace(/\/$/, '');
const res = await fetch(`${site}/config.js`);
if (!res.ok) { console.error(`Impossible de lire ${site}/config.js (statut ${res.status}).`); process.exit(1); }
const m = /window\.TARIKH_CONFIG\s*=\s*(\{[\s\S]*?\});?\s*$/.exec(await res.text());
if (!m) { console.error('Format de config.js inattendu.'); process.exit(1); }
const cfg = JSON.parse(m[1]);

const wanted = { SUPABASE_URL: cfg.supabaseUrl, SUPABASE_ANON_KEY: cfg.supabaseAnonKey, PUBLIC_SITE_URL: cfg.siteUrl || site };
const file = path.join(root, '.env.local');
const existing = fs.existsSync(file) ? fs.readFileSync(file, 'utf8') : '';
const has = (k) => new RegExp(`^\\s*${k}\\s*=\\s*\\S`, 'm').test(existing);
let out = existing && !existing.endsWith('\n') ? existing + '\n' : existing;
const added = [];
for (const [k, v] of Object.entries(wanted)) {
  if (v && !has(k)) { out += `${k}=${v}\n`; added.push(k); }
}
for (const k of ['REVENUECAT_IOS_PUBLIC_KEY', 'ONESIGNAL_APP_ID', 'PUSH_ENABLED']) if (!new RegExp(`^\\s*${k}\\s*=`, 'm').test(out)) out += `${k}=\n`;
fs.writeFileSync(file, out, { mode: 0o600 });
console.log(added.length ? `.env.local mis à jour : ${added.join(', ')}.` : '.env.local contenait déjà ces valeurs.');
if (!wanted.SUPABASE_URL || !wanted.SUPABASE_ANON_KEY) console.log('Attention : le site en ligne n\'a pas de configuration Supabase (variables Vercel absentes).');
