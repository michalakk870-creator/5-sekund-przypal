import { json, bodyOf, getRoom, saveRoom, playerFor, isHost, publicState, options, errorMessage } from './_shared.mjs';
const QUESTIONS = [
  'Wymień 3 rzeczy, których nie wypada robić na weselu.', 'Wymień 3 wymówki, żeby nie iść do szkoły.', 'Wymień 3 rzeczy, które robisz, gdy nikt nie patrzy.', 'Wymień 3 podejrzane miejsca na pierwszą randkę.', 'Wymień 3 rzeczy, których nie chcesz znaleźć w swojej lodówce.', 'Wymień 3 teksty, po których wiadomo, że ktoś kłamie.', 'Wymień 3 najgorsze prezenty na urodziny.', 'Wymień 3 rzeczy, które brzmią jak imię dla psa.', 'Wymień 3 powody, żeby uciec z imprezy.', 'Wymień 3 rzeczy, które można pomylić w ciemności.', 'Wymień 3 najbardziej przypałowe wiadomości do wysłania przez pomyłkę.', 'Wymień 3 rzeczy, których nie mówi się przy teściach.', 'Wymień 3 miejsca, w których drzemka to zły pomysł.', 'Wymień 3 rzeczy, które robisz, żeby wyglądać na zajętego.', 'Wymień 3 czerwone flagi na randce.', 'Wymień 3 rzeczy, które można znaleźć pod łóżkiem.', 'Wymień 3 słowa, które brzmią podejrzanie.', 'Wymień 3 sposoby na zepsucie dobrego pierwszego wrażenia.', 'Wymień 3 rzeczy, których nie wpisujesz w wyszukiwarkę przy znajomych.', 'Wymień 3 powody, dla których ktoś mógłby mieć kajdanki w aucie.'
];
export async function handler(event) {
  if (event.httpMethod === 'OPTIONS') return options();
  if (event.httpMethod !== 'POST') return json(405, { error: 'Użyj POST.' });
  try {
    const { code, token, hostToken, type, value } = await bodyOf(event);
    const roomCode = String(code || '').toUpperCase();
    const state = await getRoom(roomCode);
    if (!state) return json(404, { error: 'Pokój nie istnieje.' });
    const player = playerFor(state, token || '');
    const host = isHost(state, hostToken || '');
    if (!player) return json(401, { error: 'Sesja wygasła. Wejdź ponownie do pokoju.' });
    if (type === 'start') {
      if (!host) return json(403, { error: 'Tylko host może rozpocząć grę.' });
      if (state.players.length < 2) return json(400, { error: 'Potrzeba co najmniej 2 graczy.' });
      state.phase = 'question'; state.round = 1; state.turn = 0; state.question = QUESTIONS[Math.floor(Math.random()*QUESTIONS.length)]; state.answer = ''; state.votes = {}; state.deadline = Date.now()+6000;
    } else if (type === 'answer') {
      if (state.phase !== 'question' || state.players[state.turn]?.id !== player.id) return json(409, { error: 'Teraz nie jest Twoja kolej.' });
      if (Date.now() > state.deadline) return json(409, { error: 'Czas minął!' });
      state.answer = String(value || '').trim().slice(0, 180);
      if (!state.answer) return json(400, { error: 'Wpisz odpowiedź.' });
      state.phase = 'voting'; state.deadline = Date.now()+15000; state.votes = {};
    } else if (type === 'timeout') {
      if (state.phase !== 'question' || (!host && state.players[state.turn]?.id !== player.id)) return json(409, { error: 'Nie możesz zakończyć tej tury.' });
      if (Date.now() < state.deadline) return json(409, { error: 'Czas jeszcze nie minął.' });
      state.answer = '(brak odpowiedzi — czas minął)'; state.phase = 'voting'; state.deadline = Date.now()+15000; state.votes = {};
    } else if (type === 'vote') {
      if (state.phase !== 'voting') return json(409, { error: 'Nie trwa głosowanie.' });
      if (state.players[state.turn]?.id === player.id) return json(403, { error: 'Osoba odpowiadająca nie głosuje.' });
      if (Date.now() > state.deadline) return json(409, { error: 'Głosowanie się skończyło.' });
      if (!['yes','no'].includes(value)) return json(400, { error: 'Nieprawidłowy głos.' });
      state.votes[player.id] = value;
    } else if (type === 'next') {
      if (!host) return json(403, { error: 'Tylko host może przejść dalej.' });
      if (state.phase !== 'voting') return json(409, { error: 'Nie ma czego zatwierdzać.' });
      const yes = Object.values(state.votes).filter(v=>v==='yes').length;
      const no = Object.values(state.votes).filter(v=>v==='no').length;
      if (yes > no) state.players[state.turn].score += 1;
      if (state.turn + 1 < state.players.length) {
        state.turn += 1; state.phase = 'question'; state.question = QUESTIONS[Math.floor(Math.random()*QUESTIONS.length)]; state.answer = ''; state.votes = {}; state.deadline = Date.now()+6000;
      } else {
        state.phase = 'finished'; state.deadline = null;
      }
    } else if (type === 'restart') {
      if (!host) return json(403, { error: 'Tylko host może zacząć od nowa.' });
      state.phase='lobby'; state.round=0; state.turn=0; state.question=null; state.answer=''; state.votes={}; state.deadline=null; state.players.forEach(p=>p.score=0);
    } else return json(400, { error: 'Nieznana akcja.' });
    await saveRoom(roomCode, state);
    return json(200, { state: publicState(state) });
  } catch (e) { return json(500, { error: errorMessage(e) }); }
}
