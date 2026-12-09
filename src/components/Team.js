import React, { useState, useEffect } from 'react';
import { db } from '../firebase';
import { collection, getDocs } from 'firebase/firestore';
import { memberGroup, sortMembers } from '../teamStore';

function Avatar({ member, className = '' }) {
  return (
    <div className={`flex items-center justify-center bg-skyblue overflow-hidden shrink-0 ${className}`}>
      {member.imageUrl ? (
        <img
          src={member.imageUrl}
          alt={member.name}
          className="w-full h-full object-cover object-top transition-transform duration-500 group-hover:scale-105"
        />
      ) : (
        <svg className="w-1/3 h-1/3 text-navy opacity-50" viewBox="0 0 100 100" fill="currentColor" xmlns="http://www.w3.org/2000/svg">
          <circle cx="50" cy="35" r="20" />
          <path d="M50,60 C33.4315,60 20,73.4315 20,90 L80,90 C80,73.4315 66.5685,60 50,60 Z" />
        </svg>
      )}
    </div>
  );
}

function SocialLinks({ member }) {
  const links = member.socialLinks || {};
  if (!links.facebook && !links.linkedin) return null;
  return (
    <div className="flex justify-center space-x-4 mt-4">
      {links.facebook && (
        <a href={links.facebook} target="_blank" rel="noopener noreferrer" className="text-purple hover:text-navy transition" aria-label="Facebook">
          <i className="fab fa-facebook-f w-5 h-5" />
        </a>
      )}
      {links.linkedin && (
        <a href={links.linkedin} target="_blank" rel="noopener noreferrer" className="text-purple hover:text-navy transition" aria-label="LinkedIn">
          <i className="fab fa-linkedin-in w-5 h-5" />
        </a>
      )}
    </div>
  );
}

// Descriere scurtată, cu „Citește mai mult” când e lungă.
function Description({ text, clamp = 4 }) {
  const [open, setOpen] = useState(false);
  if (!text) return null;
  const long = text.length > 220;
  return (
    <div className="text-left">
      <p className={`text-gray-700 text-sm leading-relaxed ${long && !open ? `line-clamp-${clamp}` : ''}`}>{text}</p>
      {long && (
        <button onClick={() => setOpen((v) => !v)} className="text-purple text-sm font-medium mt-1 hover:text-navy">
          {open ? 'Mai puțin' : 'Citește mai mult'}
        </button>
      )}
    </div>
  );
}

function WideCard({ member }) {
  return (
    <div className="team-member bg-cream rounded-xl overflow-hidden shadow-lg group flex flex-col sm:flex-row">
      <Avatar member={member} className="w-full sm:w-48 aspect-square sm:aspect-auto sm:min-h-full" />
      <div className="p-6 flex flex-col flex-grow">
        <h3 className="text-xl font-bold text-navy">{member.name}</h3>
        <p className="text-purple font-medium mb-3">{member.role}</p>
        <Description text={member.description} clamp={6} />
        <SocialLinks member={member} />
      </div>
    </div>
  );
}

function MemberCard({ member }) {
  return (
    <div className="team-member bg-cream rounded-xl overflow-hidden shadow-lg text-center group flex flex-col">
      <Avatar member={member} className="w-full aspect-square" />
      <div className="p-6 flex flex-col flex-grow">
        <h3 className="text-xl font-bold text-navy">{member.name}</h3>
        <p className="text-gray-600 text-sm mb-3">{member.role}</p>
        <Description text={member.description} />
        <div className="mt-auto">
          <SocialLinks member={member} />
        </div>
      </div>
    </div>
  );
}

function Team() {
  const [teamMembers, setTeamMembers] = useState([]);
  const [showAll, setShowAll] = useState(false);

  useEffect(() => {
    const fetchTeamMembers = async () => {
      try {
        const querySnapshot = await getDocs(collection(db, 'teamMembers'));
        const membersData = querySnapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
        setTeamMembers(sortMembers(membersData.filter((m) => !m.hidden)));
      } catch (error) {
        console.error('Eroare la preluarea membrilor:', error);
      }
    };
    fetchTeamMembers();
  }, []);

  const coordinators = teamMembers.filter((m) => memberGroup(m) === 'coordonator');
  const mentors = teamMembers.filter((m) => memberGroup(m) === 'mentor');
  const members = teamMembers.filter((m) => memberGroup(m) === 'membru');
  const subtitle = 'text-2xl font-bold text-skyblue mb-6';

  return (
    <section id="echipa" className="py-20 bg-navy">
      <div className="container mx-auto px-6">
        <h2 className="text-3xl md:text-4xl font-bold text-center text-cream mb-16 section-title">Echipa Noastră</h2>

        {coordinators.length > 0 && (
          <div className="mb-16">
            <h3 className={subtitle}>Coordonatori</h3>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              {coordinators.map((m) => <WideCard key={m.id} member={m} />)}
            </div>
          </div>
        )}

        {mentors.length > 0 && (
          <div className="mb-16">
            <h3 className={subtitle}>Peer mentori</h3>
            <p className="text-cream mb-6 max-w-3xl">
              Membrii cu cea mai multă experiență, care au crescut odată cu echipa și au trecut la un alt nivel: acum îi îndrumă pe colegii mai tineri și ajută la coordonarea echipei, alături de coordonatori.
            </p>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              {mentors.map((m) => <WideCard key={m.id} member={m} />)}
            </div>
          </div>
        )}

        {members.length > 0 && (
          <div>
            <h3 className={subtitle}>Membrii echipei</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-8">
              {members.slice(0, showAll ? members.length : 8).map((m) => <MemberCard key={m.id} member={m} />)}
            </div>
            {!showAll && members.length > 8 && (
              <div className="mt-16 text-center">
                <button onClick={() => setShowAll(true)} className="bg-skyblue text-navy px-8 py-3 rounded-lg font-medium hover:bg-opacity-90 transition shadow-lg">
                  Vezi Întreaga Echipă
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
}

export default Team;
