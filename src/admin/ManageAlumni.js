import React, { useEffect, useState } from 'react';
import { setDoc } from 'firebase/firestore';
import { alumniRef, DEFAULT_ALUMNI, fetchAlumni } from '../alumniStore';
import ListEditor from './ListEditor';
import SectionVisibility from './SectionVisibility';

const FIELDS = [
  { key: 'name', label: 'Nume (titlul cardului)', wide: true },
  { key: 'text', label: 'Text', textarea: true, rows: 5 },
];

function ManageAlumni() {
  const [items, setItems] = useState(DEFAULT_ALUMNI);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetchAlumni()
      .then(setItems)
      .catch((error) => console.error('Eroare la preluarea listei „Unde au ajuns”:', error));
  }, []);

  const handleSave = async () => {
    setSaving(true);
    try {
      await setDoc(alumniRef(), { items: items.map((a) => ({ name: a.name.trim(), text: a.text.trim() })) });
      alert('Lista „Unde au ajuns membrii” a fost salvată.');
    } catch (error) {
      alert('Eroare la salvare: ' + error.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="bg-white p-6 sm:p-8 rounded-xl shadow-lg mb-12">
      <h3 className="text-xl sm:text-2xl font-bold text-navy mb-2">Unde au ajuns membrii</h3>
      <p className="text-gray-600 text-sm mb-6">
        Apar ca un carusel orizontal în secțiunea „Ce înseamnă FIIRBots pentru membri”, în ordinea de aici.
      </p>
      <SectionVisibility field="alumniVisible" label="Afișează „Unde au ajuns membrii echipei” pe site" />
      <ListEditor title="Persoane" items={items} setItems={setItems} fields={FIELDS} empty={{ name: '', text: '' }} />
      <button onClick={handleSave} disabled={saving} className="bg-skyblue text-navy px-6 py-3 rounded-lg hover:bg-opacity-90 transition w-full sm:w-auto disabled:opacity-60">
        {saving ? 'Se salvează…' : 'Salvează lista'}
      </button>
    </div>
  );
}

export default ManageAlumni;
