import { json, getRoom, publicState, options, errorMessage } from './_shared.mjs';
export async function handler(event) {
  if (event.httpMethod === 'OPTIONS') return options();
  try {
    const code = String(event.queryStringParameters?.code || '').toUpperCase();
    if (!code) return json(400, { error: 'Brak kodu pokoju.' });
    const state = await getRoom(code);
    if (!state) return json(404, { error: 'Pokój nie istnieje.' });
    return json(200, { state: publicState(state) });
  } catch (e) { return json(500, { error: errorMessage(e) }); }
}
