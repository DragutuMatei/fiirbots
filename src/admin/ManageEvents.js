import React, { useEffect, useState } from 'react';
import { addDoc, deleteDoc, doc, serverTimestamp, setDoc, updateDoc } from 'firebase/firestore';
import { db } from '../firebase';
import {
  DEFAULT_EVENTS_SETTINGS,
  EVENT_CATEGORIES,
  eventCategory,
  eventSeries,
  eventsCollection,
  eventsSettingsRef,
  eventYear,
  fetchEvents,
  fetchEventsSettings,
  isEventHidden,
} from '../eventsStore';
import seedEvents from '../data/events';

const EMPTY_FORM = {
  name: '',
  category: 'eveniment',
  series: '',
  date: '',
  sortDate: '',
  location: '',
  description: '',
  highlights: '',
  imageUrl: '',
  hidden: false,
};

const CATEGORY_HINTS = {
  eveniment: 'Apar pe ani, fiecare cu cartea lui. Pune aici doar evenimentele care au poză.',
  anual: 'Edițiile cu aceeași serie apar împreună, într-o singură carte, cu poza celei mai recente ediții care are poză.',
  promovare:
    'Apar într-un singur bloc: primele 4 evenimente cu poză dau imaginile, iar toate apar în lista de lângă (care derulează dacă sunt multe).',
};

const uploadImageToCloudinary = async (file) => {
  const formData = new FormData();
  formData.append('file', file);
  formData.append('upload_preset', 'fiirbots_website');
  const response = await fetch('https://api.cloudinary.com/v1_1/dcndk7eiv/image/upload', {
    method: 'POST',
    body: formData,
  });
  const data = await response.json();
  if (!response.ok) throw new Error(data.error?.message || 'Eroare la încărcare');
  return data.secure_url;
};

function Toggle({ checked, onChange, label, disabled }) {
  return (
    <label className={`inline-flex items-center gap-3 ${disabled ? 'opacity-50' : 'cursor-pointer'}`}>
      <span className="relative inline-block w-11 h-6">
        <input
          type="checkbox"
          className="sr-only peer"
          checked={checked}
          disabled={disabled}
          onChange={(e) => onChange(e.target.checked)}
        />
        <span className="absolute inset-0 rounded-full bg-gray-300 peer-checked:bg-green-500 transition"></span>
        <span className="absolute left-1 top-1 w-4 h-4 rounded-full bg-white shadow transition peer-checked:translate-x-5"></span>
      </span>
      {label && <span className="text-gray-800">{label}</span>}
    </label>
  );
}

function ManageEvents() {
  const [events, setEvents] = useState([]);
  const [settings, setSettings] = useState(DEFAULT_EVENTS_SETTINGS);
  const [loaded, setLoaded] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const [editingId, setEditingId] = useState(null);
  const [imageFile, setImageFile] = useState(null);
  const [busy, setBusy] = useState(false);

  const load = async () => {
    try {
      const [eventList, eventSettings] = await Promise.all([fetchEvents(), fetchEventsSettings()]);
      setEvents(eventList);
      setSettings(eventSettings);
    } catch (error) {
      console.error('Eroare la preluarea evenimentelor:', error);
      alert('Eroare la preluarea evenimentelor: ' + error.message);
    } finally {
      setLoaded(true);
    }
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const saveSettings = async (patch) => {
    const next = { ...settings, ...patch };
    setSettings(next);
    try {
      await setDoc(eventsSettingsRef(), next, { merge: true });
    } catch (error) {
      alert('Eroare la salvarea setărilor: ' + error.message);
      load();
    }
  };

  const toggleYear = (year, visible) => {
    const hiddenYears = new Set(settings.hiddenYears || []);
    if (visible) hiddenYears.delete(year);
    else hiddenYears.add(year);
    saveSettings({ hiddenYears: [...hiddenYears].sort() });
  };

  const toggleEvent = async (event, visible) => {
    setEvents((list) => list.map((e) => (e.id === event.id ? { ...e, hidden: !visible } : e)));
    try {
      await updateDoc(doc(db, 'events', event.id), { hidden: !visible });
    } catch (error) {
      alert('Eroare la actualizare: ' + error.message);
      load();
    }
  };

  const startEdit = (event) => {
    setEditingId(event.id);
    setImageFile(null);
    setForm({
      name: event.name || '',
      category: eventCategory(event),
      series: event.series || '',
      date: event.date || '',
      sortDate: event.sortDate || '',
      location: event.location || '',
      description: event.description || '',
      highlights: (event.highlights || []).join(', '),
      imageUrl: event.imageUrl || '',
      hidden: Boolean(event.hidden),
    });
    document.getElementById('admin-evenimente-form')?.scrollIntoView({ behavior: 'smooth' });
  };

  const resetForm = () => {
    setEditingId(null);
    setImageFile(null);
    setForm(EMPTY_FORM);
  };

  const startNew = (category) => {
    setEditingId(null);
    setImageFile(null);
    setForm({ ...EMPTY_FORM, category });
    document.getElementById('admin-evenimente-form')?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      const imageUrl = imageFile ? await uploadImageToCloudinary(imageFile) : form.imageUrl.trim();
      const data = {
        name: form.name.trim(),
        category: form.category,
        series: form.category === 'anual' ? form.series.trim() || form.name.trim() : '',
        date: form.date.trim(),
        sortDate: form.sortDate,
        location: form.location.trim(),
        description: form.description.trim(),
        highlights: form.highlights
          .split(',')
          .map((t) => t.trim())
          .filter(Boolean),
        imageUrl,
        hidden: form.hidden,
      };
      if (editingId) {
        await updateDoc(doc(db, 'events', editingId), data);
        alert('Eveniment actualizat cu succes!');
      } else {
        await addDoc(eventsCollection(), { ...data, createdAt: serverTimestamp() });
        alert('Eveniment adăugat cu succes!');
      }
      resetForm();
      load();
    } catch (error) {
      alert('Eroare: ' + error.message);
    } finally {
      setBusy(false);
    }
  };

  const handleDelete = async (event) => {
    if (!window.confirm(`Ștergi evenimentul „${event.name}”?`)) return;
    try {
      await deleteDoc(doc(db, 'events', event.id));
      if (editingId === event.id) resetForm();
      load();
    } catch (error) {
      alert('Eroare la ștergere: ' + error.message);
    }
  };

  const importSeed = async () => {
    if (!window.confirm(`Import ${seedEvents.length} evenimente inițiale în baza de date?`)) return;
    setBusy(true);
    try {
      for (const event of seedEvents) {
        await addDoc(eventsCollection(), { hidden: false, ...event, createdAt: serverTimestamp() });
      }
      await setDoc(eventsSettingsRef(), settings, { merge: true });
      alert('Evenimentele au fost importate. Secțiunea rămâne ascunsă până o activezi.');
      load();
    } catch (error) {
      alert('Eroare la import: ' + error.message);
    } finally {
      setBusy(false);
    }
  };

  const years = [...new Set(events.map(eventYear).filter(Boolean))].sort((a, b) => b - a);
  const seriesNames = [...new Set(events.filter((e) => eventCategory(e) === 'anual').map(eventSeries))].sort();
  const publicCount = settings.sectionVisible ? events.filter((e) => !isEventHidden(e, settings)).length : 0;
  const input = 'w-full p-3 border border-gray-300 rounded-lg';

  return (
    <div id="admin-evenimente" className="mb-12">
      {/* VIZIBILITATE */}
      <div className="bg-white p-6 sm:p-8 rounded-xl shadow-lg mb-12">
        <h3 className="text-xl sm:text-2xl font-bold text-navy mb-2">Evenimente – vizibilitate pe site</h3>
        <p className="text-gray-600 text-sm mb-6">
          Ce e ascuns nu apare publicului, dar îl vezi în continuare pe pagina principală cât timp ești autentificat
          ca admin, marcat cu „Ascuns pentru public”. Acum publicul vede{' '}
          <strong>{settings.sectionVisible ? `${publicCount} evenimente` : 'nimic (secțiune ascunsă)'}</strong>.
        </p>

        <div className="p-4 rounded-lg bg-gray-50 border border-gray-100 mb-6">
          <Toggle
            checked={Boolean(settings.sectionVisible)}
            onChange={(v) => saveSettings({ sectionVisible: v })}
            label={<strong>Afișează secțiunea Evenimente pe site</strong>}
          />
        </div>

        {years.length > 0 && (
          <div className="flex flex-wrap gap-6">
            {years.map((year) => (
              <Toggle
                key={year}
                checked={!(settings.hiddenYears || []).includes(year)}
                onChange={(v) => toggleYear(year, v)}
                label={`Anul ${year}`}
                disabled={!settings.sectionVisible}
              />
            ))}
          </div>
        )}
      </div>

      {/* ADAUGĂ / EDITEAZĂ */}
      <div id="admin-evenimente-form" className="bg-white p-6 sm:p-8 rounded-xl shadow-lg mb-12 scroll-mt-24">
        <h3 className="text-xl sm:text-2xl font-bold text-navy mb-6">
          {editingId ? 'Editează Eveniment' : 'Adaugă Eveniment'}
        </h3>
        <form onSubmit={handleSubmit} className="space-y-4">
          <input type="text" placeholder="Nume eveniment" className={input} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <select className={input} value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
                {EVENT_CATEGORIES.map((c) => (
                  <option key={c.key} value={c.key}>{c.label}</option>
                ))}
              </select>
              <span className="text-xs text-gray-500">Unde apare pe site</span>
            </div>
            {form.category === 'anual' && (
              <div>
                <input type="text" list="event-series" placeholder="Serie (ex. Polifest)" className={input} value={form.series} onChange={(e) => setForm({ ...form, series: e.target.value })} required />
                <datalist id="event-series">
                  {seriesNames.map((s) => (
                    <option key={s} value={s} />
                  ))}
                </datalist>
                <span className="text-xs text-gray-500">Edițiile cu aceeași serie apar împreună, într-o singură carte</span>
              </div>
            )}
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <input type="text" placeholder="Data afișată (ex. 3-5 aprilie 2025)" className={input} value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} />
            <div>
              <input type="date" className={input} value={form.sortDate} onChange={(e) => setForm({ ...form, sortDate: e.target.value })} required />
              <span className="text-xs text-gray-500">Data pentru ordonare (anul se ia de aici)</span>
            </div>
          </div>
          <input type="text" placeholder="Locație" className={input} value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} />
          <textarea placeholder="Descriere" className={`${input} h-28`} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} required></textarea>
          <input type="text" placeholder="Etichete / roboți prezentați (separate prin virgulă)" className={input} value={form.highlights} onChange={(e) => setForm({ ...form, highlights: e.target.value })} />

          <div className="w-full p-3 border border-gray-300 rounded-lg bg-gray-50 space-y-2">
            <label className="text-sm text-gray-600 block">Fotografie (Cloudinary) – încarcă un fișier sau lipește un link</label>
            <input type="file" accept="image/*" onChange={(e) => setImageFile(e.target.files[0])} />
            <input type="url" placeholder="sau link imagine (https://...)" className={input} value={form.imageUrl} onChange={(e) => setForm({ ...form, imageUrl: e.target.value })} disabled={Boolean(imageFile)} />
            {form.imageUrl && !imageFile && <img src={form.imageUrl} alt="" className="h-24 rounded object-cover" />}
          </div>

          <Toggle checked={!form.hidden} onChange={(v) => setForm({ ...form, hidden: !v })} label="Vizibil pentru public (când secțiunea e activă)" />

          <div className="flex flex-col sm:flex-row gap-4">
            <button type="submit" disabled={busy} className={`bg-skyblue text-navy font-bold px-6 py-3 rounded-lg transition w-full sm:w-auto ${busy ? 'opacity-50' : 'hover:bg-opacity-90'}`}>
              {busy ? 'Se salvează...' : editingId ? 'Salvează modificările' : 'Adaugă Eveniment'}
            </button>
            {editingId && (
              <button type="button" onClick={resetForm} className="bg-gray-300 text-gray-800 px-6 py-3 rounded-lg hover:bg-gray-400 transition w-full sm:w-auto">
                Renunță
              </button>
            )}
          </div>
        </form>
      </div>

      {/* LISTĂ */}
      <div className="bg-white p-6 sm:p-8 rounded-xl shadow-lg">
        <h3 className="text-xl sm:text-2xl font-bold text-navy mb-6">Evenimente Existente</h3>

        {loaded && events.length === 0 && (
          <div className="p-4 rounded-lg bg-gray-50 border border-gray-200 text-gray-700">
            <p className="mb-4">Nu există încă evenimente în baza de date.</p>
            <button onClick={importSeed} disabled={busy} className="bg-green-600 text-white px-6 py-3 rounded-lg hover:bg-green-700 transition shadow-md">
              Importă evenimentele inițiale ({seedEvents.length})
            </button>
          </div>
        )}

        {EVENT_CATEGORIES.map((category) => {
          const items = events.filter((event) => eventCategory(event) === category.key);
          if (loaded && events.length > 0 && items.length === 0 && category.key !== 'promovare') return null;
          return (
            <div key={category.key} className="mb-10 last:mb-0">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-2">
                <h4 className="text-lg font-bold text-purple mb-0">
                  {category.label} <span className="text-gray-400 font-normal">({items.length})</span>
                </h4>
                <button
                  type="button"
                  onClick={() => startNew(category.key)}
                  className="bg-skyblue text-navy text-sm font-medium px-4 py-2 rounded-md hover:bg-opacity-90 transition"
                >
                  + Adaugă în această categorie
                </button>
              </div>
              <p className="text-xs text-gray-500 mb-4">{CATEGORY_HINTS[category.key]}</p>
              <ul className="space-y-4">
                {items.map((event) => (
                  <li key={event.id} className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4 p-4 bg-gray-50 border border-gray-100 rounded-lg hover:shadow-md transition">
                    <div className="flex items-center gap-4">
                      {event.imageUrl ? (
                        <img src={event.imageUrl} alt="" className="w-20 h-14 rounded object-cover shrink-0" />
                      ) : (
                        <div className="w-20 h-14 rounded bg-gradient-to-br from-navy to-purple shrink-0 flex items-center justify-center text-cream text-xs">fără poză</div>
                      )}
                      <div>
                        <div className="font-semibold text-gray-800 text-lg">{event.name}</div>
                        <div className="text-sm text-gray-500">{event.date || event.sortDate}</div>
                        {category.key === 'anual' && (
                          <div className="text-xs text-purple font-medium">Serie: {eventSeries(event)}</div>
                        )}
                      </div>
                    </div>
                    <div className="flex flex-wrap w-full lg:w-auto gap-3 justify-end items-center">
                      <Toggle checked={!event.hidden} onChange={(v) => toggleEvent(event, v)} label="Vizibil" />
                      <button onClick={() => startEdit(event)} className="bg-yellow-500 text-white px-5 py-2 rounded-md font-medium hover:bg-yellow-600 transition">Editează</button>
                      <button onClick={() => handleDelete(event)} className="bg-red-500 text-white px-5 py-2 rounded-md font-medium hover:bg-red-600 transition">Șterge</button>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default ManageEvents;
