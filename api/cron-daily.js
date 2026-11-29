// Cron Vercel quotidien (voir vercel.json). Vercel envoie « Authorization: Bearer <CRON_SECRET> ».
// Deux passages par jour, chacun avec son propre délai de 300 s : ?day=today (matin) et ?day=tomorrow (en début d'après-midi, prépare le lendemain).
// Génère l'histoire et le rappel du jour visé dans les 6 langues. Idempotent : un nouveau passage ne recrée que ce qui manque.
// Sans paramètre : aujourd'hui puis demain, dans le temps disponible (repli sur la bibliothèque relue si le temps manque).
import { handler, json } from './_lib/http.js';
import { requireCron } from './_lib/auth.js';
import { db as realDb } from './_lib/supabase.js';
import { runDaily } from './_lib/daily.js';
import { sendDailyPush } from './_lib/onesignal.js';

export const config = { maxDuration: 300 };

export function createCron({ db = realDb, call, notify = sendDailyPush } = {}) {
  return handler(async (request) => {
    requireCron(request);
    const url = new URL(request.url);
    const day = ['today', 'tomorrow'].includes(url.searchParams.get('day')) ? url.searchParams.get('day') : 'both';
    // La notification « histoire du jour » part avec le passage du matin (aujourd'hui), jamais avec celui de demain.
    const result = await runDaily({ db, call, day, notify: url.searchParams.get('notify') === '0' || day === 'tomorrow' ? null : notify });
    return json(null, result, result.ok ? 200 : 500);
  });
}
export const GET = createCron();
