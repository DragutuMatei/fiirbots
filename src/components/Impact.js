import React, { useState } from 'react';
import { useAuthState } from 'react-firebase-hooks/auth';
import { auth, isAdminEmail } from '../firebase';
import { useStats } from '../statsStore';
import { useAlumni } from '../alumniStore';
import { useSections } from '../sectionsStore';
import HorizontalScroller from './HorizontalScroller';
import HiddenSectionNotice from './HiddenSectionNotice';

const OFFERS = [
  ['Învățare prin proiecte reale', 'proiectare 3D, fabricație aditivă, electronică, programare, Computer Vision, IoT, AI, Realitate Augmentată, Realitate Virtuală și Digital Twin – aplicate pe roboți sau proiecte de cercetare care funcționează sau care demonstrează conceptul unei idei.'],
  ['Primul pas în cercetare', 'membrii scriu și susțin lucrări la Sesiunea de Comunicări Științifice Studențești și la Student Design & Manufacturing Competition, iar cele mai bune ajung articole în reviste și conferințe internaționale.'],
  ['Contact cu industria', 'proiectele echipei au primit premii speciale de la companii precum COMAU, EBM-PAPST, Plastor, Waldevar și INICAD, iar studenții își prezintă soluțiile direct reprezentanților din industrie.'],
  ['Abilități care nu se învață din cursuri', 'încrederea în capacitatea ta de decizie și de creativitate, lucru în echipă, organizare, comunicare, responsabilitate în luarea unor decizii, prezentarea proiectelor în fața juriilor și a publicului larg.'],
  ['Comunitate și mentorat', 'colegii mai mari îi îndrumă pe cei noi, iar echipa transmite mai departe ce a învățat – elevilor din cluburile de robotică din școli și liceenilor din FIRST Tech Challenge.'],
];

const TECH_SKILLS = [
  ['Proiectare și fabricație', 'modelare CAD, proiectare pentru fabricație aditivă, alegerea materialelor (PLA, PETG, TPU), toleranțe, asamblări și prototipare rapidă.'],
  ['Electronică și sisteme încorporate', 'microcontrolere și plăci de dezvoltare (Arduino, ESP32, Raspberry Pi), senzori, servomotoare și actuatoare, comunicații UART, MQTT și Wi-Fi, montarea și depanarea circuitelor.'],
  ['Programare și inteligență artificială', 'Python, C/C++, Java și ROS 2; Computer Vision (OpenCV, YOLO), Machine Learning și Edge AI aplicate pe roboți și sisteme reale.'],
  ['Robotică și automatizare', 'analiză cinematică (Denavit–Hartenberg), simulare și validare în MATLAB, controlul brațelor robotice și integrarea sistemelor mecatronice.'],
  ['Tehnologii Industria 4.0', 'IIoT, Digital Twin, Realitate Augmentată și Virtuală, colectarea și interpretarea datelor din procese industriale.'],
  ['Metodologie de inginerie', 'drumul complet de la cerințe la prototip funcțional – proiectare, testare, validare experimentală, iterații și documentație tehnică.'],
  ['Cercetare și scriere științifică', 'documentare bibliografică, redactarea lucrărilor (inclusiv în limba engleză), interpretarea rezultatelor și prezentarea la sesiuni științifice și conferințe internaționale.'],
];

const SOFT_SKILLS = [
  ['Lucru în echipă interdisciplinară', 'colaborarea zilnică între mecanică, electronică, programare și departamentul non-tehnic, cu studenți din ani, specializări și chiar facultăți diferite.'],
  ['Comunicare și prezentare', 'susținerea proiectelor în fața juriilor, a reprezentanților companiilor, a vizitatorilor de la standuri și chiar la televiziune.'],
  ['Managementul proiectelor și al timpului', 'planificarea pe termene fixe de concurs, împărțirea sarcinilor, gestionarea bugetelor (de exemplu, finanțările de 10.000 lei de la TeChallenge) și livrarea la timp.'],
  ['Rezolvarea problemelor sub presiune', 'depanarea unui robot cu câteva minute înainte de probă, luarea deciziilor rapide și găsirea soluțiilor alternative când planul inițial nu funcționează.'],
  ['Leadership și mentorat', 'peer mentorii îi îndrumă pe membrii noi, iar studenții predau elevilor din clubul de robotică de la Chitila și sprijină ca voluntari echipele de liceeni din FIRST Tech Challenge.'],
  ['Responsabilitate și asumare', 'fiecare membru răspunde de o parte concretă a proiectului, iar rezultatul echipei depinde de calitatea contribuției sale.'],
  ['Adaptabilitate și învățare continuă', 'tehnologiile se schimbă de la un proiect la altul, iar membrii învață să se documenteze singuri și să stăpânească rapid unelte noi.'],
  ['Creativitate și gândire antreprenorială', 'transformarea unei idei într-o soluție utilă, cu cost redus și aplicabilitate reală, așa cum o cer și companiile care au premiat proiectele echipei.'],
  ['Networking și relația cu industria', 'contactul direct cu specialiști de la companii precum COMAU, EBM-PAPST, Plastor, Waldevar și INICAD, care poate deschide drumul spre stagii și locuri de muncă.'],
  ['Organizare de evenimente și comunicare vizuală', 'pregătirea standurilor, realizarea materialelor promoționale și promovarea echipei și a facultății în mediul online.'],
];


function SkillList({ title, items }) {
  return (
    <div className="bg-cream rounded-xl p-6 shadow-md">
      <h4 className="text-lg font-bold text-navy mb-4">{title}</h4>
      <ul className="space-y-3">
        {items.map(([lead, text]) => (
          <li key={lead} className="text-gray-700 leading-relaxed">
            <span className="font-semibold text-navy">{lead}:</span> {text}
          </li>
        ))}
      </ul>
    </div>
  );
}

function Impact() {
  const stats = useStats('impact');
  const [showSkills, setShowSkills] = useState(false);
  const alumni = useAlumni();
  const sections = useSections();
  const [user] = useAuthState(auth);
  const isAdmin = Boolean(user?.email && isAdminEmail(user.email));
  const showAlumni = alumni.length > 0 && (sections.alumniVisible || isAdmin);

  return (
    <section id="impact" className="py-20 bg-white">
      <div className="container mx-auto px-6">
        <h2 className="text-3xl md:text-4xl font-bold text-center text-navy mb-6 section-title">Ce înseamnă FIIRBots pentru membri</h2>
        <p className="text-gray-700 text-lg text-center max-w-3xl mx-auto mb-12">
          FIIRBots nu este doar o echipă de concurs. Pentru mulți dintre membri, echipa a fost locul în care au trecut de la teorie la proiecte reale, au publicat primele lucrări științifice, au cunoscut oameni din industrie și și-au conturat drumul profesional.
        </p>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-6 text-center mb-16">
          {stats.map((s) => (
            <div key={s.key} className="bg-navy p-6 rounded-xl shadow-md flex flex-col items-center justify-center">
              <span className="text-skyblue text-4xl font-bold block">{s.value}</span>
              <span className="text-cream font-medium leading-snug mt-1">{s.label}</span>
            </div>
          ))}
        </div>

        <div className="mb-14">
          <h3 className="text-2xl font-bold text-navy mb-6">Ce îți oferă echipa</h3>
          <ul className="grid grid-cols-1 lg:grid-cols-2 gap-x-10 gap-y-4">
            {OFFERS.map(([lead, text]) => (
              <li key={lead} className="flex items-start">
                <span className="bg-purple text-cream rounded-full w-2 h-2 mt-3 mr-3 shrink-0" />
                <p className="text-gray-700 leading-relaxed">
                  <span className="font-semibold text-navy">{lead}:</span> {text}
                </p>
              </li>
            ))}
          </ul>
        </div>

        {showAlumni && (
          <div className="mb-14">
            {!sections.alumniVisible && <HiddenSectionNotice name="Partea „Unde au ajuns membrii echipei”" where="Unde au ajuns membrii" />}
            <h3 className="text-2xl font-bold text-navy mb-6">Unde au ajuns membrii echipei</h3>
            <HorizontalScroller>
              {alumni.map((a, i) => (
                <div key={`${a.name}-${i}`} className="h-full bg-lavender bg-opacity-30 rounded-xl p-6">
                  <p className="font-bold text-navy text-lg mb-2">{a.name}</p>
                  <p className="text-gray-700 leading-relaxed">{a.text}</p>
                </div>
              ))}
            </HorizontalScroller>
          </div>
        )}

        <div className="bg-navy rounded-2xl p-8 shadow-xl mb-8">
          <p className="text-cream text-lg leading-relaxed mb-4">
            Dincolo de cifre, în FIIRBots formăm caractere. Încrederea în propriile idei, responsabilitatea, perseverența, spiritul de echipă și curajul de a-ți susține munca în fața oricui sunt competențele și abilitățile pe care membrii le câștigă aici – mai presus de orice premiu, ele sunt cele care îi ajută cel mai mult în viață și în carieră.
          </p>
          <p className="text-cream text-lg leading-relaxed">
            Un membru FIIRBots ajunge la primul interviu cu un portofoliu real: prototipuri funcționale, lucrări publicate, premii acordate de companii și exemple concrete de probleme rezolvate în echipă. Aceste experiențe îi pregătesc pentru roluri precum inginer de robotică și automatizări, programator de sisteme încorporate, inginer proiectant, specialist în Computer Vision și AI, cercetător sau manager de proiect tehnic. Mulți studenți termină facultatea cu o diplomă; membrii FIIRBots o termină și cu experiență demonstrabilă.
          </p>
          <p className="text-skyblue text-xl font-semibold italic text-center mt-6">„Acum, experiența noastră devine resursa voastră!”</p>
        </div>

        <div className="text-center">
          <button
            onClick={() => setShowSkills((v) => !v)}
            className="bg-skyblue text-navy px-8 py-3 rounded-lg font-medium hover:bg-opacity-90 transition shadow-lg"
          >
            {showSkills ? 'Ascunde competențele' : 'Vezi competențele pe care le câștigi în echipă'}
          </button>
        </div>
        {showSkills && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mt-8">
            <SkillList title="Competențe tehnice" items={TECH_SKILLS} />
            <SkillList title="Competențe non-tehnice" items={SOFT_SKILLS} />
          </div>
        )}
      </div>
    </section>
  );
}

export default Impact;
