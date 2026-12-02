// Pass-and-play / vs-bots setup: 2–6 seats, each a human or an easy, medium or hard bot.
import { useState } from 'react';
import { PLAYER_COLORS, MIN_PLAYERS, MAX_PLAYERS } from '../../core/constants.js';
import { BOT_NAMES, BOT_LEVELS } from '../../bots/names.js';

const SEAT_TYPES = [['human', 'Human'], ...Object.entries(BOT_LEVELS)];
const defaultSeat = (i, firstName) => ({ name: (i === 0 && firstName) || `Player ${i + 1}`, type: 'human' });

export function LocalSetup({ firstName, onStart }) {
  const [seats, setSeats] = useState(() => [0, 1, 2].map((i) => defaultSeat(i, firstName)));
  const resize = (n) => setSeats((s) => Array.from({ length: n }, (_, i) => s[i] || defaultSeat(i)));
  const update = (i, patch) => setSeats((s) => s.map((seat, k) => (k === i ? { ...seat, ...patch } : seat)));
  const changeType = (i, type) => {
    const seat = seats[i], used = new Set(seats.map((x) => x.name));
    let name = seat.name;
    if (type !== 'human' && /^Player \d+$/.test(name)) name = BOT_NAMES.find((n) => !used.has(n)) || name;
    if (type === 'human' && BOT_NAMES.includes(name)) name = `Player ${i + 1}`;
    update(i, { type, name });
  };
  const start = () => onStart(seats.map((s, i) => ({ uid: 'local' + i, name: (s.name.trim() || `Player ${i + 1}`).slice(0, 18), bot: s.type === 'human' ? null : s.type })));

  return (
    <>
      <div className="row">
        <select aria-label="Number of players" value={seats.length} onChange={(e) => resize(Number(e.target.value))}>
          {Array.from({ length: MAX_PLAYERS - MIN_PLAYERS + 1 }, (_, k) => k + MIN_PLAYERS).map((n) => <option key={n} value={n}>{n} players</option>)}
        </select>
        <button onClick={start}>Start local game</button>
      </div>
      <div className="seats-setup">
        {seats.map((seat, i) => (
          <div className="lrow" key={i}>
            <input aria-label={`Player ${i + 1} name`} maxLength={18} value={seat.name} style={{ borderLeft: `6px solid ${PLAYER_COLORS[i]}` }} onChange={(e) => update(i, { name: e.target.value })} />
            <select aria-label={`Player ${i + 1} type`} value={seat.type} onChange={(e) => changeType(i, e.target.value)}>
              {SEAT_TYPES.map(([value, label]) => <option key={value} value={value}>{label}</option>)}
            </select>
          </div>
        ))}
      </div>
    </>
  );
}
