import React from 'react';
import './CategoryCards.css';

const CategoryCards = ({ onCategoryClick }) => {
  const categories = ['Plumber', 'Electrician', 'Painter', 'Contractor', 'Carpenter'];

  return (
    <div className="categories-section">
      <h2 className="categories-title">Browse Categories</h2>
      <div className="categories">
        {categories.map((category) => (
          <button key={category} className="category-card" onClick={() => onCategoryClick(category)}>
            {category}
          </button>
        ))}
      </div>
    </div>
  );
};

export default CategoryCards;