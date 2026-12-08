import React, { useEffect, useState } from 'react';
import { setDoc } from 'firebase/firestore';
import { DEFAULT_STATS, fetchStats, statsRef } from '../statsStore';

// counts: numărătorile din baza de date, afișate ca reper lângă fiecare statistică.
function ManageStats({ counts = {} }) {
  const [stats, setStats] = useState(DEFAULT_STATS);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetchStats()
      .then(setStats)
      .catch((error) => console.error('Eroare la preluarea statisticilor:', error));
  }, []);

  const update = (key, field, value) =>
    setStats((prev) => prev.map((s) => (s.key === key ? { ...s, [field]: value } : s)));

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const items = stats.map(({ key, value, label }) => ({ key, value: value.trim(), label: label.trim() }));
      await setDoc(statsRef(), { items });
      alert('Statisticile au fost salvate.');
    } catch (error) {
      alert('Eroare la salvare: ' + error.message);
    } finally {
      setSaving(false);
    }
  };

  const hints = {
    members: counts.members != null && `${counts.members} membri pe pagina Echipă`,
    projects: counts.projects != null && `${counts.projects} proiecte pe site`,
    competitions: counts.competitions != null && `${counts.competitions} intrări la Competiții`,
    awards: 'numără premiile și mențiunile din rezultatele competițiilor',
  };

  const input = 'w-full p-3 border border-gray-300 rounded-lg';

  return (
    <div className="bg-white p-6 sm:p-8 rounded-xl shadow-lg mb-12">
      <h3 className="text-xl sm:text-2xl font-bold text-navy mb-2">Statistici (secțiunea Despre)</h3>
      <p className="text-gray-600 text-sm mb-6">
        Valoarea apare mare pe site (ex. „40+” sau „31”), iar eticheta dedesubt. Sub fiecare e un reper din baza de date.
      </p>
      <form onSubmit={handleSave} className="space-y-4">
        {stats.map((s) => (
          <div key={s.key} className="p-4 rounded-lg bg-gray-50 border border-gray-100">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <input className={input} value={s.value} onChange={(e) => update(s.key, 'value', e.target.value)} placeholder="Valoare" required />
              <input className={`${input} sm:col-span-2`} value={s.label} onChange={(e) => update(s.key, 'label', e.target.value)} placeholder="Etichetă" required />
            </div>
            {hints[s.key] && <p className="text-xs text-gray-500 mt-2">Reper: {hints[s.key]}</p>}
          </div>
        ))}
        <button type="submit" disabled={saving} className="bg-skyblue text-navy px-6 py-3 rounded-lg hover:bg-opacity-90 transition w-full sm:w-auto disabled:opacity-60">
          {saving ? 'Se salvează…' : 'Salvează statisticile'}
        </button>
      </form>
    </div>
  );
}

export default ManageStats;
