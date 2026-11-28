
import { createClient } from '@supabase/supabase-js';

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

    const supabase = createClient(
      process.env.SUPABASE_URL,
      process.env.SUPABASE_SERVICE_ROLE_KEY,
      { auth: { persistSession: false } }
    );

    const { data, error } = await supabase
      .from('game_rooms')
      .select('state')
      .eq('code', code)
      .maybeSingle();

    if (error) throw error;

    if (!data) {
      return res.status(404).json({ error: 'Pokój nie istnieje.' });
    }

    const { hostHash, ...safeState } = data.state;
    safeState.players = (data.state.players || []).map(
      ({ tokenHash, ...player }) => player
    );

    return res.status(200).json({ state: safeState });

  } catch (e) {
    return res.status(500).json({
      error: e?.message || 'Wystąpił nieznany błąd.'
    });
  }
}
