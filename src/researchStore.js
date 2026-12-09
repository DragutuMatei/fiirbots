import { useEffect, useState } from 'react';
import { doc, getDoc } from 'firebase/firestore';
import { db } from './firebase';

// Secțiunea „Cercetare și publicații”: documentul settings/research din Firestore.
// articles = articole publicate, awards = lucrări studențești premiate.
// Valorile implicite apar până se salvează altele din Admin.

export const ARTICLE_CATEGORIES = [
  { key: 'q1', label: 'Reviste ISI (Q1)' },
  { key: 'indexate', label: 'Reviste și conferințe internaționale indexate' },
  { key: 'jier', label: 'Journal of Industrial Engineering and Robotics' },
];

const JIER = 'Journal of Industrial Engineering and Robotics';

export const DEFAULT_ARTICLES = [
  {
    category: 'q1',
    title: 'Controlling Industrial Robotic Arms Using Gyroscopic and Gesture Inputs from a Smartwatch',
    authors: 'Cazacu C.-C., Hanga M., Chiscop F., Cazacu D.-A., Coteț C.E.',
    venue: 'Applied Sciences (MDPI), vol. 15, nr. 15, 8297',
    year: '2025',
    url: 'https://doi.org/10.3390/app15158297',
  },
  {
    category: 'q1',
    title: 'Smart Manufacturing Workflow for Fuse Box Assembly and Validation: A Combined IoT, CAD, and Machine Vision Approach',
    authors: 'Cazacu C.-C., Nașu T.-C., Hanga M., Cazacu D.-A., Coteț C.E.',
    venue: 'Applied Sciences (MDPI), vol. 15, nr. 17, 9375',
    year: '2025',
    url: 'https://doi.org/10.3390/app15179375',
  },
  {
    category: 'q1',
    title: 'Optimizing Assembly in Wiring Boxes Using API Technology for Digital Twin',
    authors: 'Cazacu C.-C., Iorga I., Parpală R.C., Popa C.L., Coteț C.E.',
    venue: 'Applied Sciences (MDPI), vol. 14, nr. 20, 9483',
    year: '2024',
    url: 'https://doi.org/10.3390/app14209483',
  },
  {
    category: 'indexate',
    title: 'Digital Twin-Based Control and Monitoring of Industrial Robotic Arms Using Cloud CAD Platforms',
    authors: 'Cazacu D.-A., Hanga M., Cazacu C.-C., Chiscop F.',
    venue: 'International Journal of Modeling and Optimization, vol. 16, nr. 1',
    year: '2026',
    url: 'https://www.ijmo.org/show-139-1120-1.html',
  },
  {
    category: 'indexate',
    title: 'Real-Time Interaction and Monitoring of Collaborative Robots via AR/VR and Digital Twin in IIoT Frameworks',
    authors: 'Cazacu D.-A., Drăguțu M., Hanga M., Cazacu C.-C., Chiscop F.',
    venue: 'International Journal of Modeling and Optimization, vol. 16, nr. 1',
    year: '2026',
    url: 'https://www.ijmo.org/show-139-1121-1.html',
  },
  {
    category: 'indexate',
    title: 'Additive manufacturing of pneumatically actuated soft robotic grippers: enabling complex geometries and configurations',
    authors: 'Cazacu D.-A., Gheorghe-Năftăilă D., Hanga M., Cazacu C.-C., Chiscop F.',
    venue: 'International Conference of Manufacturing Systems (ICMaS) 2025 – Proceedings in Manufacturing Systems, vol. 20, nr. 2, pp. 43–53',
    year: '2025',
    url: 'https://journals.indexcopernicus.com/search/article?articleId=4689877',
  },
  {
    category: 'indexate',
    title: 'Integration of CAD-guided automated insert placement for enhanced 3D printed component assembly',
    authors: 'Cazacu D.-A., Nașu T.-C., Hanga M., Cazacu C.-C., Chiscop F.',
    venue: 'International Conference of Manufacturing Systems (ICMaS) 2025 – Proceedings in Manufacturing Systems, vol. 20, nr. 1, pp. 35–41',
    year: '2025',
    url: 'https://journals.indexcopernicus.com/search/article?articleId=4665050',
  },
  {
    category: 'jier',
    title: 'IoT Prototype for Personnel Safety and Monitoring in Factories Using Radio Waves',
    authors: 'Nașu T.C., Drăguțu M., Hanga M., Cazacu C.C.',
    venue: `${JIER}, vol. 10, nr. 3`,
    year: '2026',
    url: 'https://industrialengineeringjournal.eu/pdf/vol10_2026_3/vol10_2026_3.pdf',
  },
  {
    category: 'jier',
    title: 'Research on Hybrid Carbon Footprint Evaluation for Virtual Industrial Enterprises',
    authors: 'Hanga M., Cazacu C.C.',
    venue: `${JIER}, vol. 10, nr. 2`,
    year: '2026',
    url: 'https://industrialengineeringjournal.eu/pdf/vol10_2026_2/vol10_2026_2.pdf',
  },
  {
    category: 'jier',
    title: 'Automatic CNC System for Metal Inserts in 3D Printed Parts',
    authors: 'Hanga M., Drăguțu M., Nașu T.C., Cazacu C.C.',
    venue: `${JIER}, vol. 9, nr. 3`,
    year: '2025',
    url: 'https://industrialengineeringjournal.eu/pdf/vol9_2025_3/vol9_2025_3.pdf',
  },
  {
    category: 'jier',
    title: 'Building an Educational Entertainment Robot for Preuniversity Activities via Additive Manufacturing',
    authors: 'Șelaru C.C.I., Hanga M., Cazacu C.C.',
    venue: `${JIER}, vol. 8, nr. 3, pp. 1–6`,
    year: '2024',
    url: 'https://industrialengineeringjournal.eu/pdf/vol8_2024_3/vol8_2024_3.pdf',
  },
  {
    category: 'jier',
    title: 'ArtRobo: Using collaborative robots for automated drawing transposition onto paper',
    authors: 'Stoica B.C., Hanga M., Costea I.B., Cazacu C.C.',
    venue: `${JIER}, vol. 8, nr. 2, pp. 159–166`,
    year: '2024',
    url: 'https://industrialengineeringjournal.eu/pdf/vol8_2024_2/vol8_2024_2.pdf',
  },
];

export const DEFAULT_AWARDS = [
  { edition: 'SDMC 2026', work: '7 proiecte la secțiunea licență și masterat + 2 lucrări la secțiunea doctorat', award: '8 distincții + 2 mențiuni' },
  { edition: 'SCSS 2026', work: 'Prototip IoT pentru securitatea și monitorizarea personalului în fabrici folosind unde radio (Nașu, Drăguțu, Hanga)', award: 'Premiul I' },
  { edition: 'SCSS 2026 – master', work: 'Cercetări privind proiectarea unui model hibrid pentru evaluarea amprentei de carbon în contextul întreprinderilor industriale virtuale (Hanga)', award: 'Premiul I' },
  { edition: 'SCSS 2026', work: 'Sistem inteligent pentru detectarea vibrațiilor din timpul printării unui model 3D (Burleanu, Stolniceanu)', award: 'Premiul II' },
  { edition: 'SCSS 2026', work: 'Sistem inteligent de inspecție și eliminare a pieselor defecte bazat pe viziune artificială și IIoT (Crăciun, Petre, Uleanu, Molnoș-Velcea)', award: 'Premiul III' },
  { edition: 'SCSS 2026', work: 'Sistem integrat de monitorizare și prevenire a utilizării stivuitoarelor sub influența alcoolului (Vasile, Negrilă)', award: 'Mențiune' },
  { edition: 'SDMC 2025', work: '7 proiecte', award: '5 premii speciale și o mențiune' },
  { edition: 'SCSS 2025', work: 'Automatic CNC System for Metal Inserts in 3D Printed Parts (Hanga, Drăguțu, Nașu) și alte lucrări ale membrilor', award: 'Locul 2 (×2), locul 3 și 2 mențiuni' },
  { edition: 'TeChallenge 2024', work: 'Sistem automat de curățare pentru panourile fotovoltaice (Bogdan Stoica, Răzvan Mutuleasa)', award: 'Mențiune' },
  { edition: 'TeChallenge 2024', work: 'ClimAI: Sistem inteligent de climatizare și umidificare (Hanga, Drăguțu, Nașu, Diaconu)', award: 'Mențiune' },
  { edition: 'SCSS 2024', work: 'ArtRobo: integrarea tehnologiei robotice colaborative în transpunerea automată a desenelor manuale pe hârtie (Stoica, Hanga, Costea)', award: 'Locul 1' },
  { edition: 'SCSS 2024', work: 'Robot realizat prin fabricare aditivă pentru robotica de divertisment și activități educative preuniversitare (Șelaru, Hanga)', award: 'Locul 2' },
  { edition: 'SCSS 2024', work: 'Proiectarea unui robot pentru distribuția materialelor publicitare utilizând fabricarea aditivă (Cula, Burghiu)', award: 'Locul 3' },
  { edition: 'SCSS 2024', work: 'Proiectarea și programarea roboților hexapozi și utilizările lor (Mutuleasa, Dobrescu)', award: 'Mențiune' },
];

export const DEFAULT_RESEARCH = { articles: DEFAULT_ARTICLES, awards: DEFAULT_AWARDS };

export const researchRef = () => doc(db, 'settings', 'research');

export async function fetchResearch() {
  const snap = await getDoc(researchRef());
  const data = snap.exists() ? snap.data() : {};
  return {
    articles: Array.isArray(data.articles) ? data.articles : DEFAULT_ARTICLES,
    awards: Array.isArray(data.awards) ? data.awards : DEFAULT_AWARDS,
  };
}

export function useResearch() {
  const [research, setResearch] = useState(DEFAULT_RESEARCH);

  useEffect(() => {
    let active = true;
    fetchResearch()
      .then((r) => active && setResearch(r))
      .catch((error) => console.error('Eroare la preluarea publicațiilor:', error));
    return () => {
      active = false;
    };
  }, []);

  return research;
}
