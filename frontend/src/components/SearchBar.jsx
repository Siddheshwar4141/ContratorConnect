import React, { useState } from 'react';

const SearchBar = ({ onSearch = () => {} }) => {
  const [location, setLocation] = useState('');
  const [type, setType] = useState('');

  const handleLocationChange = (e) => {
    const newLocation = e.target.value;
    setLocation(newLocation);
    onSearch(newLocation, type);   // ✅ typing करताच filter
  };

  const handleTypeChange = (e) => {
    const newType = e.target.value;
    setType(newType);
    onSearch(location, newType);   // ✅ select करताच filter
  };

  return (
    <div className="search-bar">
      <input
        type="text"
        placeholder="Enter Location..."
        value={location}
        onChange={handleLocationChange}
      />
      <select value={type} onChange={handleTypeChange}>
        <option value="">Select Contractor Type</option>
        <option value="plumber">Plumber</option>
        <option value="electrician">Electrician</option>
        <option value="contractor">Contractor</option>
        <option value="painter">Painter</option>
        <option value="carpenter">Carpenter</option>
      </select>
      {/* ✅ Button फक्त दिसणार, पण काम करणार नाही */}
      <button>🔍 Search</button>
    </div>
  );
};

export default SearchBar;
