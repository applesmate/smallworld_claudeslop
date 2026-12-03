// The table: map with the turn tray pinned under it, and rulers / market / chronicle alongside.
import { useEffect, useMemo, useState } from 'react';
import { getMap } from '../land/mapCache.js';
import { forceId } from '../core/queries.js';
import * as turn from '../turn/actions.js';
import { MapView } from '../land/components/MapView.jsx';
import { describeRegion } from '../land/components/describeRegion.js';
import { TurnPanel } from '../turn/components/TurnPanel.jsx';
import { Market } from '../coins/components/Market.jsx';
import { PlayersList } from '../components/PlayersList.jsx';
import { Chronicle } from '../components/Chronicle.jsx';
import { GameHeader } from '../components/GameHeader.jsx';
import { EndOfGame } from '../components/EndOfGame.jsx';

export function GameScreen({ controller, mode, session, profiles, speed, onSpeed, onRules, onLeave, toast }) {
  const { game, act, undo, canUndo, canAct } = controller;
  const map = getMap(game);
  const [selected, setSelected] = useState(null);
  const [armed, setArmed] = useState(null);
  const clearSelection = () => setSelected(null);

  // A new turn or phase drops any selection or armed action.
  useEffect(() => { setSelected(null); setArmed(null); }, [game.cur, game.turn, game.phase]);
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') { setArmed(null); setSelected(null); }
      if ((e.ctrlKey || e.metaKey) && e.key === 'z') { e.preventDefault(); undo(); }
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [undo]);
  useEffect(() => {
    if (mode.announceTurns(game) && !game.over && !game.players[game.cur].bot) toast(`${game.players[game.cur].name}, your turn`);
  }, [game.cur, game.turn]); // eslint-disable-line react-hooks/exhaustive-deps

  const highlights = useMemo(() => (canAct ? turn.targets(game, armed) : {}), [game, armed, canAct]);
  const combo = game.combos[forceId(game)];
  const hand = combo ? combo.hand : 0;
  const describe = (r) => describeRegion(game, map, r, { canAct, armed });

  const onRegionClick = (r) => {
    if (!canAct) { setSelected((s) => (s === r ? null : r)); return; }
    if (turn.isConquering(game)) {
      if (armed) { if (act('special', armed, r) === true) setArmed(null); return; }
      const res = act('conquer', r);
      setSelected(res === 'NEED' ? r : null);
      return;
    }
    const mine = combo && game.regions[r].owner === combo.id;
    setSelected((s) => (mine && s !== r ? r : null));
  };

  const viewer = mode.viewer(game, session);
  const hasBots = game.players.some((p) => p.bot);
  return (
    <section className="game">
      <GameHeader game={game} modeLabel={mode.label(game, session)} speed={speed} onSpeed={onSpeed} hasBots={hasBots} onRules={onRules} onLeave={onLeave} />
      <div className="main">
        <div className="play">
          <div className="boardwrap">
            <MapView game={game} map={map} highlights={highlights} hand={hand} armed={armed} selected={selected}
              showCosts={canAct && !armed && turn.isConquering(game)} onRegionClick={onRegionClick} describe={describe} />
          </div>
          <TurnPanel game={game} map={map} isYou={mode.id === 'online' && canAct} canAct={canAct}
            selected={selected} armed={armed} setArmed={setArmed} clearSelection={clearSelection}
            act={act} undo={undo} canUndo={canUndo} regionInfo={selected != null ? describe(selected) : null}
            nameStyle={profiles.nameStyleFor(game.players[game.cur])}
            endOfGame={<EndOfGame game={game} recordFor={profiles.recordFor} nameStyleFor={profiles.nameStyleFor} gameId={profiles.gameId} myRecord={mode.id === 'online' ? profiles.myRecord : null} profileLabel={profiles.profileLabel} onNewGame={onLeave} />} />
        </div>
        <div className="side">
          <PlayersList game={game} viewer={viewer} revealCoins={mode.revealCoins(game)} showYou={mode.id === 'online'} recordFor={profiles.recordFor} nameStyleFor={profiles.nameStyleFor} />
          <Market game={game} canPick={canAct && game.phase === 'pick'} onPick={(i) => act('pick', i)} />
          <Chronicle log={game.log} />
        </div>
      </div>
    </section>
  );
}
