import React from 'react';

// Banner afișat doar adminilor peste o secțiune ascunsă pentru public.
function HiddenSectionNotice({ name, where }) {
  return (
    <div className="mb-8 p-4 rounded-lg bg-yellow-100 border border-yellow-300 text-yellow-900 text-sm text-center">
      <i className="fa-solid fa-eye-slash mr-2"></i>
      {name} este ascunsă pentru public. O vezi doar pentru că ești autentificat ca admin — o poți activa din Dashboard Admin → {where}.
    </div>
  );
}

export default HiddenSectionNotice;
