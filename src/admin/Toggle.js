import React from 'react';

export default function Toggle({ checked, onChange, label, disabled }) {
  return (
    <label className={`inline-flex items-center gap-3 ${disabled ? 'opacity-50' : 'cursor-pointer'}`}>
      <span className="relative inline-block w-11 h-6">
        <input
          type="checkbox"
          className="sr-only peer"
          checked={checked}
          disabled={disabled}
          onChange={(e) => onChange(e.target.checked)}
        />
        <span className="absolute inset-0 rounded-full bg-gray-300 peer-checked:bg-green-500 transition"></span>
        <span className="absolute left-1 top-1 w-4 h-4 rounded-full bg-white shadow transition peer-checked:translate-x-5"></span>
      </span>
      {label && <span className="text-gray-800">{label}</span>}
    </label>
  );
}
