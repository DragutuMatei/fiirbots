// Grupele din secțiunea Echipa, în ordinea în care apar pe site.
export const MEMBER_GROUPS = [
  { key: 'coordonator', label: 'Coordonator' },
  { key: 'mentor', label: 'Peer mentor' },
  { key: 'membru', label: 'Membru' },
];

// Membrii vechi nu au câmpul „group”: coordonatorii se recunosc după rol.
export const memberGroup = (m) => {
  if (MEMBER_GROUPS.some((g) => g.key === m.group)) return m.group;
  return /coordonator/i.test(m.role || '') ? 'coordonator' : 'membru';
};

const groupIndex = (m) => MEMBER_GROUPS.findIndex((g) => g.key === memberGroup(m));

// Pe grupe, apoi după „order” (dacă e setat), apoi alfabetic după nume.
export const sortMembers = (list) =>
  [...list].sort((a, b) => {
    const g = groupIndex(a) - groupIndex(b);
    if (g !== 0) return g;
    const oa = a.order ?? 999;
    const ob = b.order ?? 999;
    if (oa !== ob) return oa - ob;
    return (a.name || '').localeCompare(b.name || '', 'ro');
  });
