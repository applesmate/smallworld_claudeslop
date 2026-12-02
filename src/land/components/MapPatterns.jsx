// SVG fill patterns that give each terrain its texture. `prefix` keeps ids unique per map.
export function MapPatterns({ prefix }) {
  const id = (name) => `${prefix}-${name}`;
  return (
    <defs>
      <pattern id={id('farm')} width="16" height="16" patternUnits="userSpaceOnUse" patternTransform="rotate(28)"><path d="M0 4h16M0 12h16" stroke="#b89632" strokeWidth="2" opacity=".55" /></pattern>
      <pattern id={id('forest')} width="26" height="24" patternUnits="userSpaceOnUse"><path d="M7 4l6 10H1zM20 14l5 8H15z" fill="#2c6135" /><path d="M7 14v3M20 22v2" stroke="#4a3520" strokeWidth="2" /></pattern>
      <pattern id={id('hill')} width="30" height="18" patternUnits="userSpaceOnUse"><path d="M2 15q7-11 14 0M17 7q5-7 10 0" fill="none" stroke="#7e9a3a" strokeWidth="2.2" /></pattern>
      <pattern id={id('mount')} width="34" height="28" patternUnits="userSpaceOnUse"><path d="M2 25l10-17 10 17z" fill="#857868" /><path d="M12 8l4 6-4-2-4 2z" fill="#f1ece4" /><path d="M20 26l7-11 7 11z" fill="#8e8170" /></pattern>
      <pattern id={id('swamp')} width="22" height="18" patternUnits="userSpaceOnUse"><path d="M5 15v-7M8 15V6M11 15v-5" stroke="#3d5a48" strokeWidth="1.8" /><ellipse cx="17" cy="14" rx="4" ry="1.6" fill="#4f7f86" opacity=".8" /></pattern>
      <pattern id={id('sea')} width="36" height="16" patternUnits="userSpaceOnUse"><path d="M0 9q4.5-5 9 0t9 0 9 0 9 0" fill="none" stroke="#8fc2e6" strokeWidth="1.8" opacity=".7" /></pattern>
      <pattern id={id('lake')} width="28" height="14" patternUnits="userSpaceOnUse"><path d="M0 8q3.5-4 7 0t7 0 7 0 7 0" fill="none" stroke="#c4e3f5" strokeWidth="1.6" opacity=".75" /></pattern>
      <radialGradient id={id('vignette')} cx="50%" cy="50%" r="70%"><stop offset="60%" stopColor="#000" stopOpacity="0" /><stop offset="100%" stopColor="#000" stopOpacity=".28" /></radialGradient>
      <filter id={id('shadow')} x="-30%" y="-30%" width="160%" height="160%"><feDropShadow dx="0" dy="2" stdDeviation="1.6" floodOpacity=".45" /></filter>
    </defs>
  );
}
