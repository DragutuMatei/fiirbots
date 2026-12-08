// Evenimentele inițiale ale echipei FIIRBots.
// Se folosesc o singură dată, din Admin → Evenimente → „Importă evenimentele inițiale”,
// după care se gestionează din Firestore (colecția `events`).
// sortDate (AAAA-LL-ZZ) stabilește ordinea; date este textul afișat pe site.
// category: 'eveniment' (implicit), 'anual' (grupat după series) sau 'promovare'.

const CLD = 'https://res.cloudinary.com/dcndk7eiv/image/upload';

const events = [
  {
    name: 'Vianu CarFest 2026',
    date: '17-18 octombrie 2026',
    sortDate: '2026-10-17',
    location: 'București',
    description:
      'Am revenit la Vianu CarFest cu un stand interactiv, unde vizitatorii au putut controla brațul robotic colaborativ al echipei și au descoperit proiectele FIIRBots.',
    highlights: ['Cobot interactiv'],
    imageUrl: `${CLD}/v1796757903/rrszk6jyzu4riex1vm0g.jpg`,
  },
  {
    name: 'Stand ECDL – 3DUTECH',
    date: '29 mai 2026',
    sortDate: '2026-05-29',
    location: 'București',
    description:
      'În cadrul 3DUTECH, am fost prezenți cu un stand la evenimentul ECDL, unde am prezentat proiectele de electronică ale echipei.',
    highlights: ['3DUTECH', 'Electronică'],
    imageUrl: `${CLD}/v1796759499/wlakmcm0fxmawb89uphb.png`,
  },
  {
    name: 'Metal Show & TIB 2026',
    category: 'anual',
    series: 'Metal Show & TIB',
    date: '12-15 mai 2026',
    sortDate: '2026-05-12',
    location: 'ROMEXPO, Pavilion B2, București',
    description:
      'Am reprezentat Facultatea de Inginerie Industrială și Robotică la standul FIIR din cadrul celui mai mare târg de tehnică industrială din România.',
    highlights: ['Stand FIIR'],
    imageUrl: `${CLD}/v1796757894/thsdyu3xodxcsvap01j8.jpg`,
  },
  {
    name: 'Metal Show & TIB 2025',
    category: 'anual',
    series: 'Metal Show & TIB',
    date: 'mai 2025',
    sortDate: '2025-05-15',
    location: 'ROMEXPO, Pavilion B2, București',
    description:
      'Am reprezentat Facultatea de Inginerie Industrială și Robotică la standul FIIR din cadrul celui mai mare târg de tehnică industrială din România.',
    highlights: ['Stand FIIR'],
    imageUrl: '',
  },
  {
    name: 'Metal Show & TIB 2024',
    category: 'anual',
    series: 'Metal Show & TIB',
    date: 'mai 2024',
    sortDate: '2024-05-15',
    location: 'ROMEXPO, Pavilion B2, București',
    description:
      'Am reprezentat Facultatea de Inginerie Industrială și Robotică la standul FIIR din cadrul celui mai mare târg de tehnică industrială din România.',
    highlights: ['Stand FIIR'],
    imageUrl: '',
  },
  {
    name: 'Polifest 2026',
    category: 'anual',
    series: 'Polifest',
    date: 'martie 2026',
    sortDate: '2026-03-26',
    location: 'POLITEHNICA București',
    description:
      'Am adus mai aproape de elevi și studenți experiența de la Facultatea de Inginerie Industrială și Robotică: ne-am prezentat proiectele, am vorbit deschis despre viața de student la inginerie și am animat standul cu roata norocului, cu premii create de noi, și sesiuni de trivia.',
    highlights: ['Roata norocului', 'Trivia', 'Proiectele echipei'],
    imageUrl: `${CLD}/v1796757876/rynnsozhupidm3fq1q7s.jpg`,
  },
  {
    name: 'Știrile Pro TV · iLikeIT',
    date: '10 decembrie 2024',
    sortDate: '2024-12-10',
    location: 'Studioul Pro TV',
    description: 'Art-Robo și ChessBot au fost prezentați în direct, în studioul principalului jurnal de știri Pro TV, în rubrica iLikeIT.',
    highlights: ['Art-Robo', 'ChessBot', 'TV'],
    imageUrl: `${CLD}/v1796757915/tvh5p4deznyqiihyq9uf.jpg`,
  },
  {
    name: 'Robofest 2025',
    category: 'anual',
    series: 'Robofest',
    date: '1-2 noiembrie 2025',
    sortDate: '2025-11-01',
    location: 'POLITEHNICA București',
    description:
      'Am prezentat un proiect interactiv: un robot programat să prepare cafea, oferită gratuit vizitatorilor, alături de cobotul care aranja cuburile colorate alese de vizitatori pe ecranul tactil.',
    highlights: ['Robot barista', 'Cobot interactiv'],
    imageUrl: `${CLD}/v1796757908/qylavcwgc6quvysvqzzt.jpg`,
  },
  {
    name: 'Vianu CarFest 2025',
    date: '24-25 mai 2025',
    sortDate: '2025-05-24',
    location: 'București',
    description:
      'Am fost invitați să prezentăm echipa și o parte din proiecte. Am susținut și un workshop de proiectare 3D în Onshape, unde am arătat cum am modelat și printat 3D caroseria unui Corvette C7 și componentele unui motor V6.',
    highlights: ['RoboTireStop', 'Line Follower', 'Workshop Onshape'],
    imageUrl: `${CLD}/v1796757899/yew5hnankfqlfahftng8.jpg`,
  },
  {
    name: 'SpaceFEST 2025',
    category: 'promovare',
    date: '9-11 mai 2025',
    sortDate: '2025-05-09',
    location: '',
    description:
      'Am adus tehnologia mai aproape de public printr-un stand interactiv, unde brațul robotic programat să joace șah a devenit rapid un partener de joc provocator pentru vizitatori.',
    highlights: ['ChessBot'],
    imageUrl: `${CLD}/v1796760287/itf376etujsgk0nycms2.webp`,
  },
  {
    name: 'Pro TV · Vorbește Lumea',
    date: '4 aprilie 2025',
    sortDate: '2025-04-04',
    location: 'Studioul Pro TV',
    description: 'Roboții noștri au fost invitați în ediția specială „Roboții anului 2025” a emisiunii matinale Vorbește Lumea.',
    highlights: ['Roboții anului 2025', 'TV'],
    imageUrl: `${CLD}/v1796757916/d7a6m8fcr1yhcsfneay6.jpg`,
  },
  {
    name: 'Polifest 2025',
    category: 'anual',
    series: 'Polifest',
    date: '3-5 aprilie 2025',
    sortDate: '2025-04-03',
    location: 'POLITEHNICA București',
    description:
      'Un stand plin de demonstrații: brațul robotic care joacă șah, Plowie, Mailman, care distribuia pliante trecătorilor, și TireStop, sistemul demonstrativ care simulează oprirea unui vehicul prin spargerea anvelopelor.',
    highlights: ['ChessBot', 'Plowie', 'Mailman', 'TireStop'],
    imageUrl: '',
  },
  {
    name: 'Robotika Fest',
    category: 'promovare',
    date: '23-24 noiembrie 2024',
    sortDate: '2024-11-23',
    location: 'Universitatea de Petrol și Gaze, Ploiești',
    description:
      'Festival organizat de echipa de robotică BraveBots, cu peste 1000 de vizitatori, care a reunit pasionați de tehnologie, studenți, profesioniști și echipe FIRST Tech Challenge din toată țara.',
    highlights: ['Peste 1000 de vizitatori'],
    imageUrl: '',
  },
  {
    name: 'Robofest 2024',
    category: 'anual',
    series: 'Robofest',
    date: '1-3 noiembrie 2024',
    sortDate: '2024-11-01',
    location: 'POLITEHNICA București',
    description:
      'Brațul robotic care joacă șah cu vizitatorii, o imprimantă 3D care a produs pe loc cercei și lănțișoare personalizate și un joc Kahoot cu tema „Viața de student”.',
    highlights: ['ChessBot', 'Printare 3D live', 'Kahoot'],
    imageUrl: '',
  },
  {
    name: 'Noaptea Muzeelor 2024',
    category: 'promovare',
    date: '18 mai 2024',
    sortDate: '2024-05-18',
    location: 'Muzeul Universității POLITEHNICA București',
    description:
      'Am participat ca expozanți alături de OSFIIR: exponatele muzeului reprezentau trecutul, iar roboții noștri aduceau noul, creând o punte între tradiție și inovație.',
    highlights: ['Mailman', 'Plowie', 'Art-Robo'],
    imageUrl: `${CLD}/v1796759503/mtu7vtflsmdjguzziufs.webp`,
  },
  {
    name: 'Astrofest 2024',
    category: 'promovare',
    date: '17 mai 2024',
    sortDate: '2024-05-17',
    location: 'Crângași, București',
    description:
      'Eveniment dedicat explorării spațiului, unde am explicat unui public divers, de la copii la adulți, legătura dintre robotică și misiunile spațiale.',
    highlights: ['Mailman', 'Plowie'],
    imageUrl: `${CLD}/v1796759502/yddvuvls6veg7iy6c2lk.webp`,
  },
  {
    name: 'Polifest 2024',
    category: 'anual',
    series: 'Polifest',
    date: '18-20 aprilie 2024',
    sortDate: '2024-04-18',
    location: 'POLITEHNICA București',
    description:
      'Vizitatorii au schițat propriile modele, pe care brațul robotic le-a transformat apoi în desene precise. Un robot mobil distribuia pliante despre facultate și echipă, iar promoționalele printate 3D au devenit de atunci nelipsite de la evenimentele noastre.',
    highlights: ['Art-Robo', 'Mailman', 'Promoționale 3D'],
    imageUrl: '',
  },
  {
    name: 'FIRST Tech Challenge – voluntariat',
    category: 'anual',
    series: 'FIRST Tech Challenge – voluntariat',
    date: 'în fiecare an, ianuarie – martie',
    sortDate: '2024-01-15',
    location: 'România',
    description:
      'Membrii echipei sunt voluntari în fiecare an – unii chiar jurați – la competiția de robotică pentru liceeni FIRST Tech Challenge, sprijinind echipele de elevi și promovând știința și tehnologia în rândul tinerilor.',
    highlights: ['Voluntariat', 'Liceeni'],
    imageUrl: `${CLD}/v1796757592/ywc7mftzoadt44ps4ezl.webp`,
  },
];

export default events;
