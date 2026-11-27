import { createClient } from '@supabase/supabase-js';
import crypto from 'node:crypto';

export const headers = {
  'content-type': 'application/json; charset=utf-8',
  'access-control-allow-origin': '*',
  'access-control-allow-headers': 'content-type, authorization',
  'access-control-allow-methods': 'GET, POST, OPTIONS'
};
export const json = (statusCode, body) => ({ statusCode, headers, body: JSON.stringify(body) });
export const supabase = () => {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) throw new Error('Brakuje SUPABASE_URL lub SUPABASE_SERVICE_ROLE_KEY w Netlify.');
  return createClient(url, key, { auth: { persistSession: false } });
};
export const randomToken = () => crypto.randomBytes(32).toString('hex');
export const hash = (s) => crypto.createHash('sha256').update(s).digest('hex');
export const code = () => crypto.randomBytes(3).toString('hex').toUpperCase();
export async function bodyOf(event) { try { return JSON.parse(event.body || '{}'); } catch { return {}; } }
export async function getRoom(roomCode) {
  const { data, error } = await supabase().from('game_rooms').select('state').eq('code', roomCode).maybeSingle();
  if (error) throw error;
  return data?.state || null;
}
export async function saveRoom(roomCode, state) {
  const { error } = await supabase().from('game_rooms').upsert({ code: roomCode, state, updated_at: new Date().toISOString() });
  if (error) throw error;
}
export function publicState(s) {
  const { hostHash, ...safe } = s;
  return { ...safe, players: s.players.map(({ tokenHash, ...p }) => p) };
}
export function playerFor(s, token) { return s.players.find(p => p.tokenHash === hash(token)); }
export function isHost(s, token) { return s.hostHash === hash(token); }
export function options() { return { statusCode: 204, headers, body: '' }; }
export function errorMessage(e) { return e?.message || 'Wystąpił nieznany błąd.'; }
