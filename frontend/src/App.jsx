import React, { useState } from "react";
import { BrowserRouter as Router, Route, Routes } from "react-router-dom";

// Pages
import HomePage from "./pages/HomePage";
import SearchResultsPage from "./pages/SearchResultsPage";
import ContractorProfilePage from "./pages/ContractorProfilePage";
import BookingFlow from "./pages/BookingFlow";
import UserDashboard from "./pages/UserDashboard";
import ContractorDashboard from "./pages/ContractorDashboard"; // नवीन डॅशबोर्ड
import ContractorBookingPage from "./pages/ContractorBookingPage";
import MapView from "./components/MapView";

// Components
import LoginSignup from "./pages/LoginSignup"; // components मध्ये आहे ना?
import Chat from "./components/Chat";
import Footer from "./components/Footer";

import "./App.css";

function App() {
  const [showLogin, setShowLogin] = useState(false);

  return (
    <Router>
      {/* Global Login Modal */}
      {showLogin && (
        <LoginSignup onClose={() => setShowLogin(false)} />
      )}

      <Routes>
        {/* Public Routes */}
        <Route path="/" element={<HomePage setShowLogin={setShowLogin} />} />
        <Route path="/search" element={<SearchResultsPage />} />
        <Route path="/contractor/:id" element={<ContractorProfilePage />} />
        <Route path="/booking" element={<BookingFlow />} />
        <Route path="/chat" element={<Chat />} />
        <Route path="/map" element={<MapView />} />
        <Route path="/contractor-booking/:id" element={<ContractorBookingPage />} />

        {/* User Dashboard */}
        <Route path="/dashboard" element={<UserDashboard />} />

        {/* Contractor Protected Dashboard */}
        <Route path="/contractor-dashboard" element={<ContractorDashboard />} />
      </Routes>

      {/* <Footer /> */}
    </Router>
    
  );
}

export default App;