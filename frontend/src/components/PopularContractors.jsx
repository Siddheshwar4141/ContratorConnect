import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import VanillaTilt from 'vanilla-tilt';
import { motion } from 'framer-motion';
import './PopularContractors.css';
import Footer from "./Footer";

const PopularContractors = ({ categoryFilter = '', locationFilter = '' }) => {
  const [contractors, setContractors] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    axios.get('http://localhost:5000/api/contractors/approved')
      .then(res => {
        // backend मधून photoCloudinary येत असेल तर तेच वापर
        const data = res.data.contractors || res.data;
        setContractors(data);
      })
      .catch(err => console.error("API Error:", err))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    VanillaTilt.init(document.querySelectorAll(".tilt-card"), {
      max: 15,
      speed: 400,
      glare: true,
      "max-glare": 0.5,
    });
  }, [contractors]);

  const filtered = contractors.filter(c => {
    const matchCategory = !categoryFilter || 
      c.category?.toLowerCase().includes(categoryFilter.toLowerCase()) || 
      c.contractorType?.toLowerCase().includes(categoryFilter.toLowerCase());

    const matchLocation = !locationFilter || 
      c.location?.toLowerCase().includes(locationFilter.toLowerCase());

    return matchCategory && matchLocation;
  });

  if (loading) return (
    <div className="loading-pro">
      <div className="neon-spinner"></div>
      <p>Loading Premium Contractors...</p>
    </div>
  );

  return (
    <div className="pro-container">
      <div className="particles">
        {[...Array(20)].map((_, i) => (
          <span key={i} style={{ '--i': i }}></span>
        ))}
      </div>

      <motion.h2 
        initial={{ y: -50, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        className="pro-title"
      >
        {categoryFilter 
          ? `${categoryFilter.charAt(0).toUpperCase() + categoryFilter.slice(1)} Masters ${locationFilter ? `in ${locationFilter}` : ''}`
          : `Elite Contractors ${locationFilter ? `in ${locationFilter}` : ''}`
        }
      </motion.h2>

      <div className="pro-grid">
        {filtered.length === 0 ? (
          <div className="no-results">
            <h3>No contractors found</h3>
            <p>Try different category or location</p>
          </div>
        ) : (
          filtered.map((contractor, index) => (
            <motion.div
              key={contractor._id}
              initial={{ opacity: 0, y: 100 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              className="tilt-card"
              data-tilt
            >
              <div className="premium-card">
                <div className="card-glow"></div>
                
                <div className="circle-logo-container">
                  <div className="circle-logo">
                    {/* फक्त हा एक बदल केला → photoCloudinary वापरला */}
                    <img 
                      src={
                        contractor.photoCloudinary 
                          ? contractor.photoCloudinary 
                          : `https://i.pravatar.cc/400?u=${contractor._id}`
                      }
                      alt={contractor.fullName}
                      className="circle-logo-img"
                      onError={(e) => {
                        e.target.src = `https://i.pravatar.cc/400?u=${contractor._id}`;
                      }}
                    />
                  </div>
                  <div className="verified-badge-pro">
                    Verified
                  </div>
                </div>

                <div className="card-body-pro">
                  <h3>{contractor.fullName}</h3>
                  <p className="pro-role">{contractor.contractorType || contractor.category}</p>
                  
                  <div className="location-pro">
                    <span>Location</span> {contractor.location}
                  </div>

                  <div className="rating-pro">
                    ★★★★☆ <span className="rating-text">4.9</span>
                  </div>

                  <div className="price-pro">
                    Starting from <strong>₹499/-</strong>
                  </div>

                  <Link 
                    to={`/contractor-booking/${contractor._id}`} 
                    state={{ contractor }} 
                    className="hire-btn-link"
                  >
                    <button className="hire-btn">
                      <span>Book Now</span>
                      <div className="btn-glow"></div>
                    </button>
                  </Link>
                </div>
              </div>
            </motion.div>
          ))
        )}
      </div>
      <Footer/>
    </div>
  );
};

export default PopularContractors;