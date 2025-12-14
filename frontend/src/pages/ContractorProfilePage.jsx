import React, { useState, useEffect } from "react";
import { useParams } from "react-router-dom";
import "./ContractorProfilePage.css";

const ContractorProfilePage = () => {
  const { id } = useParams();
  const [contractor, setContractor] = useState(null);
  const [loading, setLoading] = useState(true);
  const [bookingSuccess, setBookingSuccess] = useState(false);

  // Form state
  const [formData, setFormData] = useState({
    userName: "",
    userPhone: "",
    userMessage: "",
  });

  // Fetch Contractor from Backend
  useEffect(() => {
    const fetchContractor = async () => {
      try {
        const res = await fetch(`http://localhost:5000/api/contractors/get-by-email/${id}`);
        const data = await res.json();
        if (data.success) {
          setContractor(data.contractor);
        }
      } catch (err) {
        console.error("Failed to load contractor");
      } finally {
        setLoading(false);
      }
    };
    fetchContractor();
  }, [id]);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleBooking = async (e) => {
    e.preventDefault();
    if (!formData.userName || !formData.userPhone || !formData.userMessage) {
      alert("सगळी फील्ड्स भर भावा!");
      return;
    }

    try {
      const res = await fetch("http://localhost:5000/api/bookings/create", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contractorId: contractor._id,
          userName: formData.userName,
          userPhone: formData.userPhone,
          userMessage: formData.userMessage,
        }),
      });

      const result = await res.json();
      if (result.success) {
        setBookingSuccess(true);
        setFormData({ userName: "", userPhone: "", userMessage: "" });
        setTimeout(() => setBookingSuccess(false), 5000);
      } else {
        alert(result.message || "बुकिंग फेल झाली");
      }
    } catch (err) {
      alert("Server error भावा!");
    }
  };

  if (loading) return <div className="loader">लोड होतंय...</div>;
  if (!contractor) return <div>Contractor सापडला नाही</div>;

  return (
    <div className="contractor-profile-page">
      {/* Success Toast */}
      {bookingSuccess && (
        <div className="success-toast">
          बुकिंग सक्सेसफुल! {contractor.fullName} ला लगेच दिसेल
        </div>
      )}

      <div className="profile-container">
        {/* Profile Card */}
        <div className="profile-card">
          <img
            src={`http://localhost:5000/uploads/${contractor.photo}`}
            alt={contractor.fullName}
            className="profile-img"
            onError={(e) => (e.target.src = "https://via.placeholder.com/200/8a2be2/fff?text=PRO")}
          />
          <div className="info">
            <h1>
              {contractor.fullName}
              {contractor.isVerified && <span className="verified-badge"> Verified</span>}
            </h1>
            <p className="role">{contractor.category} • {contractor.location}</p>
            <p className="desc">{contractor.description || "तज्ज्ञ सेवा, विश्वासार्ह काम"}</p>
            <div className="stats">
              <span>★ {contractor.rating || 4.8}</span>
              <span>• {contractor.experience || "5+"} वर्ष अनुभव</span>
            </div>
          </div>
        </div>

        {/* Booking Form Card */}
        <div className="booking-card">
          <h2>आत्ताच बुक करा!</h2>
          <form onSubmit={handleBooking}>
            <input
              type="text"
              name="userName"
              placeholder="तुमचं पूर्ण नाव"
              value={formData.userName}
              onChange={handleChange}
              required
            />
            <input
              type="tel"
              name="userPhone"
              placeholder="मोबाईल नंबर (+91)"
              value={formData.userPhone}
              onChange={handleChange}
              required
            />
            <textarea
              name="userMessage"
              rows="4"
              placeholder="काय काम हवंय? (उदा. बाथरूम फिटिंग, वायरिंग)"
              value={formData.userMessage}
              onChange={handleChange}
              required
            ></textarea>
            <button type="submit" className="book-now-btn">
              Book Now – {contractor.fullName} यांना हायर करा
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default ContractorProfilePage;