import React from 'react';

const STIM_URL = 'https://stim-ong.ro';

const OPTIONS = [
  {
    icon: 'fa-solid fa-file-signature',
    title: 'Formularul 230',
    audience: 'Persoane fizice',
    text: 'Redirecționează 3,5% din impozitul pe venit către Asociația STIM. Durează un minut și nu te costă nimic.',
    cta: 'Completează formularul',
    href: 'https://formular230.ro/asociatia-stim-noi-suntem-viitorul',
  },
  {
    icon: 'fa-solid fa-building',
    title: 'Sponsorizare prin D177',
    audience: 'Firme',
    text: 'Firmele pot direcționa până la 20% din impozitul pe profit printr-un contract de sponsorizare cu STIM, primit precompletat.',
    cta: 'Sponsorizează',
    href: `${STIM_URL}/#/sponsorizeaza-d177`,
  },
  {
    icon: 'fa-solid fa-heart',
    title: 'Donație',
    audience: 'Oricine',
    text: 'Orice donație ajută la dotarea atelierelor de robotică și la organizarea activităților practice pentru studenți și elevi.',
    cta: 'Donează',
    href: `${STIM_URL}/#donate`,
  },
];

function Support() {
  return (
    <section id="sustine" className="py-20 bg-white">
      <div className="container mx-auto px-6">
        <h2 className="text-3xl md:text-4xl font-bold text-center text-navy mb-6 section-title">Susține FIIRBots</h2>
        <p className="text-center text-gray-600 max-w-2xl mx-auto mb-14">
          FIIRBots este susținută de{' '}
          <a href={STIM_URL} target="_blank" rel="noopener noreferrer" className="text-purple font-semibold hover:underline">
            Asociația STIM – Noi suntem viitorul
          </a>
          . Ne poți sprijini printr-una dintre variantele de mai jos; toate se fac prin asociație.
        </p>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {OPTIONS.map((option) => (
            <div key={option.title} className="bg-cream rounded-xl shadow-md p-6 flex flex-col hover:shadow-xl transition-shadow">
              <div className="flex items-center gap-4 mb-4">
                <div className="bg-navy text-skyblue w-12 h-12 rounded-full flex items-center justify-center shrink-0">
                  <i className={`${option.icon} text-lg`}></i>
                </div>
                <div>
                  <span className="text-xs font-semibold uppercase tracking-wide text-purple">{option.audience}</span>
                  <h3 className="text-xl font-bold text-navy mb-0">{option.title}</h3>
                </div>
              </div>
              <p className="text-gray-700 text-sm flex-grow">{option.text}</p>
              <a
                href={option.href}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-4 inline-flex items-center justify-center gap-2 bg-skyblue text-navy font-semibold px-5 py-3 rounded-lg hover:bg-opacity-90 transition shadow"
              >
                {option.cta}
                <i className="fa-solid fa-arrow-up-right-from-square text-xs"></i>
              </a>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export default Support;
