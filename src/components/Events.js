import React, { useEffect, useState } from 'react';
import { useAuthState } from 'react-firebase-hooks/auth';
import { auth, isAdminEmail } from '../firebase';
import { eventYear, fetchEvents, fetchEventsSettings, isEventHidden } from '../eventsStore';

const INITIAL_COUNT = 6;

// Imaginile Cloudinary sunt decupate automat la 16:9, pe zona de interes.
const cardImage = (url) =>
  url && url.includes('res.cloudinary.com') && url.includes('/upload/')
    ? url.replace('/upload/', '/upload/c_fill,g_auto,ar_16:9,w_960,q_auto,f_auto/')
    : url;

function EventCard({ event, hidden }) {
  return (
    <article
      className={`group bg-cream rounded-xl shadow-md overflow-hidden flex flex-col hover:shadow-xl transition-shadow relative ${
        hidden ? 'opacity-60 outline-dashed outline-2 outline-red-400' : ''
      }`}
    >
      {hidden && (
        <span className="absolute top-3 left-3 z-10 bg-red-500 text-white text-xs font-semibold px-3 py-1 rounded-full shadow">
          Ascuns pentru public
        </span>
      )}
      <div className="w-full aspect-video overflow-hidden shrink-0">
        {event.imageUrl ? (
          <img
            src={cardImage(event.imageUrl)}
            alt={event.name}
            loading="lazy"
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="w-full h-full bg-gradient-to-br from-navy to-purple flex flex-col items-center justify-center text-cream">
            <i className="fa-solid fa-people-group text-4xl opacity-80 mb-2"></i>
            <span className="text-sm font-medium opacity-80 px-4 text-center">{event.name}</span>
          </div>
        )}
      </div>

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

        {event.highlights?.length > 0 && (
          <div className="flex flex-wrap gap-2 mt-auto">
            {event.highlights.map((tag) => (
              <span key={tag} className="bg-skyblue text-navy text-xs px-3 py-1 rounded-full font-medium">
                {tag}
              </span>
            ))}
          </div>
        )}
      </div>
    </article>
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

  const listed = isAdmin ? events : events.filter((e) => !isEventHidden(e, settings));
  if (listed.length === 0) return null;

  const visible = showAll ? listed : listed.slice(0, INITIAL_COUNT);
  const years = [...new Set(visible.map(eventYear))].sort((a, b) => (b ?? 0) - (a ?? 0));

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

        {years.map((year) => (
          <div key={year ?? 'fara-an'} className="mb-12 last:mb-0">
            <div className="flex items-center gap-4 mb-6">
              <span className="bg-navy text-cream font-bold px-4 py-1 rounded-full">{year ?? 'Fără dată'}</span>
              <div className="flex-grow h-1 rounded bg-gradient-to-r from-skyblue to-purple opacity-40"></div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {visible
                .filter((e) => eventYear(e) === year)
                .map((event) => (
                  <EventCard key={event.id} event={event} hidden={isAdmin && isEventHidden(event, settings)} />
                ))}
            </div>
          </div>
        ))}

        {listed.length > INITIAL_COUNT && (
          <div className="mt-14 text-center">
            <button
              onClick={() => setShowAll(!showAll)}
              className="bg-skyblue text-navy px-8 py-3 rounded-lg font-medium hover:bg-opacity-90 transition shadow-lg"
            >
              {showAll ? 'Arată mai puține' : 'Vezi Toate Evenimentele'}
            </button>
          </div>
        )}
      </div>
    </section>
  );
}

export default Events;
