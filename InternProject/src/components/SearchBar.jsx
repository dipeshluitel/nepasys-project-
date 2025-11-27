import React from 'react';
import '../styles/search.css';

export default function SearchBar({ value, onChange }) {
  return (
    <div className="search">
      <input
        type="search"
        placeholder="Search products..."
        value={value}
        onChange={(e) => onChange(e.target.value)}
      />
    </div>
  );
}
