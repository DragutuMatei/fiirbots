import { useEffect, useState } from 'react';
import { doc, getDoc } from 'firebase/firestore';
import { db } from './firebase';

// Statisticile din secțiunea „Despre”: documentul settings/stats din Firestore.
// Valorile implicite sunt cele afișate până când se salvează altele din Admin.
export const DEFAULT_STATS = [
  { key: 'members', value: '40+', label: 'Membri activi' },
  { key: 'projects', value: '30+', label: 'Proiecte realizate' },
  { key: 'competitions', value: '20+', label: 'Participări la competiții' },
  { key: 'awards', value: '30+', label: 'Premii și mențiuni' },
];

export const statsRef = () => doc(db, 'settings', 'stats');

// Păstrează ordinea și cheile implicite; completează din ce e salvat.
export const mergeStats = (saved) =>
  DEFAULT_STATS.map((def) => {
    const found = (saved || []).find((s) => s && s.key === def.key);
    return found ? { ...def, value: found.value ?? def.value, label: found.label || def.label } : def;
  });

export async function fetchStats() {
  const snap = await getDoc(statsRef());
  return mergeStats(snap.exists() ? snap.data().items : null);
}

export function useStats() {
  const [stats, setStats] = useState(DEFAULT_STATS);

  useEffect(() => {
    let active = true;
    fetchStats()
      .then((s) => active && setStats(s))
      .catch((error) => console.error('Eroare la preluarea statisticilor:', error));
    return () => {
      active = false;
    };
  }, []);

  return stats;
}
