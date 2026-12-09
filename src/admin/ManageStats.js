import React, { useEffect, useState } from 'react';
import { setDoc } from 'firebase/firestore';
import { DEFAULT_IMPACT_STATS, DEFAULT_STATS, fetchStats, statsRef } from '../statsStore';

const clean = (list) => list.map(({ key, value, label }) => ({ key, value: value.trim(), label: label.trim() }));

// counts: numărătorile din baza de date, afișate ca reper lângă unele statistici.
function ManageStats({ counts = {} }) {
  const [about, setAbout] = useState(DEFAULT_STATS);
  const [impact, setImpact] = useState(DEFAULT_IMPACT_STATS);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetchStats()
      .then((s) => {
        setAbout(s.about);
        setImpact(s.impact);
      })
      .catch((error) => console.error('Eroare la preluarea statisticilor:', error));
  }, []);

  const updater = (setter) => (key, field, value) =>
    setter((prev) => prev.map((s) => (s.key === key ? { ...s, [field]: value } : s)));

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await setDoc(statsRef(), { items: clean(about), impact: clean(impact) });
      alert('Statisticile au fost salvate.');
    } catch (error) {
      alert('Eroare la salvare: ' + error.message);
    } finally {
      setSaving(false);
    }
  };

  const hints = {
    members: counts.members != null && `${counts.members} persoane vizibile pe pagina Echipă (cu coordonatorii)`,
    projects: counts.projects != null && `${counts.projects} proiecte pe site`,
    competitions: counts.competitions != null && `${counts.competitions} intrări la Competiții (o ediție poate avea mai multe)`,
  };

  const input = 'w-full p-3 border border-gray-300 rounded-lg';

  const renderList = (list, update) =>
    list.map((s) => (
      <div key={s.key} className="p-4 rounded-lg bg-gray-50 border border-gray-100">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <input className={input} value={s.value} onChange={(e) => update(s.key, 'value', e.target.value)} placeholder="Valoare" required />
          <input className={`${input} sm:col-span-2`} value={s.label} onChange={(e) => update(s.key, 'label', e.target.value)} placeholder="Etichetă" required />
        </div>
        {hints[s.key] && <p className="text-xs text-gray-500 mt-2">Reper: {hints[s.key]}</p>}
      </div>
    ));

  return (
    <div className="bg-white p-6 sm:p-8 rounded-xl shadow-lg mb-12">
      <h3 className="text-xl sm:text-2xl font-bold text-navy mb-2">Statistici</h3>
      <p className="text-gray-600 text-sm mb-6">
        Valoarea apare mare pe site (ex. „27” sau „30+”), iar eticheta dedesubt.
      </p>
      <form onSubmit={handleSave} className="space-y-4">
        <h4 className="font-semibold text-navy">Secțiunea Despre</h4>
        {renderList(about, updater(setAbout))}
        <h4 className="font-semibold text-navy pt-4">Secțiunea Impact</h4>
        {renderList(impact, updater(setImpact))}
        <button type="submit" disabled={saving} className="bg-skyblue text-navy px-6 py-3 rounded-lg hover:bg-opacity-90 transition w-full sm:w-auto disabled:opacity-60">
          {saving ? 'Se salvează…' : 'Salvează statisticile'}
        </button>
      </form>
    </div>
  );
}

export default ManageStats;
