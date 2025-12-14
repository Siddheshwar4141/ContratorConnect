import React, { useState, useEffect } from "react";
import { useLocation } from "react-router-dom";
import "./ContractorBookingPage.css";
import Footer from "../components/Footer";

const ContractorBookingPage = () => {
  const location = useLocation();
  const contractorFromCard = location.state?.contractor;

  const [contractor, setContractor] = useState(null);
  const [loading, setLoading] = useState(true);

  const [uploadedImages, setUploadedImages] = useState([]);
  const [bookingSuccess, setBookingSuccess] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);

  const [formData, setFormData] = useState({
    userName: "",
    userPhone: "",
    alternatePhone: "",
    completeAddress: "",
    pincode: "",
    userMessage: "",
    agreeToTerms: false,
  });

  // -------- Auto Fill Contractor Data -------- //
  useEffect(() => {
    if (contractorFromCard) {
      setContractor(contractorFromCard);
      setLoading(false);
    } else {
      const id = window.location.pathname.split("/").pop();
      fetch(`http://localhost:5000/api/contractors/get-by-id/${id}`)
        .then((res) => res.json())
        .then((data) => {
          if (data.success) setContractor(data.contractor);
          else window.history.back();
        })
        .catch(() => window.history.back())
        .finally(() => setLoading(false));
    }
  }, [contractorFromCard]);

  // -------- Form Change Handler -------- //
  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({ ...prev, [name]: type === "checkbox" ? checked : value }));
  };

  // -------- Image Upload -------- //
  const handleImageUpload = (e) => {
    const files = Array.from(e.target.files);
    if (uploadedImages.length + files.length > 5) {
      alert("Max 5 photos allowed");
      return;
    }
    const newImages = files.map((file) => ({
      file,
      preview: URL.createObjectURL(file),
    }));
    setUploadedImages((prev) => [...prev, ...newImages]);
  };

  const removeImage = (i) => {
    setUploadedImages((prev) => prev.filter((_, idx) => idx !== i));
  };

  // -------- Validation -------- //
  const validateForm = () => {
    if (!formData.userName) return "Name is required";
    if (!/^\d{10}$/.test(formData.userPhone)) return "Phone must be 10 digits";
    if (!formData.completeAddress) return "Address required";
    if (!/^\d{6}$/.test(formData.pincode)) return "Pincode must be 6 digits";
    if (!formData.userMessage) return "Work details required";
    if (!formData.agreeToTerms) return "Accept Terms & Conditions";
    return null;
  };

  // -------------------------------------------
  // -------- DIRECT BOOKING (NO PAYMENT) -------
  // -------------------------------------------
  const handleBookingSubmit = async (e) => {
    e.preventDefault();

    const error = validateForm();
    if (error) return alert(error);

    setIsProcessing(true);

    try {
      const form = new FormData();
      form.append("contractorId", contractor._id);
      form.append("userName", formData.userName);
      form.append("userPhone", formData.userPhone);
      form.append("alternatePhone", formData.alternatePhone);
      form.append("completeAddress", formData.completeAddress);
      form.append("pincode", formData.pincode);
      form.append("userMessage", formData.userMessage);
      form.append("amount", "0"); // No payment
      form.append("paymentProvider", "none");

      uploadedImages.forEach((img) => form.append("photos", img.file));

      const bookingRes = await fetch("http://localhost:5000/api/bookings/book", {
        method: "POST",
        body: form,
      });

      const bookingData = await bookingRes.json();

      if (bookingData.success) {
        setBookingSuccess(true);

        // Reset form
        setUploadedImages([]);
        setFormData({
          userName: "",
          userPhone: "",
          alternatePhone: "",
          completeAddress: "",
          pincode: "",
          userMessage: "",
          agreeToTerms: false,
        });

        setTimeout(() => setBookingSuccess(false), 6000);
      } else {
        alert("Booking failed: " + (bookingData.message || "Please try again"));
      }
    } catch (err) {
      console.error(err);
      alert("Something went wrong. Please try again.");
    } finally {
      setIsProcessing(false);
    }
  };

  // -------- UI Render -------- //
  if (loading) {
    return (
      <div className="loader-container">
        <div className="spinner"></div>
        <p>लोड होतंय...</p>
      </div>
    );
  }

  if (!contractor) {
    return (
      <div className="error-container">
        <h2>Contractor सापडला नाही!</h2>
      </div>
    );
  }

  return (
    <div className="contractor-booking-master">
      {bookingSuccess && (
        <div className="success-toast">
          <svg className="success-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
          </svg>
          <span>Booking Successful! Contractor will contact you soon.</span>
        </div>
      )}

      <div className="container">
        <div className="contractor-booking-page">
          {/* Contractor Card */}
          <div className="contractor-details-card">
            <div className="contractor-header">
              <div className="photo-wrapper">
                <img
                  src={`http://localhost:5000/uploads/${contractor.photo}`}
                  alt={contractor.fullName}
                  className="contractor-photo"
                  onError={(e) =>
                    (e.target.src = `https://i.pravatar.cc/400?u=${contractor._id}`)
                  }
                />
                <div className="verified-badge-overlay">
                  <svg viewBox="0 0 24 24" fill="currentColor">
                    <path d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
              </div>

              <div className="contractor-info">
                <h1 className="contractor-name">{contractor.fullName}</h1>
                <span className="verified-badge">
                  <svg viewBox="0 0 24 24" fill="currentColor">
                    <path d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  Verified Pro
                </span>
                <p className="contractor-role">
                  <span className="role-icon">🔧</span>
                  {contractor.category}
                  <span className="divider">•</span>
                  <span className="location-icon">📍</span>
                  {contractor.location}
                </p>
              </div>
            </div>

            <div className="contractor-body">
              <p className="description">
                {contractor.description || "Trusted expert with years of experience"}
              </p>
            </div>
          </div>

          {/* Booking Form */}
          <div className="booking-card">
            <div className="booking-header">
              <h2>आत्ताच बुक करा</h2>
              <p className="booking-subtitle">Fill in your details to get started</p>
            </div>

            <form className="booking-form" onSubmit={handleBookingSubmit}>
              <div className="form-section">
                <h3 className="section-title">Personal Information</h3>
                
                <div className="input-group">
                  <label htmlFor="userName">
                    Full Name <span className="required">*</span>
                  </label>
                  <div className="input-wrapper">
                    <svg className="input-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                    </svg>
                    <input
                      type="text"
                      id="userName"
                      name="userName"
                      placeholder="Enter your full name"
                      value={formData.userName}
                      onChange={handleChange}
                    />
                  </div>
                </div>

                <div className="input-row">
                  <div className="input-group">
                    <label htmlFor="userPhone">
                      Phone Number <span className="required">*</span>
                    </label>
                    <div className="input-wrapper">
                      <svg className="input-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                      </svg>
                      <input
                        type="tel"
                        id="userPhone"
                        name="userPhone"
                        placeholder="10 digit mobile number"
                        value={formData.userPhone}
                        onChange={handleChange}
                        maxLength="10"
                      />
                    </div>
                  </div>

                  <div className="input-group">
                    <label htmlFor="alternatePhone">Alternate Phone</label>
                    <div className="input-wrapper">
                      <svg className="input-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                      </svg>
                      <input
                        type="tel"
                        id="alternatePhone"
                        name="alternatePhone"
                        placeholder="Optional"
                        value={formData.alternatePhone}
                        onChange={handleChange}
                        maxLength="10"
                      />
                    </div>
                  </div>
                </div>
              </div>

              <div className="form-section">
                <h3 className="section-title">Location Details</h3>

                <div className="input-group">
                  <label htmlFor="completeAddress">
                    Complete Address <span className="required">*</span>
                  </label>
                  <div className="input-wrapper">
                    <svg className="input-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                    </svg>
                    <textarea
                      id="completeAddress"
                      name="completeAddress"
                      placeholder="House/Flat No., Street, Landmark, Area"
                      value={formData.completeAddress}
                      onChange={handleChange}
                      rows="3"
                    />
                  </div>
                </div>

                <div className="input-group">
                  <label htmlFor="pincode">
                    Pincode <span className="required">*</span>
                  </label>
                  <div className="input-wrapper">
                    <svg className="input-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l4.553 2.276A1 1 0 0021 18.382V7.618a1 1 0 00-.553-.894L15 4m0 13V4m0 0L9 7" />
                    </svg>
                    <input
                      type="text"
                      id="pincode"
                      name="pincode"
                      placeholder="6 digit pincode"
                      value={formData.pincode}
                      onChange={handleChange}
                      maxLength="6"
                    />
                  </div>
                </div>
              </div>

              <div className="form-section">
                <h3 className="section-title">Work Details</h3>

                <div className="input-group">
                  <label htmlFor="userMessage">
                    Describe Your Work <span className="required">*</span>
                  </label>
                  <div className="input-wrapper">
                    <svg className="input-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                    </svg>
                    <textarea
                      id="userMessage"
                      name="userMessage"
                      placeholder="Please describe the work you need done in detail..."
                      value={formData.userMessage}
                      onChange={handleChange}
                      rows="4"
                    />
                  </div>
                </div>

                <div className="input-group">
                  <label htmlFor="photos">Upload Photos (Optional)</label>
                  <div className="file-upload-wrapper">
                    <input
                      type="file"
                      id="photos"
                      multiple
                      accept="image/*"
                      onChange={handleImageUpload}
                      className="file-input"
                    />
                    <label htmlFor="photos" className="file-label">
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                      </svg>
                      <span>Click to upload or drag and drop</span>
                      <small>PNG, JPG, GIF up to 5 images</small>
                    </label>
                  </div>

                  {uploadedImages.length > 0 && (
                    <div className="image-preview-grid">
                      {uploadedImages.map((img, i) => (
                        <div key={i} className="image-preview-item">
                          <img src={img.preview} alt={`preview ${i + 1}`} />
                          <button
                            type="button"
                            onClick={() => removeImage(i)}
                            className="remove-image-btn"
                            aria-label="Remove image"
                          >
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                            </svg>
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              <div className="form-section">
                <div className="checkbox-group">
                  <input
                    type="checkbox"
                    id="agreeToTerms"
                    name="agreeToTerms"
                    checked={formData.agreeToTerms}
                    onChange={handleChange}
                  />
                  <label htmlFor="agreeToTerms">
                    I agree to the <a href="/terms">Terms & Conditions</a> and <a href="/privacy">Privacy Policy</a> <span className="required">*</span>
                  </label>
                </div>
              </div>

              <button className="book-now-btn" type="submit" disabled={isProcessing}>
                {isProcessing ? (
                  <>
                    <span className="btn-spinner"></span>
                    Booking in progress...
                  </>
                ) : (
                  <>
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
                    </svg>
                    Free Booking करा
                  </>
                )}
              </button>
            </form>
          </div>
        </div>
      </div>
      <Footer />
    </div>
  );
};

export default ContractorBookingPage;