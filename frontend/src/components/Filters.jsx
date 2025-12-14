import React from 'react';

const Filters = () => {
  return (
    <div className="filters">
      <label>
        <input type="checkbox" /> Verified
      </label>
      <label>
        Price Range: <input type="range" min="0" max="5000" />
      </label>
      <label>
        Experience: <input type="range" min="0" max="20" />
      </label>
      <label>
        Rating: <input type="range" min="0" max="5" step="0.1" />
      </label>
    </div>
  );
};

export default Filters;