import React, { useState } from 'react';
import { useAuthState } from 'react-firebase-hooks/auth';
import { auth, isAdminEmail } from '../firebase';
import { ARTICLE_CATEGORIES, useResearch } from '../researchStore';
import { useSections } from '../sectionsStore';
import HorizontalScroller from './HorizontalScroller';
import HiddenSectionNotice from './HiddenSectionNotice';

const RESEARCH_LINK = 'https://linktr.ee/FIIRBots_Research';

function Research() {
  const { articles, awards } = useResearch();
  const [showAllAwards, setShowAllAwards] = useState(false);
  const visibleAwards = showAllAwards ? awards : awards.slice(0, 6);
  const sections = useSections();
  const [user] = useAuthState(auth);
  const isAdmin = Boolean(user?.email && isAdminEmail(user.email));

  if (!sections.researchVisible && !isAdmin) return null;

  return (
    <section id="cercetare" className="py-20 bg-white">
      <div className="container mx-auto px-6">
        {!sections.researchVisible && <HiddenSectionNotice name="Secțiunea Cercetare și publicații" where="Cercetare și publicații" />}
        <h2 className="text-3xl md:text-4xl font-bold text-center text-navy mb-6 section-title">Cercetare și publicații</h2>
        <p className="text-gray-700 text-lg text-center max-w-3xl mx-auto mb-12">
          Pe lângă competițiile de robotică, membrii FIIRBots transformă proiectele în lucrări științifice. Studenții își susțin lucrările la Sesiunea de Comunicări Științifice Studențești și la Student Design &amp; Manufacturing Competition, iar cele mai valoroase rezultate sunt publicate, împreună cu coordonatorii, în reviste și conferințe internaționale, cu teme precum Digital Twin, IIoT, Realitate Augmentată și Virtuală, Computer Vision, soft robotics și fabricație aditivă.
        </p>

        <h3 className="text-2xl font-bold text-navy mb-6">
          Articole științifice publicate <span className="text-purple">({articles.length})</span>
        </h3>
        <div className="space-y-10 mb-16">
          {ARTICLE_CATEGORIES.map((cat) => {
            const list = articles.filter((a) => (a.category || 'indexate') === cat.key);
            if (list.length === 0) return null;
            return (
              <div key={cat.key}>
                <h4 className="text-lg font-semibold text-purple mb-4">{cat.label}</h4>
                <HorizontalScroller>
                  {list.map((a, i) => (
                    <div key={`${a.title}-${i}`} className="h-full bg-cream rounded-xl p-5 shadow-md flex flex-col">
                      <p className="font-semibold text-navy leading-snug mb-2">„{a.title}”</p>
                      {a.authors && <p className="text-sm text-gray-600 mb-1">{a.authors}</p>}
                      <p className="text-sm text-gray-700 mb-3">
                        {a.venue}
                        {a.year ? `, ${a.year}` : ''}
                      </p>
                      {a.url && (
                        <a
                          href={a.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="mt-auto self-start text-sm font-medium text-purple hover:text-navy transition"
                        >
                          Citește articolul →
                        </a>
                      )}
                    </div>
                  ))}
                </HorizontalScroller>
              </div>
            );
          })}
        </div>

        {awards.length > 0 && (
          <>
            <h3 className="text-2xl font-bold text-navy mb-6">Lucrări studențești premiate (2024–2026)</h3>
            <div className="overflow-x-auto rounded-xl shadow-md mb-6">
              <table className="w-full text-left bg-cream">
                <thead className="bg-navy text-cream">
                  <tr>
                    <th className="p-4 font-semibold whitespace-nowrap">Ediție</th>
                    <th className="p-4 font-semibold">Lucrare</th>
                    <th className="p-4 font-semibold">Distincție</th>
                  </tr>
                </thead>
                <tbody>
                  {visibleAwards.map((w, i) => (
                    <tr key={`${w.edition}-${i}`} className="border-t border-lavender">
                      <td className="p-4 text-navy font-medium whitespace-nowrap align-top">{w.edition}</td>
                      <td className="p-4 text-gray-700 align-top">{w.work}</td>
                      <td className="p-4 text-purple font-semibold align-top">{w.award}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {awards.length > 6 && (
              <div className="text-center mb-10">
                <button
                  onClick={() => setShowAllAwards((v) => !v)}
                  className="bg-skyblue text-navy px-8 py-3 rounded-lg font-medium hover:bg-opacity-90 transition shadow-lg"
                >
                  {showAllAwards ? 'Arată mai puține' : 'Vezi toate lucrările premiate'}
                </button>
              </div>
            )}
          </>
        )}

        <p className="text-center text-gray-700">
          Lista completă și actualizată a lucrărilor:{' '}
          <a href={RESEARCH_LINK} target="_blank" rel="noopener noreferrer" className="text-purple font-semibold hover:text-navy">
            linktr.ee/FIIRBots_Research
          </a>
        </p>
      </div>
    </section>
  );
}

export default Research;
