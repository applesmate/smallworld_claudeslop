// Holds the game state for React. Rules functions change state in place, so every action
// runs on a copy; the copy replaces the state only if the action succeeded.
import { useCallback, useRef, useState } from 'react';
import * as turn from '../turn/actions.js';
import { botStep } from '../bots/index.js';

const ACTIONS = {
  pick: turn.pick,
  startConquest: turn.startConquest,
  abandon: turn.abandon,
  conquer: turn.conquer,
  finalConquest: turn.finalConquest,
  finishConquest: turn.finishConquest,
  adjustTokens: turn.adjustTokens,
  spreadTokens: turn.spreadTokens,
  decline: turn.decline,
  endTurn: turn.endTurn,
  endDeclineConquest: turn.endDeclineConquest,
  special: turn.runSpecialAction,
};

export function useGame({ mode, session, onCommit, onMessage }) {
  const [game, setGameState] = useState(null);
  const [undoStack, setUndoStack] = useState([]);
  const ref = useRef({ game: null, mode, session, onCommit, onMessage });
  Object.assign(ref.current, { mode, session, onCommit, onMessage });

  const set = useCallback((g) => { ref.current.game = g; setGameState(g); }, []);
  const canActNow = () => { const { game: g, mode: m, session: s } = ref.current; return !!g && m.canAct(g, s); };
  const drivesBotsNow = () => { const { game: g, mode: m, session: s } = ref.current; return !!g && m.drivesBots(g, s); };

  const commit = useCallback((next, previous, keepUndo) => {
    next.v = (previous ? previous.v : 0) + 1;
    const turnChanged = !previous || next.cur !== previous.cur || next.turn !== previous.turn || next.over;
    setUndoStack((stack) => (keepUndo && !turnChanged ? [...stack, previous] : []));
    set(next);
    if (ref.current.onCommit) ref.current.onCommit(next);
  }, [set]);

  /** Runs a player action by name. Returns true, 'NEED' (not enough tokens) or a message. */
  const act = useCallback((name, ...args) => {
    const current = ref.current.game;
    if (!current || !canActNow()) return false;
    const random = name === 'finalConquest' || (name === 'special' && turn.isRandomAction(current, args[0]));
    const draft = structuredClone(current);
    const res = ACTIONS[name](draft, ...args);
    if (res === true) commit(draft, current, !random);
    else if (res && res !== 'NEED' && ref.current.onMessage) ref.current.onMessage(res);
    return res;
  }, [commit]);

  const undo = useCallback(() => {
    setUndoStack((stack) => {
      if (!stack.length || !canActNow()) return stack;
      const restored = structuredClone(stack[stack.length - 1]);
      const current = ref.current.game;
      restored.v = current.v + 1;
      set(restored);
      if (ref.current.onCommit) ref.current.onCommit(restored);
      return stack.slice(0, -1);
    });
  }, [set]);

  /** One bot decision, if this device runs the current bot. */
  const stepBot = useCallback(() => {
    const current = ref.current.game;
    if (!current || !drivesBotsNow()) return true;
    const draft = structuredClone(current);
    if (!botStep(draft)) return false;
    commit(draft, current, false);
    return true;
  }, [commit]);

  /** Accept a state from the room service, unless this device is mid-turn with newer state. */
  const load = useCallback((g) => {
    const current = ref.current.game;
    const driving = current && (canActNow() || drivesBotsNow());
    if (!current || g.seed !== current.seed || g.v > current.v || (!driving && g.v !== current.v)) {
      if (!current || g.cur !== current.cur || g.turn !== current.turn) setUndoStack([]);
      set(g);
    }
  }, [set]);

  const start = useCallback((g) => { setUndoStack([]); set(g); }, [set]);
  const clear = useCallback(() => { setUndoStack([]); set(null); }, [set]);

  const canAct = !!game && mode.canAct(game, session);
  return {
    game, act, undo, stepBot, load, start, clear, canAct,
    canUndo: canAct && undoStack.length > 0,
    drivesBots: !!game && mode.drivesBots(game, session),
  };
}
