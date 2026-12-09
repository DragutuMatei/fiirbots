import { useEffect, useState } from 'react';
import { doc, getDoc } from 'firebase/firestore';
import { db } from './firebase';

// Vizibilitatea unor secțiuni noi: documentul settings/sections din Firestore.
// Implicit sunt ascunse pentru public (adminii le văd, marcate ca ascunse).
export const DEFAULT_SECTIONS = { alumniVisible: false, researchVisible: false };

export const sectionsRef = () => doc(db, 'settings', 'sections');

export async function fetchSections() {
  const snap = await getDoc(sectionsRef());
  return snap.exists() ? { ...DEFAULT_SECTIONS, ...snap.data() } : DEFAULT_SECTIONS;
}

export function useSections() {
  const [sections, setSections] = useState(DEFAULT_SECTIONS);

  useEffect(() => {
    let active = true;
    fetchSections()
      .then((s) => active && setSections(s))
      .catch((error) => console.error('Eroare la preluarea setărilor secțiunilor:', error));
    return () => {
      active = false;
    };
  }, []);

  return sections;
}
