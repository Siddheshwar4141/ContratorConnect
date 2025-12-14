import React, { useState } from 'react';
import { motion } from 'framer-motion';
import './UserDashboard.css';

const UserDashboard = () => {
  const [darkMode, setDarkMode] = useState(false);
  const [search, setSearch] = useState("");
  const [notifications, setNotifications] = useState([
    "Your booking with Sateesh is confirmed!",
    "New contractor added in your area",
    "Your service is scheduled for tomorrow"
  ]);

  const bookings = [
    { id: 1, contractor: "Sateesh Reddy", date: "17 Sep 2025", time: "10:00 AM", status: "Upcoming" },
    { id: 2, contractor: "Mohan Patil", date: "15 Sep 2025", time: "02:30 PM", status: "Completed" },
  ];

  const favorites = ["Sateesh Reddy", "Mohan Patil", "Rajesh Kumar", "Anil Sharma"];

  const handleCancel = (id) => {
    setNotifications(prev => [`Booking #${id} cancelled`, ...prev.slice(0, 4)]);
  };

  const filteredFavorites = favorites.filter(fav =>
    fav.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className={`dashboard-master ${darkMode ? 'dark-mode' : ''}`}>
      {/* Animated Background */}
      <div className="bg-animation"></div>

      <div className="dashboard-container">
        {/* Header */}
        <motion.header 
          initial={{ y: -60, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          className="dashboard-header"
        >
          <h1 className="dashboard-title">My Dashboard</h1>
          <button onClick={() => setDarkMode(!darkMode)} className="mode-toggle">
            {darkMode ? <i className="fas fa-sun"></i> : <i className="fas fa-moon"></i>}
          </button>
        </motion.header>

        {/* Main Grid */}
        <div className="dashboard-grid">

          {/* Profile Card */}
          <motion.div 
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.2 }}
            className="profile-card"
          >
            <div className="avatar-circle">
              <span>V</span>
            </div>
            <h2>Vikram Lale</h2>
            <p>vikram@example.com</p>
            <div className="profile-stats">
              <div className="stat-item purple">
                <span className="stat-number">12</span>
                <span>Bookings</span>
              </div>
              <div className="stat-item pink">
                <span className="stat-number">5</span>
                <span>Favorites</span>
              </div>
            </div>
          </motion.div>

          {/* Quick Stats */}
          <motion.div 
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="stats-grid"
          >
            <div className="stat-card emerald">
              <div className="icon-circle"><i className="fas fa-calendar-check"></i></div>
              <h3>3</h3>
              <p>Upcoming</p>
            </div>
            <div className="stat-card blue">
              <div className="icon-circle"><i className="fas fa-check-circle"></i></div>
              <h3>9</h3>
              <p>Completed</p>
            </div>
            <div className="stat-card pink">
              <div className="icon-circle"><i className="fas fa-heart"></i></div>
              <h3>{favorites.length}</h3>
              <p>Favorites</p>
            </div>
            <div className="stat-card purple">
              <div className="icon-circle"><i className="fas fa-bell"></i></div>
              <h3>{notifications.length}</h3>
              <p>Alerts</p>
            </div>
          </motion.div>

          {/* Bookings */}
          <motion.div 
            initial={{ opacity: 0, x: -40 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.4 }}
            className="bookings-card"
          >
            <h2><i className="fas fa-calendar-alt"></i> My Bookings</h2>
            <div className="bookings-list">
              {bookings.map((b, i) => (
                <motion.div 
                  key={b.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.5 + i * 0.1 }}
                  className={`booking-item ${b.status.toLowerCase()}`}
                >
                  <div className="booking-info">
                    <h4>{b.contractor}</h4>
                    <p><i className="fas fa-clock"></i> {b.date} • {b.time}</p>
                  </div>
                  <div className="booking-actions">
                    <span className={`status ${b.status.toLowerCase()}`}>
                      {b.status}
                    </span>
                    {b.status === "Upcoming" && (
                      <button onClick={() => handleCancel(b.id)} className="cancel-btn">
                        <i className="fas fa-times"></i>
                      </button>
                    )}
                  </div>
                </motion.div>
              ))}
            </div>
          </motion.div>

          {/* Favorites */}
          <motion.div 
            initial={{ opacity: 0, x: 40 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.6 }}
            className="favorites-card"
          >
            <h2><i className="fas fa-heart"></i> Favorite Contractors</h2>
            <div className="search-container">
              <i className="fas fa-search"></i>
              <input 
                type="text" 
                placeholder="Search favorites..." 
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
            <div className="favorites-list">
              {filteredFavorites.map((name, i) => (
                <motion.div 
                  key={i}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.7 + i * 0.05 }}
                  className="favorite-item"
                >
                  <div className="favorite-info">
                    <div className="fav-avatar">{name.charAt(0)}</div>
                    <span>{name}</span>
                  </div>
                  <button className="remove-btn">
                    <i className="fas fa-trash-alt"></i>
                  </button>
                </motion.div>
              ))}
            </div>
          </motion.div>

          {/* Notifications */}
          <motion.div 
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.8 }}
            className="notifications-card"
          >
            <h2><i className="fas fa-bell"></i> Recent Notifications</h2>
            <div className="notifications-grid">
              {notifications.map((n, i) => (
                <motion.div 
                  key={i}
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: 0.9 + i * 0.1 }}
                  className="notification-item"
                >
                  <div className="notif-icon">
                    <i className="fas fa-info-circle"></i>
                  </div>
                  <p>{n}</p>
                </motion.div>
              ))}
            </div>
          </motion.div>

        </div>
      </div>
    </div>
  );
};

export default UserDashboard;