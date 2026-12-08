import { useEffect, useState } from 'react';
import { collection, doc, getDoc, getDocs } from 'firebase/firestore';
import { db } from './firebase';

// Setările secțiunii Evenimente: documentul settings/events din Firestore.
// Implicit secțiunea este ascunsă pentru public (o văd doar adminii).
export const DEFAULT_EVENTS_SETTINGS = { sectionVisible: false, hiddenYears: [] };

export const eventsSettingsRef = () => doc(db, 'settings', 'events');
export const eventsCollection = () => collection(db, 'events');

// Categorii: evenimente punctuale, evenimente anuale (grupate pe serie, ex. „Polifest”)
// și alte evenimente de promovare (afișate compact, într-un singur bloc).
export const EVENT_CATEGORIES = [
  { key: 'eveniment', label: 'Evenimente' },
  { key: 'anual', label: 'Evenimente anuale' },
  { key: 'promovare', label: 'Alte evenimente de promovare' },
];

export const eventCategory = (event) =>
  EVENT_CATEGORIES.some((c) => c.key === event.category) ? event.category : 'eveniment';

export const eventSeries = (event) => (event.series || event.name || '').trim();

export const eventYear = (event) => {
  const year = parseInt(String(event.sortDate || '').slice(0, 4), 10);
  return Number.isNaN(year) ? null : year;
};

export const sortEvents = (events) =>
  [...events].sort((a, b) => String(b.sortDate || '').localeCompare(String(a.sortDate || '')));

export const isEventHidden = (event, settings) =>
  Boolean(event.hidden) || (settings.hiddenYears || []).includes(eventYear(event));

export async function fetchEventsSettings() {
  const snap = await getDoc(eventsSettingsRef());
  return snap.exists() ? { ...DEFAULT_EVENTS_SETTINGS, ...snap.data() } : DEFAULT_EVENTS_SETTINGS;
}

export async function fetchEvents() {
  const snap = await getDocs(eventsCollection());
  return sortEvents(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
}

export function useEventsSettings() {
  const [settings, setSettings] = useState(null);

  useEffect(() => {
    let active = true;
    fetchEventsSettings()
      .then((s) => active && setSettings(s))
      .catch((error) => {
        console.error('Eroare la preluarea setărilor pentru evenimente:', error);
        if (active) setSettings(DEFAULT_EVENTS_SETTINGS);
      });
    return () => {
      active = false;
    };
  }, []);

  return settings;
}
