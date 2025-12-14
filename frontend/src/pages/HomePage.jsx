import React, { useState, useRef } from 'react';
import { Link } from 'react-router-dom';
import './HomePage.css';
import PopularContractors from '../components/PopularContractors';
import LoginSignup from './LoginSignup'; // updated component (login + otp)

const HomePage = () => {
  const [showAddContractor, setShowAddContractor] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [selectedType, setSelectedType] = useState('');
  const [showProfilePopup, setShowProfilePopup] = useState(false);
  const [showLoginPopup, setShowLoginPopup] = useState(false);
  const [contractorData, setContractorData] = useState(null);
  const [loading, setLoading] = useState(false);

  // Filter states
  const [categoryFilter, setCategoryFilter] = useState('');
  const [locationFilter, setLocationFilter] = useState('');

  const [photoName, setPhotoName] = useState('');
  const [licenseName, setLicenseName] = useState('');

  const formRef = useRef(null);
  const isLicenseHolder = selectedType === 'License Holder / Registered';

  const handleDropdownSelect = (type) => {
    setSelectedType(type);
    setDropdownOpen(false);
    setShowAddContractor(true);
  };

  // NOTE: fetchContractorProfile now accepts email param (if provided)
  const fetchContractorProfile = async (email = 'vikramlale32@gmail.com') => {
    setLoading(true);
    try {
      const res = await fetch(`http://localhost:5000/api/contractors/get-by-email/${encodeURIComponent(email)}`);
      if (!res.ok) {
        const txt = await res.text().catch(()=>null);
        throw new Error(txt || "Not found");
      }
      const data = await res.json();

      setContractorData({
        ...data.contractor,
        bookingRequests: [
          { userName: "Rajesh Kumar", userPhone: "+91 98765 11111", userMessage: "Complete home wiring + LED lights setup", status: "pending", time: "2 hours ago" },
          { userName: "Sneha More", userPhone: "+91 87654 22222", userMessage: "Inverter battery replacement needed", status: "accepted", time: "1 day ago" },
          { userName: "Vikas Singh", userPhone: "+91 76543 33333", userMessage: "MCB tripping issue", status: "rejected", time: "3 days ago" },
          { userName: "Anita Desai", userPhone: "+91 91234 56789", userMessage: "Smart switch installation for 5 rooms", status: "pending", time: "Just now" }
        ]
      });
      setShowProfilePopup(true);
    } catch (err) {
      alert("Profile not loading: " + err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleRequest = (index, action) => {
    const updated = { ...contractorData };
    updated.bookingRequests[index].status = action;
    setContractorData(updated);
  };

  const handleSubmitContractor = async (e) => {
    e.preventDefault();
    if (!formRef.current) return;

    const formData = new FormData(formRef.current);
    formData.append("contractorType", selectedType);

    const rawAadhaar = formRef.current.querySelector('input[name="aadhaar"]').value;
    const cleanedAadhaar = rawAadhaar.replace(/-/g, "");
    if (cleanedAadhaar.length !== 12) {
      alert("Invalid Aadhaar! Must be 12 digits.");
      return;
    }
    formData.set("aadhaar", cleanedAadhaar);

    const isVerified = formRef.current.querySelector("input[name='isVerified']").checked;
    formData.set("isVerified", isVerified.toString());

    if (isLicenseHolder) {
      const licenseNumber = formRef.current.querySelector('input[name="licenseNumber"]')?.value.trim();
      const licenseFile = formRef.current.querySelector('input[name="licenseFile"]')?.files[0];
      if (!licenseNumber || !licenseFile) {
        alert("License Holder ke liye License Number aur Document compulsory hai!");
        return;
      }
    }

    fetch("http://localhost:5000/api/contractors/add", {
      method: "POST",
      body: formData
    })
      .then(res => res.ok ? (alert("Contractor added successfully!"), formRef.current.reset(), setShowAddContractor(false))
        : res.text().then(text => alert("Failed: " + text)))
      .catch(() => alert("Network error!"));
  };

  return (
    <div className="home-page">
      {/* HEADER */}
      <header className="main-header">
        <div className="logo">Contractors</div>
        <nav>
          <a href="/" className="nav-anchor">Home</a>
          <button className="glow-btn login-glow" onClick={() => setShowLoginPopup(true)}>Login / Signup</button>

          {/* IMPORTANT: open login modal instead of directly fetching */}
          <button
            className="glow-btn"
            onClick={() => setShowLoginPopup(true)}
            disabled={loading}
          >
            {loading ? "Opening..." : "Contractor Profile"}
          </button>

          <div className="dropdown-wrapper">
            <a href="#" className="nav-anchor dropdown-toggle" onClick={(e) => { e.preventDefault(); setDropdownOpen(!dropdownOpen); }}>
              Add Contractor ▼
            </a>
            {dropdownOpen && (
              <div className="dropdown-menu neon">
                <button onClick={() => handleDropdownSelect('Individual / Local Mistri')}>Individual / Local  Registered</button>
                <button onClick={() => handleDropdownSelect('License Holder / Registered')}>License Holder / Registered</button>
              
              </div>
            )}
          </div>

          <Link to="/dashboard" className="nav-anchor">Dashboard</Link>
        </nav>
      </header>

      {/* HERO SEARCH SECTION */}
      <div className="hero-search-section">
        <div className="search-container">
          <input
            type="text"
            placeholder="Search contractors by location (e.g. Pune, Mumbai, Aurangabad...)"
            className="premium-search-bar"
            value={locationFilter}
            onChange={(e) => setLocationFilter(e.target.value)}
          />
        </div>

        <div className="category-buttons">
          <button className={`category-btn ${categoryFilter === '' ? 'active' : ''}`} onClick={() => setCategoryFilter('')}>All</button>
          <button className={`category-btn ${categoryFilter === 'electrician' ? 'active' : ''}`} onClick={() => setCategoryFilter('electrician')}>Electrician</button>
          <button className={`category-btn ${categoryFilter === 'plumber' ? 'active' : ''}`} onClick={() => setCategoryFilter('plumber')}>Plumber</button>
          <button className={`category-btn ${categoryFilter === 'carpenter' ? 'active' : ''}`} onClick={() => setCategoryFilter('carpenter')}>Carpenter</button>
          <button className={`category-btn ${categoryFilter === 'painter' ? 'active' : ''}`} onClick={() => setCategoryFilter('painter')}>Painter</button>
          <button className={`category-btn ${categoryFilter === 'mason' ? 'active' : ''}`} onClick={() => setCategoryFilter('mason')}>Mason</button>
        </div>
      </div>

      {/* Login / OTP Popup. onSuccess receives email and we fetch profile */}
      {showLoginPopup && (
        <LoginSignup
          onClose={() => setShowLoginPopup(false)}
          onSuccess={(email) => {
            setShowLoginPopup(false);
            // use existing fetch flow but pass the email received
            fetchContractorProfile(email);
          }}
        />
      )}

      {/* ADD CONTRACTOR POPUP */}
      {showAddContractor && (
        <div className="pro-overlay" onClick={() => setShowAddContractor(false)}>
          <div className="pro-contractor-popup" onClick={e => e.stopPropagation()}>
            <button className="pro-close" onClick={() => setShowAddContractor(false)}>×</button>
            <div className="pro-header">
              <h2>Add {selectedType}</h2>
              <p>Fill all details • Verified contractors get 10x more bookings</p>
            </div>
            <form ref={formRef} onSubmit={handleSubmitContractor} className="pro-form">
              <div className="pro-grid">
                <input name="fullName" type="text" placeholder="Full Name *" required />
                <input name="phone" type="tel" placeholder="Phone Number *" required />
              </div>
              <input name="email" type="email" placeholder="Email Address *" required className="full-width" />
              <div className="pro-grid">
                <select name="category" required>
                  <option value="">Select Category</option>
                  <option>Electrician</option>
                  <option>Plumber</option>
                  <option>Carpenter</option>
                  <option>Painter</option>
                  <option>Mason</option>
                  <option>AC Technician</option>
                </select>
                <input name="location" placeholder="Location (City, Area, Pincode)" required />
              </div>

              <input
                name="licenseNumber"
                placeholder={isLicenseHolder ? "License Number *" : "License Number (Not Required)"}
                required={isLicenseHolder}
                disabled={!isLicenseHolder}
                className={!isLicenseHolder ? "disabled-input" : ""}
              />

              <div className="pro-upload">
                <label>
                  Upload License Document {isLicenseHolder ? "*" : "(Not Required)"}
                </label>
                <input
                  name="licenseFile"
                  type="file"
                  accept=".pdf,.jpg,.jpeg,.png"
                  required={isLicenseHolder}
                  disabled={!isLicenseHolder}
                  onChange={(e) => setLicenseName(e.target.files[0]?.name || '')}
                />
                <span className="file-name">{licenseName || 'No file selected'}</span>
              </div>

              <input name="aadhaar" placeholder="Aadhaar (1234-5678-9012)" required className="full-width" />

              <div className="pro-upload">
                <label>Choose Contractor Photo *</label>
                <input name="photo" type="file" accept="image/*" required onChange={(e) => setPhotoName(e.target.files[0]?.name || '')} />
                <span className="file-name">{photoName || 'No file selected'}</span>
              </div>

              <textarea name="description" rows="3" placeholder="Describe your services & experience..."></textarea>

              <label className="pro-checkbox">
                <input type="checkbox" name="isVerified" />
                <span>Mark as Verified (Admin Only)</span>
              </label>

              <button type="submit" className="pro-submit">Submit & Launch Profile</button>
            </form>
          </div>
        </div>
      )}

      {/* CONTRACTOR PROFILE POPUP */}
      {showProfilePopup && contractorData && (
        <div className="pro-overlay" onClick={() => setShowProfilePopup(false)}>
          <div className="god-popup transparent-glass" onClick={e => e.stopPropagation()}>
            <button className="nebula-close" onClick={() => setShowProfilePopup(false)}>✕</button>
            <div className="hero-card">
              <div className="avatar-orbit">
                <img src={`http://localhost:5000/uploads/${contractorData.photo}`} alt="Pro" className="pro-avatar"
                  onError={e => e.target.src = 'https://via.placeholder.com/180/8a2be2/fff?text=PRO'} />
                <div className="glow-ring"></div>
                <div className="pulse-ring"></div>
              </div>
              <div className="hero-info">
                <h1 className="pro-name">{contractorData.fullName}</h1>
                <p className="pro-title">{contractorData.category} • {contractorData.contractorType} Expert</p>
                <div className="pro-badges">
                  <span className="badge verified">Verified Pro</span>
                  <span className="badge premium">Premium Member</span>
                  <span className="badge rating">4.9 (127 Reviews)</span>
                </div>
              </div>
            </div>

            <div className="orbs-container">
              <div className="orb"><span>8+</span><br/>Years</div>
              <div className="orb"><span>127</span><br/>Jobs</div>
              <div className="orb"><span>₹85K+</span><br/>Earned</div>
              <div className="orb"><span>94%</span><br/>Repeat</div>
            </div>

            <div className="requests-galaxy">
              <h2 className="galaxy-title">Incoming Requests ({contractorData.bookingRequests.length})</h2>
              <div className="cards-orbit">
                {contractorData.bookingRequests.map((req, i) => (
                  <div key={i} className={`request-planet ${req.status}`}>
                    <div className="planet-core">
                      <h3>{req.userName}</h3>
                      <p className="request-text">"{req.userMessage}"</p>
                      <div className="request-meta">
                        <span>{req.userPhone}</span>
                        <span className="time">{req.time}</span>
                      </div>
                      <div className="status-glow">{req.status.toUpperCase()}</div>
                    </div>
                    {req.status === "pending" && (
                      <div className="action-beams">
                        <button onClick={() => handleRequest(i, "accepted")} className="beam accept">Accept</button>
                        <button onClick={() => handleRequest(i, "rejected")} className="beam reject">Reject</button>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* FILTER PROPS PASS */}
      <PopularContractors categoryFilter={categoryFilter} locationFilter={locationFilter} />
    </div>
  );
};

export default HomePage;
