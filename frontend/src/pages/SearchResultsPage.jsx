import React, { useState } from "react";
import MapView from "../components/MapView";

const contractors = [
  { name: "Sateesh Reddy", location: "Hyderabad" },
  { name: "Mohan Patil", location: "Pune" },
  { name: "Amit Sharma", location: "Delhi" },
  { name: "Rahul Verma", location: "Mumbai" },
];

const SearchResultsPage = () => {
  const [location, setLocation] = useState("");

  // Filter contractors by location
  const filteredContractors = contractors.filter((c) =>
    c.location.toLowerCase().includes(location.toLowerCase())
  );

  return (
    <div style={{ padding: "20px" }}>
      {/* Search Bar */}
      <div className="search-bar" style={{ marginBottom: "20px" }}>
        <input
          type="text"
          placeholder="Enter Location..."
          value={location}
          onChange={(e) => setLocation(e.target.value)} // ✅ Typing updates instantly
          style={{
            padding: "10px",
            width: "300px",
            borderRadius: "8px",
            border: "1px solid #ccc",
          }}
        />
      </div>

      {/* Contractors List */}
      <div>
        <h2>Contractors</h2>
        {filteredContractors.length > 0 ? (
          <ul>
            {filteredContractors.map((c, i) => (
              <li key={i}>
                {c.name} — <b>{c.location}</b>
              </li>
            ))}
          </ul>
        ) : (
          <p>No contractors found</p>
        )}
      </div>

      {/* Show Map if location entered */}
      {location && (
        <div style={{ marginTop: "20px" }}>
          <MapView address={location} />
        </div>
      )}
    </div>
  );
};

export default SearchResultsPage;
