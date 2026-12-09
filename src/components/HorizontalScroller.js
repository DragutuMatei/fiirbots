import React, { useEffect, useRef, useState } from 'react';

// Carusel orizontal: se derulează cu degetul / trackpad-ul sau cu săgețile.
// itemClassName stabilește lățimea fiecărui card.
function HorizontalScroller({ children, itemClassName = 'w-[85%] sm:w-[60%] lg:w-[32%]', dark = false }) {
  const ref = useRef(null);
  const [canLeft, setCanLeft] = useState(false);
  const [canRight, setCanRight] = useState(false);

  const update = () => {
    const el = ref.current;
    if (!el) return;
    setCanLeft(el.scrollLeft > 4);
    setCanRight(el.scrollLeft + el.clientWidth < el.scrollWidth - 4);
  };

  useEffect(() => {
    update();
    window.addEventListener('resize', update);
    return () => window.removeEventListener('resize', update);
  }, [children]);

  const scroll = (dir) => {
    const el = ref.current;
    if (el) el.scrollBy({ left: dir * el.clientWidth * 0.9, behavior: 'smooth' });
  };

  const btn = `absolute top-1/2 -translate-y-1/2 z-10 w-10 h-10 rounded-full shadow-lg flex items-center justify-center transition ${
    dark ? 'bg-cream text-navy hover:bg-skyblue' : 'bg-navy text-cream hover:bg-purple'
  }`;

  return (
    <div className="relative">
      {canLeft && (
        <button type="button" onClick={() => scroll(-1)} className={`${btn} -left-3 md:-left-5`} aria-label="Înapoi">
          <i className="fa-solid fa-chevron-left" />
        </button>
      )}
      <div ref={ref} onScroll={update} className="flex gap-6 overflow-x-auto snap-x snap-mandatory pb-4 scroll-smooth">
        {React.Children.map(children, (child) => (
          <div className={`snap-start shrink-0 ${itemClassName}`}>{child}</div>
        ))}
      </div>
      {canRight && (
        <button type="button" onClick={() => scroll(1)} className={`${btn} -right-3 md:-right-5`} aria-label="Înainte">
          <i className="fa-solid fa-chevron-right" />
        </button>
      )}
    </div>
  );
}

export default HorizontalScroller;
