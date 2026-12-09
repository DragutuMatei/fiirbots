import React from 'react';

const input = 'w-full p-2 border border-gray-300 rounded-lg text-sm';
const smallBtn = 'px-3 py-1 rounded-md text-sm font-medium transition';

// Editor simplu pentru o listă de obiecte cu câmpuri text.
export default function ListEditor({ title, items, setItems, fields, empty }) {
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
                f.textarea ? (
                  <textarea
                    key={f.key}
                    rows={f.rows || 4}
                    className={`${input} md:col-span-2`}
                    placeholder={f.label}
                    value={it[f.key] || ''}
                    onChange={(e) => update(i, f.key, e.target.value)}
                  />
                ) : f.options ? (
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
