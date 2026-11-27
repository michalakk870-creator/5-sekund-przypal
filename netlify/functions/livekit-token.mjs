import { AccessToken } from 'livekit-server-sdk';
import { json, bodyOf, getRoom, playerFor, options, errorMessage } from './_shared.mjs';
export async function handler(event) {
  if (event.httpMethod === 'OPTIONS') return options();
  if (event.httpMethod !== 'POST') return json(405, { error: 'Użyj POST.' });
  try {
    const { code, token } = await bodyOf(event);
    const state = await getRoom(String(code||'').toUpperCase());
    const player = state && playerFor(state, token || '');
    if (!player) return json(401, { error: 'Nie jesteś uczestnikiem tego pokoju.' });
    const apiKey=process.env.LIVEKIT_API_KEY, apiSecret=process.env.LIVEKIT_API_SECRET, url=process.env.LIVEKIT_URL;
    if (!apiKey || !apiSecret || !url) return json(503, { error: 'Kamerki nie są jeszcze skonfigurowane. Uzupełnij LIVEKIT_URL, LIVEKIT_API_KEY i LIVEKIT_API_SECRET w Netlify.' });
    const at = new AccessToken(apiKey, apiSecret, { identity: player.id, name: player.name, ttl: '2h' });
    at.addGrant({ roomJoin: true, room: state.code, canPublish: true, canSubscribe: true, canPublishData: true });
    const jwt = await at.toJwt();
console.log('LiveKit token generated:', {
  apiKeyPresent: Boolean(apiKey),
  apiSecretLength: apiSecret?.length,
  url,
  room: state.code,
  identity: player.id,
  tokenLength: jwt.length
});
return json(200, { url, token: jwt });
  } catch (e) { return json(500, { error: errorMessage(e) }); }
}
