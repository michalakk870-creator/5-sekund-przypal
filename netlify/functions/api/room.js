
import { getRoom, publicState } from '../netlify/functions/_shared.mjs';

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    return res.status(204).end();
  }

  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Użyj GET.' });
  }

  try {
    const code = String(req.query.code || '').toUpperCase();

    if (!code) {
      return res.status(400).json({ error: 'Brak kodu pokoju.' });
    }

    const state = await getRoom(code);

    if (!state) {
      return res.status(404).json({ error: 'Pokój nie istnieje.' });
    }

    return res.status(200).json({ state: publicState(state) });
  } catch (e) {
    return res.status(500).json({
      error: e?.message || 'Wystąpił nieznany błąd.'
    });
  }
}
