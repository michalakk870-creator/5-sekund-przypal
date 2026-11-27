import crypto from 'node:crypto';
import { json, bodyOf, randomToken, hash, code, saveRoom, options, errorMessage } from './_shared.mjs';
export async function handler(event) {
  if (event.httpMethod === 'OPTIONS') return options();
  if (event.httpMethod !== 'POST') return json(405, { error: 'Użyj POST.' });
  try {
    const { name } = await bodyOf(event);
    const clean = String(name || '').trim().slice(0, 18);
    if (!clean) return json(400, { error: 'Wpisz nick.' });
    let roomCode, hostToken, playerToken, state;
    for (let i = 0; i < 5; i++) {
      roomCode = code(); hostToken = randomToken(); playerToken = randomToken();
      state = { code: roomCode, phase: 'lobby', hostHash: hash(hostToken), players: [{ id: crypto.randomUUID(), name: clean, tokenHash: hash(playerToken), score: 0, isHost: true }], round: 0, turn: 0, question: null, answer: '', votes: {}, deadline: null, createdAt: Date.now() };
      try { await saveRoom(roomCode, state); break; } catch (e) { if (i === 4) throw e; }
    }
    return json(200, { code: roomCode, token: playerToken, hostToken, state: { ...state, hostHash: undefined, players: state.players.map(({tokenHash,...p})=>p) } });
  } catch (e) { return json(500, { error: errorMessage(e) }); }
}
