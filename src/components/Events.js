import React, { useEffect, useState } from 'react';
import { useAuthState } from 'react-firebase-hooks/auth';
import { auth, isAdminEmail } from '../firebase';
import {
  eventCategory,
  eventSeries,
  eventYear,
  fetchEvents,
  fetchEventsSettings,
  isEventHidden,
} from '../eventsStore';

const INITIAL_COUNT = 6;

// Imaginile Cloudinary sunt decupate automat la raportul dorit, pe zona de interes.
const cropImage = (url, ratio, width) =>
  url && url.includes('res.cloudinary.com') && url.includes('/upload/')
    ? url.replace('/upload/', `/upload/c_fill,g_auto,ar_${ratio},w_${width},q_auto,f_auto/`)
    : url;

function HiddenBadge() {
  return (
    <span className="absolute top-3 left-3 z-10 bg-red-500 text-white text-xs font-semibold px-3 py-1 rounded-full shadow">
      Ascuns pentru public
    </span>
  );
}

const hiddenClasses = (hidden) => (hidden ? 'opacity-60 outline-dashed outline-2 outline-red-400' : '');

function CardImage({ src, alt }) {
  return (
    <div className="w-full aspect-video overflow-hidden shrink-0">
      {src ? (
        <img
          src={cropImage(src, '16:9', 960)}
          alt={alt}
          loading="lazy"
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
      ) : (
        <div className="w-full h-full bg-gradient-to-br from-navy to-purple flex flex-col items-center justify-center text-cream">
          <i className="fa-solid fa-people-group text-4xl opacity-80 mb-2"></i>
          <span className="text-sm font-medium opacity-80 px-4 text-center">{alt}</span>
        </div>
      )}
    </div>
  );
}

function Tags({ items }) {
  if (!items?.length) return null;
  return (
    <div className="flex flex-wrap gap-2">
      {items.map((tag) => (
        <span key={tag} className="bg-skyblue text-navy text-xs px-3 py-1 rounded-full font-medium">
          {tag}
        </span>
      ))}
    </div>
  );
}

function SectionHeading({ title, subtitle }) {
  return (
    <div className="mb-8">
      <h3 className="text-2xl font-bold text-navy">{title}</h3>
      {subtitle && <p className="text-gray-600 mt-1">{subtitle}</p>}
      <div className="mt-3 h-1 w-24 rounded bg-gradient-to-r from-skyblue to-purple"></div>
    </div>
  );
}

function EventCard({ event, hidden }) {
  return (
    <article
      className={`group bg-cream rounded-xl shadow-md overflow-hidden flex flex-col hover:shadow-xl transition-shadow relative ${hiddenClasses(
        hidden
      )}`}
    >
      {hidden && <HiddenBadge />}
      <CardImage src={event.imageUrl} alt={event.name} />

      <div className="p-5 flex flex-col flex-grow">
        <div className="flex flex-wrap items-center gap-2 mb-3">
          {event.date && (
            <span className="bg-lavender text-navy text-xs px-3 py-1 rounded-full font-medium">
              <i className="fa-regular fa-calendar mr-1"></i>
              {event.date}
            </span>
          )}
          {event.location && (
            <span className="text-gray-600 text-xs">
              <i className="fa-solid fa-location-dot mr-1"></i>
              {event.location}
            </span>
          )}
        </div>

        <h4 className="text-lg font-semibold text-navy mb-2">{event.name}</h4>
        <p className="text-gray-700 text-sm mb-4 flex-grow">{event.description}</p>
        <div className="mt-auto">
          <Tags items={event.highlights} />
        </div>
      </div>
    </article>
  );
}

// O serie anuală (ex. Polifest): o singură carte, cu toate edițiile la care am participat.
function SeriesCard({ name, editions, isHiddenFn }) {
  const latest = editions[0];
  const cover = editions.find((e) => e.imageUrl)?.imageUrl;
  const allHidden = editions.every(isHiddenFn);
  const single = editions.length === 1;

  return (
    <article
      className={`group bg-cream rounded-xl shadow-md overflow-hidden flex flex-col hover:shadow-xl transition-shadow relative ${hiddenClasses(
        allHidden
      )}`}
    >
      {allHidden && <HiddenBadge />}
      <CardImage src={cover} alt={name} />

      <div className="p-5 flex flex-col flex-grow">
        <div className="flex flex-wrap items-center gap-2 mb-3">
          <span className="bg-navy text-cream text-xs px-3 py-1 rounded-full font-medium">
            <i className="fa-solid fa-rotate mr-1"></i>
            {single ? 'Anual' : `${editions.length} ediții`}
          </span>
          {single && latest.date && (
            <span className="bg-lavender text-navy text-xs px-3 py-1 rounded-full font-medium">
              <i className="fa-regular fa-calendar mr-1"></i>
              {latest.date}
            </span>
          )}
          {latest.location && (
            <span className="text-gray-600 text-xs">
              <i className="fa-solid fa-location-dot mr-1"></i>
              {latest.location}
            </span>
          )}
        </div>

        <h4 className="text-lg font-semibold text-navy mb-2">{name}</h4>
        <p className={`text-gray-700 text-sm mb-4 ${single ? 'flex-grow' : ''}`}>{latest.description}</p>

        {single ? (
          <div className="mt-auto">
            <Tags items={latest.highlights} />
          </div>
        ) : (
          <ul className="mt-auto space-y-2 border-t border-lavender pt-3">
            {editions.map((edition) => (
              <li
                key={edition.id}
                className={`text-sm flex gap-3 ${isHiddenFn(edition) ? 'line-through text-red-400' : 'text-gray-700'}`}
              >
                <span className="font-semibold text-purple shrink-0 w-12">{eventYear(edition) ?? '—'}</span>
                <span>
                  {edition.date && <span className="text-gray-500">{edition.date}</span>}
                  {edition.highlights?.length > 0 && (
                    <span>
                      {edition.date ? ' · ' : ''}
                      {edition.highlights.join(', ')}
                    </span>
                  )}
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </article>
  );
}

// Alte evenimente de promovare: până la 4 poze generale + listă compactă.
// Blocul are înălțime fixă pe desktop; lista derulează dacă sunt mai multe evenimente decât încap.
const PHOTO_LAYOUTS = {
  1: { grid: 'grid-cols-1 grid-rows-1', first: '' },
  2: { grid: 'grid-cols-2 grid-rows-1', first: '' },
  3: { grid: 'grid-cols-2 grid-rows-2', first: 'col-span-2' },
  4: { grid: 'grid-cols-2 grid-rows-2', first: '' },
};

function PromotionBlock({ events, isHiddenFn }) {
  const photos = events.filter((e) => e.imageUrl).slice(0, 4);
  const layout = PHOTO_LAYOUTS[photos.length];

  return (
    <div className="bg-cream rounded-xl shadow-md overflow-hidden grid grid-cols-1 lg:grid-cols-5 lg:grid-rows-1 lg:h-[480px]">
      {layout && (
        <div className={`lg:col-span-2 grid gap-1 h-72 sm:h-96 lg:h-full ${layout.grid}`}>
          {photos.map((e, index) => (
            <div key={e.id} className={`relative overflow-hidden min-h-0 ${index === 0 ? layout.first : ''}`}>
              <img
                src={cropImage(e.imageUrl, '4:3', 800)}
                alt={e.name}
                loading="lazy"
                className="w-full h-full object-cover"
              />
              <span className="absolute bottom-2 left-2 bg-navy bg-opacity-80 text-cream text-xs px-2 py-1 rounded">
                {e.name}
              </span>
            </div>
          ))}
        </div>
      )}

      <ul
        className={`${
          layout ? 'lg:col-span-3' : 'lg:col-span-5'
        } divide-y divide-lavender p-6 mb-0 max-h-[28rem] lg:max-h-none lg:h-full overflow-y-auto`}
      >
        {events.map((e) => {
          const hidden = isHiddenFn(e);
          return (
            <li key={e.id} className={`py-4 first:pt-0 last:pb-0 ${hidden ? 'opacity-60' : ''}`}>
              <div className="flex flex-wrap items-center gap-2 mb-1">
                <h4 className="text-lg font-semibold text-navy mb-0">{e.name}</h4>
                {hidden && (
                  <span className="bg-red-500 text-white text-xs font-semibold px-2 py-0.5 rounded-full">
                    Ascuns pentru public
                  </span>
                )}
              </div>
              <div className="flex flex-wrap items-center gap-3 text-xs text-gray-600 mb-2">
                {e.date && (
                  <span>
                    <i className="fa-regular fa-calendar mr-1"></i>
                    {e.date}
                  </span>
                )}
                {e.location && (
                  <span>
                    <i className="fa-solid fa-location-dot mr-1"></i>
                    {e.location}
                  </span>
                )}
              </div>
              {e.description && <p className="text-gray-700 text-sm mb-0">{e.description}</p>}
            </li>
          );
        })}
      </ul>
    </div>
  );
}

function Events() {
  const [user] = useAuthState(auth);
  const isAdmin = Boolean(user?.email && isAdminEmail(user.email));
  const [events, setEvents] = useState([]);
  const [settings, setSettings] = useState(null);
  const [showAll, setShowAll] = useState(false);

  useEffect(() => {
    Promise.all([fetchEvents(), fetchEventsSettings()])
      .then(([eventList, eventSettings]) => {
        setEvents(eventList);
        setSettings(eventSettings);
      })
      .catch((error) => console.error('Eroare la preluarea evenimentelor:', error));
  }, []);

  if (!settings) return null;

  // Publicul vede doar secțiunea activată și evenimentele neascunse.
  // Adminii văd tot, cu marcaj pe ce e ascuns, ca să poată verifica înainte de publicare.
  const sectionHidden = !settings.sectionVisible;
  if (sectionHidden && !isAdmin) return null;

  const isHiddenFn = (e) => isEventHidden(e, settings);
  const listed = isAdmin ? events : events.filter((e) => !isHiddenFn(e));
  if (listed.length === 0) return null;

  const single = listed.filter((e) => eventCategory(e) === 'eveniment');
  const annual = listed.filter((e) => eventCategory(e) === 'anual');
  const promotion = listed.filter((e) => eventCategory(e) === 'promovare');

  const visibleSingle = showAll ? single : single.slice(0, INITIAL_COUNT);
  const years = [...new Set(visibleSingle.map(eventYear))].sort((a, b) => (b ?? 0) - (a ?? 0));

  // Evenimentele sunt deja sortate descrescător, deci prima ediție din fiecare serie e cea mai recentă.
  const seriesMap = new Map();
  annual.forEach((e) => {
    const key = eventSeries(e);
    if (!seriesMap.has(key)) seriesMap.set(key, []);
    seriesMap.get(key).push(e);
  });
  const series = [...seriesMap.entries()];

  return (
    <section id="evenimente" className="py-20 bg-white">
      <div className="container mx-auto px-6">
        {isAdmin && sectionHidden && (
          <div className="mb-10 p-4 rounded-lg bg-yellow-100 border border-yellow-300 text-yellow-900 text-sm text-center">
            <i className="fa-solid fa-eye-slash mr-2"></i>
            Secțiunea Evenimente este ascunsă pentru public. O vezi doar pentru că ești autentificat ca admin — o
            poți activa din Dashboard Admin → Evenimente.
          </div>
        )}

        <h2 className="text-3xl md:text-4xl font-bold text-center text-navy mb-6 section-title">Evenimente</h2>
        <p className="text-center text-gray-600 max-w-2xl mx-auto mb-14">
          Festivaluri, târguri și evenimente unde am prezentat roboții noștri și am adus ingineria mai aproape de
          elevi, studenți și public.
        </p>

        {single.length > 0 && (
          <div className="mb-16">
            {years.map((year) => (
              <div key={year ?? 'fara-an'} className="mb-12 last:mb-0">
                <div className="flex items-center gap-4 mb-6">
                  <span className="bg-navy text-cream font-bold px-4 py-1 rounded-full">{year ?? 'Fără dată'}</span>
                  <div className="flex-grow h-1 rounded bg-gradient-to-r from-skyblue to-purple opacity-40"></div>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                  {visibleSingle
                    .filter((e) => eventYear(e) === year)
                    .map((event) => (
                      <EventCard key={event.id} event={event} hidden={isAdmin && isHiddenFn(event)} />
                    ))}
                </div>
              </div>
            ))}

            {single.length > INITIAL_COUNT && (
              <div className="mt-10 text-center">
                <button
                  onClick={() => setShowAll(!showAll)}
                  className="bg-skyblue text-navy px-8 py-3 rounded-lg font-medium hover:bg-opacity-90 transition shadow-lg"
                >
                  {showAll ? 'Arată mai puține' : 'Vezi Toate Evenimentele'}
                </button>
              </div>
            )}
          </div>
        )}

        {series.length > 0 && (
          <div className="mb-16">
            <SectionHeading
              title="Evenimente anuale"
              subtitle="Evenimentele la care revenim în fiecare an cu proiectele echipei."
            />
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {series.map(([name, editions]) => (
                <SeriesCard
                  key={name}
                  name={name}
                  editions={editions}
                  isHiddenFn={isAdmin ? isHiddenFn : () => false}
                />
              ))}
            </div>
          </div>
        )}

        {promotion.length > 0 && (
          <div>
            <SectionHeading
              title="Alte evenimente de promovare"
              subtitle="Festivaluri și expoziții unde am reprezentat echipa și facultatea."
            />
            <PromotionBlock events={promotion} isHiddenFn={isAdmin ? isHiddenFn : () => false} />
          </div>
        )}
      </div>
    </section>
  );
}

export default Events;
