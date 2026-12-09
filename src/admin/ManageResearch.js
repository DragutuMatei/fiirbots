import React, { useEffect, useState } from 'react';
import { setDoc } from 'firebase/firestore';
import { ARTICLE_CATEGORIES, DEFAULT_RESEARCH, fetchResearch, researchRef } from '../researchStore';
import ListEditor from './ListEditor';
import SectionVisibility from './SectionVisibility';

const ARTICLE_FIELDS = [
  { key: 'title', label: 'Titlu', wide: true },
  { key: 'authors', label: 'Autori' },
  { key: 'category', label: 'Categorie', options: ARTICLE_CATEGORIES },
  { key: 'venue', label: 'Revistă / conferință, volum, număr', wide: true },
  { key: 'year', label: 'An' },
  { key: 'url', label: 'Link (https://...)' },
];

const AWARD_FIELDS = [
  { key: 'edition', label: 'Ediție (ex. SCSS 2026)' },
  { key: 'award', label: 'Distincție' },
  { key: 'work', label: 'Lucrare (și autori)', wide: true },
];

function ManageResearch() {
  const [articles, setArticles] = useState(DEFAULT_RESEARCH.articles);
  const [awards, setAwards] = useState(DEFAULT_RESEARCH.awards);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetchResearch()
      .then((r) => {
        setArticles(r.articles);
        setAwards(r.awards);
      })
      .catch((error) => console.error('Eroare la preluarea publicațiilor:', error));
  }, []);

  const handleSave = async () => {
    setSaving(true);
    try {
      await setDoc(researchRef(), { articles, awards });
      alert('Secțiunea Cercetare a fost salvată.');
    } catch (error) {
      alert('Eroare la salvare: ' + error.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="bg-white p-6 sm:p-8 rounded-xl shadow-lg mb-12">
      <h3 className="text-xl sm:text-2xl font-bold text-navy mb-2">Cercetare și publicații</h3>
      <p className="text-gray-600 text-sm mb-6">
        Articolele apar grupate pe categorii, în ordinea de aici. Nu uita să actualizezi și statistica „articole științifice publicate”.
      </p>
      <SectionVisibility field="researchVisible" label="Afișează secțiunea Cercetare și publicații pe site" />
      <ListEditor
        title="Articole publicate"
        items={articles}
        setItems={setArticles}
        fields={ARTICLE_FIELDS}
        empty={{ title: '', authors: '', category: 'indexate', venue: '', year: '', url: '' }}
      />
      <ListEditor
        title="Lucrări studențești premiate"
        items={awards}
        setItems={setAwards}
        fields={AWARD_FIELDS}
        empty={{ edition: '', work: '', award: '' }}
      />
      <button onClick={handleSave} disabled={saving} className="bg-skyblue text-navy px-6 py-3 rounded-lg hover:bg-opacity-90 transition w-full sm:w-auto disabled:opacity-60">
        {saving ? 'Se salvează…' : 'Salvează secțiunea Cercetare'}
      </button>
    </div>
  );
}

export default ManageResearch;
