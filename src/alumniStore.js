import { useEffect, useState } from 'react';
import { doc, getDoc } from 'firebase/firestore';
import { db } from './firebase';

// „Unde au ajuns membrii echipei”: documentul settings/alumni din Firestore (items: [{ name, text }]).
// Valorile implicite apar până se salvează altele din Admin.
const ALUMNI_PAIRS = [
  ['Ștefan Cula', 'a fost în echipă încă de la înființare. A absolvit licența în robotică și masterul Managementul Întreprinderilor Industriale Virtuale, iar acum este doctorand și asistent universitar și își dorește să rămână în învățământul superior. La SDMC 2026 a primit o mențiune la secțiunea doctorat.'],
  ['Bogdan Costea', 'este doctorand în Physical AI și Robotics Software Engineer. Conduce echipa de robotică ce dezvoltă aplicații pentru roboți umanoizi, quadrupezi și drone. Dezvoltă și aplicații de analiză a datelor și oferă servicii de consultanță în inginerie robotică (ROS 2, C++, IoT).'],
  ['Mihail Hanga', 'este masterand la Managementul Întreprinderilor Industriale Virtuale și cadru didactic asociat la POLITEHNICA București. Lucrează ca cercetător în două proiecte: ASSET-IXC (PNRR/IPCEI), la POLITEHNICA București, și PABLO – roboți autonomi pentru livrare urbană, la Institutul de Mecanică a Solidelor al Academiei Române. Cercetarea lui acoperă controlul roboților prin Digital Twin, IoT și Computer Vision, iar mai recent locomoția roboților umanoizi prin reinforcement learning. Este coautor a 11 articole științifice: 2 în Applied Sciences (MDPI, Q1), 4 în reviste și conferințe internaționale indexate și 5 în Journal of Industrial Engineering and Robotics. A obținut 7 distincții la SCSS, SDMC și TeChallenge, printre care două Premii I la SCSS 2026.'],
  ['Teodor Nașu', 'este student în anul IV la Informatică Aplicată în Ingineria Industrială și face parte din FIIRBots încă de la înființare, în departamentul de programare. Lucrează în proiectul de cercetare ASSET-IXC (PNRR/IPCEI), la POLITEHNICA București. Este coautor a 4 articole științifice: unul în Applied Sciences (MDPI, Q1), unul la conferința internațională ICMaS 2025 și 2 în Journal of Industrial Engineering and Robotics, dintre care unul ca prim autor. A câștigat Premiul I la SCSS 2026 cu „Prototip IoT pentru securitatea și monitorizarea personalului în fabrici folosind unde radio”, locul 2 la SCSS 2025, Premiul special COMAU la SDMC 2025 și o mențiune la TeChallenge 2024. Alături de Mihail Hanga a programat ChessBot, prezentat la Pro TV în emisiunea iLikeIT.'],
  ['Matei Drăguțu', 'este student în anul IV la Informatică Aplicată în Ingineria Industrială și voluntar în OSFIIR și FIIRBots. Lucrează în proiectul de cercetare ASSET-IXC (PNRR/IPCEI), la POLITEHNICA București. Este coautor a 3 articole științifice: unul în International Journal of Modeling and Optimization, despre monitorizarea roboților colaborativi prin AR/VR și Digital Twin, și 2 în Journal of Industrial Engineering and Robotics. A câștigat Premiul I la SCSS 2026, locul 2 la SCSS 2025, Premiul special COMAU la SDMC 2025 și o mențiune la TeChallenge 2024, în echipă cu Teodor Nașu și Mihail Hanga.'],
  ['Eduard Uleanu și David Molnoș-Velcea', 'se pregătesc să continue cu un master în Suedia, după trei premii obținute împreună la SDMC și SCSS.'],
];

export const DEFAULT_ALUMNI = ALUMNI_PAIRS.map(([name, text]) => ({ name, text: `${name} ${text}` }));

export const alumniRef = () => doc(db, 'settings', 'alumni');

export async function fetchAlumni() {
  const snap = await getDoc(alumniRef());
  const items = snap.exists() ? snap.data().items : null;
  return Array.isArray(items) ? items : DEFAULT_ALUMNI;
}

export function useAlumni() {
  const [alumni, setAlumni] = useState(DEFAULT_ALUMNI);

  useEffect(() => {
    let active = true;
    fetchAlumni()
      .then((a) => active && setAlumni(a))
      .catch((error) => console.error('Eroare la preluarea listei „Unde au ajuns”:', error));
    return () => {
      active = false;
    };
  }, []);

  return alumni;
}
