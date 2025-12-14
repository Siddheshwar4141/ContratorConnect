import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import './ContractorDashboard.css';

const ContractorDashboard = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  const token = localStorage.getItem("contractorToken");

  useEffect(() => {
    if (!token) {
      alert("Login करा भावा!");
      navigate("/");
      return;
    }

    fetch("http://localhost:5000/api/contractors/dashboard", {
      headers: {
        "Authorization": `Bearer ${token}`,
        "Content-Type": "application/json"
      }
    })
      .then(res => res.json())
      .then(res => {
        if (res.success) {
          setData(res);
        } else {
          alert(res.message || "Session expired");
          localStorage.clear();
          navigate("/");
        }
      })
      .catch(() => {
        alert("Server बंद आहे का?");
      })
      .finally(() => setLoading(false));
  }, [token, navigate]);

  const handleBookingAction = async (bookingId, action) => {
    try {
      const res = await fetch(`http://localhost:5000/api/contractors/booking/${bookingId}/${action}`, {
        method: "POST",
        headers: { "Authorization": `Bearer ${token}` }
      });
      const result = await res.json();

      if (result.success) {
        setData(prev => ({
          ...prev,
          bookingRequests: prev.bookingRequests.map(b =>
            b._id === bookingId ? { ...b, status: action === "accept" ? "accepted" : "rejected" } : b
          )
        }));
      }
    } catch (err) {
      alert("Action failed");
    }
  };

  const handleLogout = () => {
    localStorage.clear();
    navigate("/");
  };

  if (loading) {
    return (
      <div className="loading-container">
        <div className="loader-wrapper">
          <div className="spinner"></div>
          <p className="loading-text">Loading Dashboard...</p>
        </div>
      </div>
    );
  }

  if (!data) return null;

  return (
    <div className="dashboard-wrapper">
      {/* Header */}
      <div className="dashboard-header">
        <div className="header-content">
          <div className="header-info">
            <h1 className="header-title">नमस्कार, {data.contractor.fullName}!</h1>
            <div className="header-meta">
              <span className="meta-item">
                <svg className="icon-small" fill="currentColor" viewBox="0 0 20 20">
                  <path d="M2.003 5.884L10 9.882l7.997-3.998A2 2 0 0016 4H4a2 2 0 00-1.997 1.884z"/>
                  <path d="M18 8.118l-8 4-8-4V14a2 2 0 002 2h12a2 2 0 002-2V8.118z"/>
                </svg>
                {data.contractor.email}
              </span>
              <span className="meta-divider">•</span>
              <span className="category-badge">{data.contractor.category}</span>
            </div>
          </div>
          <button onClick={handleLogout} className="logout-btn">
            Logout
          </button>
        </div>
      </div>

      <div className="dashboard-container">
        {/* Stats Grid */}
        <div className="stats-grid pro-info">
          <div className="stat-card earnings-card">
            <div className="stat-icon-wrapper earnings-icon">
              <svg className="stat-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <h3 className="stat-value">₹{data.stats.earningsThisMonth}</h3>
            <p className="stat-label">या महिन्याची कमाई</p>
          </div>

          <div className="stat-card bookings-card">
            <div className="stat-icon-wrapper bookings-icon">
              <svg className="stat-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
              </svg>
            </div>
            <h3 className="stat-value">{data.stats.totalBookings}</h3>
            <p className="stat-label">एकूण बुकिंग्स</p>
          </div>

          <div className="stat-card pending-card">
            <div className="stat-icon-wrapper pending-icon">
              <svg className="stat-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <h3 className="stat-value">{data.stats.pendingBookings}</h3>
            <p className="stat-label">पेंडिंग रिक्वेस्ट</p>
          </div>

          <div className="stat-card rating-card">
            <div className="stat-icon-wrapper rating-icon">
              <svg className="stat-icon" fill="currentColor" viewBox="0 0 20 20">
                <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
              </svg>
            </div>
            <h3 className="stat-value">★ {data.stats.rating}</h3>
            <p className="stat-label">सरासरी रेटिंग</p>
          </div>
        </div>

        {/* Bookings Section */}
        <div className="bookings-section">
          <div className="section-header">
            <div className="section-icon-wrapper">
              <svg className="section-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
            </div>
            <h2 className="section-title">नवीन बुकिंग रिक्वेस्ट</h2>
          </div>

          {data.bookingRequests.length === 0 ? (
            <div className="no-requests">
              <div className="no-requests-icon">
                <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <p className="no-requests-title">सर्व काही अप-टू-डेट आहे! 🎉</p>
              <p className="no-requests-subtitle">कोणतीही नवीन रिक्वेस्ट नाही</p>
            </div>
          ) : (
            <div className="booking-list">
              {data.bookingRequests.map(req => (
                <div key={req._id} className={`booking-card ${req.status}`}>
                  <div className="status-badge">{req.status}</div>

                  <div className="booking-content">
                    <div className="user-info">
                      <div className="user-avatar">
                        <svg fill="currentColor" viewBox="0 0 20 20">
                          <path fillRule="evenodd" d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z" clipRule="evenodd" />
                        </svg>
                      </div>
                      <div>
                        <h3 className="user-name">{req.userName}</h3>
                        <p className="user-phone">
                          <svg fill="currentColor" viewBox="0 0 20 20">
                            <path d="M2 3a1 1 0 011-1h2.153a1 1 0 01.986.836l.74 4.435a1 1 0 01-.54 1.06l-1.548.773a11.037 11.037 0 006.105 6.105l.774-1.548a1 1 0 011.059-.54l4.435.74a1 1 0 01.836.986V17a1 1 0 01-1 1h-2C7.82 18 2 12.18 2 5V3z" />
                          </svg>
                          {req.userPhone}
                        </p>
                      </div>
                    </div>

                    <div className="message-box">
                      <p className="message-text">"{req.userMessage}"</p>
                    </div>

                    <div className="booking-time">
                      <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                      {new Date(req.createdAt).toLocaleString('en-IN', { 
                        dateStyle: 'medium', 
                        timeStyle: 'short' 
                      })}
                    </div>

                    {req.status === "pending" && (
                      <div className="booking-actions">
                        <button 
                          onClick={() => handleBookingAction(req._id, "accept")}
                          className="accept-btn"
                        >
                          Accept
                        </button>
                        <button 
                          onClick={() => handleBookingAction(req._id, "reject")}
                          className="reject-btn"
                        >
                          Reject
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ContractorDashboard;