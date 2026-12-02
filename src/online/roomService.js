// Room codes, seats, bots in the lobby, starting a game and saving its state.
// Paths: rooms/CODE (room + game state) and rooms/CODE/seats/UID (one per joined player).
import { MAX_PLAYERS } from '../core/constants.js';
import { BOT_NAMES } from '../bots/names.js';

const CODE_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
export const normaliseCode = (raw) => String(raw || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
const safeId = (s) => String(s).replace(/[^A-Za-z0-9_-]/g, '_').slice(0, 80);
const roomPath = (code) => 'rooms/' + code;
const seatPath = (code, uid) => `rooms/${code}/seats/${safeId(uid)}`;

function newCode() {
  let code = '';
  for (let i = 0; i < 5; i++) code += CODE_ALPHABET[Math.floor(Math.random() * CODE_ALPHABET.length)];
  return code;
}

export async function createRoom(db, uid) {
  let code;
  for (let attempt = 0; attempt < 8; attempt++) {
    code = newCode();
    if (!(await db.doc(roomPath(code)).get())) break;
  }
  await db.doc(roomPath(code)).set({ code, host: uid, status: 'lobby', at: Date.now(), v: 0, state: '', bots: [] });
  return code;
}

/** Joins a room; returns the room document, or null if there is no such room. */
export async function joinRoom(db, code, uid, name, skin = 'classic') {
  const room = await db.doc(roomPath(code)).get();
  if (!room) return null;
  if (room.status === 'lobby') await db.doc(seatPath(code, uid)).set({ uid, name, skin, at: Date.now() });
  return room;
}

/** Updates your seat (e.g. a new token skin) while waiting in the lobby. */
export const updateSeat = (db, code, seat) => db.doc(seatPath(code, seat.uid)).set(seat);

/** The host's choice of map and expansions, saved on the room for everyone to see. */
export const setRoomOptions = (db, room, options) => db.doc(roomPath(room.code)).set({ ...room, options });

export const leaveSeat = (db, code, uid) => db.doc(seatPath(code, uid)).delete();

export function watchRoom(db, code, onRoom, onError) {
  return db.doc(roomPath(code)).onSnapshot((data) => onRoom(data || null), onError);
}
export function watchSeats(db, code, onSeats) {
  return db.collection(roomPath(code) + '/seats').onSnapshot((list) => onSeats((list || []).filter(Boolean).sort((a, b) => a.at - b.at)), () => {});
}

export const roomBots = (room) => (Array.isArray(room && room.bots) ? room.bots.filter((b) => b && ['easy', 'medium', 'hard'].includes(b.level)) : []);

/** Who will play: humans in join order (up to 6, leaving room for bots), then bots. */
export function lineup(room, seats) {
  const bots = roomBots(room);
  const humans = seats.slice(0, Math.max(1, MAX_PLAYERS - bots.length));
  return humans.map((s) => ({ uid: s.uid, name: String(s.name || 'Ruler').slice(0, 18), bot: null, skin: typeof s.skin === 'string' ? s.skin : 'classic' }))
    .concat(bots.slice(0, MAX_PLAYERS - humans.length).map((b) => ({ uid: b.id, name: String(b.name).slice(0, 18), bot: b.level })));
}

export function addBot(db, room, seats, level) {
  const taken = new Set(lineup(room, seats).map((x) => x.name));
  const name = BOT_NAMES.find((n) => !taken.has(n)) || 'Bot';
  const bots = roomBots(room).concat({ id: 'bot-' + Math.random().toString(36).slice(2, 9), name, level });
  return db.doc(roomPath(room.code)).set({ ...room, bots });
}
export const removeBot = (db, room, botId) => db.doc(roomPath(room.code)).set({ ...room, bots: roomBots(room).filter((b) => b.id !== botId) });

/** Writes the whole game state; only the player whose turn it is (or the host, for bots) does this. */
export function saveGame(db, room, g) {
  return db.doc(roomPath(room.code)).set({
    code: room.code, host: room.host, bots: roomBots(room), options: room.options || null,
    status: g.over ? 'over' : 'playing', at: Date.now(), v: g.v, state: JSON.stringify(g),
  });
}

export function readGame(room) {
  if (!room || !room.state) return null;
  try { return JSON.parse(room.state); } catch (e) { return null; }
}

/** Serialises writes so only one save is in flight and the newest state always wins. */
export function makeGameSaver(db, onError) {
  let writing = false, pending = null;
  const flush = async () => {
    if (writing || !pending) return;
    writing = true;
    const { room, g } = pending;
    pending = null;
    try { await saveGame(db, room, g); } catch (e) { if (onError) onError(e); }
    writing = false;
    flush();
  };
  return (room, g) => { pending = { room, g }; flush(); };
}
