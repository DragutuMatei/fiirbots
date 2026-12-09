import { useEffect, useState } from 'react';
import { doc, getDoc } from 'firebase/firestore';
import { db } from './firebase';

// Statisticile din secțiunile „Despre” și „Impact”: documentul settings/stats din Firestore
// (items = Despre, impact = Impact). Valorile implicite apar până se salvează altele din Admin.
export const DEFAULT_STATS = [
  { key: 'founded', value: '2023', label: 'anul înființării' },
  { key: 'members', value: '27', label: 'membri activi' },
  { key: 'projects', value: '30+', label: 'proiecte și roboți dezvoltați' },
  { key: 'awards', value: '30+', label: 'premii și mențiuni' },
  { key: 'competitions', value: '18', label: 'participări la competiții naționale și internaționale' },
  { key: 'articles', value: '12', label: 'articole științifice publicate' },
  { key: 'papers', value: '40+', label: 'lucrări prezentate la sesiuni științifice' },
  { key: 'events', value: '15+', label: 'evenimente de promovare și voluntariat' },
];

export const DEFAULT_IMPACT_STATS = [
  { key: 'articles', value: '12', label: 'articole științifice publicate în reviste și conferințe' },
  { key: 'papers', value: '40+', label: 'lucrări prezentate la SCSS și SDMC (2024–2026)' },
  { key: 'awards', value: '30+', label: 'premii și mențiuni, multe acordate de companii' },
  { key: 'phd', value: '2', label: 'doctoranzi formați în echipă' },
];

export const statsRef = () => doc(db, 'settings', 'stats');

// Păstrează ordinea și cheile implicite; completează din ce e salvat.
export const mergeStats = (defaults, saved) =>
  defaults.map((def) => {
    const found = (saved || []).find((s) => s && s.key === def.key);
    return found ? { ...def, value: found.value ?? def.value, label: found.label || def.label } : def;
  });

export async function fetchStats() {
  const snap = await getDoc(statsRef());
  const data = snap.exists() ? snap.data() : {};
  return {
    about: mergeStats(DEFAULT_STATS, data.items),
    impact: mergeStats(DEFAULT_IMPACT_STATS, data.impact),
  };
}

const DEFAULTS = { about: DEFAULT_STATS, impact: DEFAULT_IMPACT_STATS };

// group: 'about' sau 'impact'
export function useStats(group = 'about') {
  const [stats, setStats] = useState(DEFAULTS[group]);

  useEffect(() => {
    let active = true;
    fetchStats()
      .then((s) => active && setStats(s[group]))
      .catch((error) => console.error('Eroare la preluarea statisticilor:', error));
    return () => {
      active = false;
    };
  }, [group]);

  return stats;
}
