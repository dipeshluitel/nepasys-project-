import React from 'react';
import '../styles/category.css';

export default function CategoryFilter({ categories, value, onChange }) {
  return (
    <div className="category-filter">
      <label>Category:</label>
      <select value={value} onChange={(e) => onChange(e.target.value)}>
        {categories.map((c) => <option key={c} value={c}>{c}</option>)}
      </select>
    </div>
  );
}
