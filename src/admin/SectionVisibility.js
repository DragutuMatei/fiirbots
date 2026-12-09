import React, { useEffect, useState } from 'react';
import { setDoc } from 'firebase/firestore';
import { DEFAULT_SECTIONS, fetchSections, sectionsRef } from '../sectionsStore';
import Toggle from './Toggle';

// Comutator pentru vizibilitatea unei secțiuni (settings/sections); se salvează imediat.
function SectionVisibility({ field, label }) {
  const [value, setValue] = useState(DEFAULT_SECTIONS[field]);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    fetchSections()
      .then((s) => setValue(Boolean(s[field])))
      .catch((error) => console.error('Eroare la preluarea setărilor secțiunilor:', error));
  }, [field]);

  const change = async (next) => {
    setBusy(true);
    try {
      await setDoc(sectionsRef(), { [field]: next }, { merge: true });
      setValue(next);
    } catch (error) {
      alert('Eroare la salvare: ' + error.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="p-4 rounded-lg bg-gray-50 border border-gray-100 mb-6">
      <Toggle checked={Boolean(value)} onChange={change} disabled={busy} label={<strong>{label}</strong>} />
      <p className="text-xs text-gray-500 mt-2">
        {value ? 'Vizibilă pentru toată lumea.' : 'Ascunsă pentru public; o vezi pe site doar cât ești autentificat ca admin.'}
      </p>
    </div>
  );
}

export default SectionVisibility;
