import { json, bodyOf, randomToken, hash, getRoom, saveRoom, publicState, options, errorMessage } from './_shared.mjs';
import crypto from 'node:crypto';
export async function handler(event) {
  if (event.httpMethod === 'OPTIONS') return options();
  if (event.httpMethod !== 'POST') return json(405, { error: 'Użyj POST.' });
  try {
    const { code, name } = await bodyOf(event);
    const roomCode = String(code || '').trim().toUpperCase();
    const clean = String(name || '').trim().slice(0, 18);
    if (!roomCode || !clean) return json(400, { error: 'Podaj kod pokoju i nick.' });
    const state = await getRoom(roomCode);
    if (!state) return json(404, { error: 'Nie ma takiego pokoju.' });
    if (state.phase !== 'lobby') return json(409, { error: 'Gra już trwa. Poproś ekipę o nowy pokój.' });
    if (state.players.length >= 20) return json(409, { error: 'Pokój jest pełny (maks. 20 osób).' });
    if (state.players.some(p => p.name.toLowerCase() === clean.toLowerCase())) return json(409, { error: 'Ten nick jest już zajęty.' });
    const token = randomToken();
    state.players.push({ id: crypto.randomUUID(), name: clean, tokenHash: hash(token), score: 0, isHost: false });
    await saveRoom(roomCode, state);
    return json(200, { code: roomCode, token, state: publicState(state) });
  } catch (e) { return json(500, { error: errorMessage(e) }); }
}
