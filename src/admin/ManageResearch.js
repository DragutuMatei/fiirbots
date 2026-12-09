import React, { useEffect, useState } from 'react';
import { setDoc } from 'firebase/firestore';
import { ARTICLE_CATEGORIES, DEFAULT_RESEARCH, fetchResearch, researchRef } from '../researchStore';

const input = 'w-full p-2 border border-gray-300 rounded-lg text-sm';
const smallBtn = 'px-3 py-1 rounded-md text-sm font-medium transition';

// Editor simplu pentru o listă de obiecte cu câmpuri text.
function ListEditor({ title, items, setItems, fields, empty }) {
  const update = (i, key, value) => setItems(items.map((it, j) => (j === i ? { ...it, [key]: value } : it)));
  const move = (i, dir) => {
    const j = i + dir;
    if (j < 0 || j >= items.length) return;
    const next = [...items];
    [next[i], next[j]] = [next[j], next[i]];
    setItems(next);
  };
  const remove = (i) => {
    if (window.confirm('Ștergi acest rând din listă? (Se aplică doar după „Salvează”.)')) {
      setItems(items.filter((_, j) => j !== i));
    }
  };

  return (
    <div className="mb-8">
      <h4 className="font-semibold text-navy mb-3">
        {title} <span className="text-gray-500 font-normal">({items.length})</span>
      </h4>
      <div className="space-y-3">
        {items.map((it, i) => (
          <div key={i} className="p-4 rounded-lg bg-gray-50 border border-gray-100">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
              {fields.map((f) =>
                f.options ? (
                  <select key={f.key} className={input} value={it[f.key] || f.options[0].key} onChange={(e) => update(i, f.key, e.target.value)}>
                    {f.options.map((o) => (
                      <option key={o.key} value={o.key}>{o.label}</option>
                    ))}
                  </select>
                ) : (
                  <input
                    key={f.key}
                    className={`${input} ${f.wide ? 'md:col-span-2' : ''}`}
                    placeholder={f.label}
                    value={it[f.key] || ''}
                    onChange={(e) => update(i, f.key, e.target.value)}
                  />
                )
              )}
            </div>
            <div className="flex gap-2 mt-3 justify-end">
              <button type="button" onClick={() => move(i, -1)} className={`${smallBtn} bg-gray-200 hover:bg-gray-300`}>↑</button>
              <button type="button" onClick={() => move(i, 1)} className={`${smallBtn} bg-gray-200 hover:bg-gray-300`}>↓</button>
              <button type="button" onClick={() => remove(i)} className={`${smallBtn} bg-red-500 text-white hover:bg-red-600`}>Șterge</button>
            </div>
          </div>
        ))}
      </div>
      <button type="button" onClick={() => setItems([{ ...empty }, ...items])} className={`${smallBtn} mt-3 bg-green-600 text-white hover:bg-green-700`}>
        + Adaugă la început
      </button>
    </div>
  );
}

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
