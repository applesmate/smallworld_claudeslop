import { useState } from 'react';
import { Modal } from './Modal.jsx';
import { RulesReference } from './RulesReference.jsx';
import { RaceReference } from '../races/components/RaceReference.jsx';
import { PowerReference } from '../powers/components/PowerReference.jsx';
import { LandLegend } from '../land/components/LandLegend.jsx';
import { XpReference } from '../xp/components/XpReference.jsx';

const TABS = [['rules', 'Rules'], ['races', '14 races'], ['powers', '20 powers'], ['land', 'Map legend'], ['xp', 'XP & levels']];

export function ReferenceModal({ onClose, profileLabel }) {
  const [tab, setTab] = useState('rules');
  return (
    <Modal title="How to play" onClose={onClose}>
      <div className="tabs" role="tablist">
        {TABS.map(([id, label]) => <button key={id} role="tab" aria-selected={tab === id} className={'sm' + (tab === id ? ' on' : '')} onClick={() => setTab(id)}>{label}</button>)}
      </div>
      {tab === 'rules' && <RulesReference />}
      {tab === 'races' && <RaceReference />}
      {tab === 'powers' && <PowerReference />}
      {tab === 'land' && <LandLegend />}
      {tab === 'xp' && <XpReference profileLabel={profileLabel} />}
    </Modal>
  );
}
