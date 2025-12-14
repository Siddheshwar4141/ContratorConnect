import React from 'react';
import './CategoryCards.css';

const CategoryCards = () => {
  const categories = ['Plumber', 'Electrician', 'Painter', 'Contractor', 'Carpenter'];

  return (
    <div className="categories-section">
      <h2 className="categories-title">Categories</h2>
      <div className="categories">
        {categories.map((category) => (
          <div key={category} className="glass-card category-card">
            {category}
          </div>
        ))}
      </div>
    </div>
  );
};

export default CategoryCards;
