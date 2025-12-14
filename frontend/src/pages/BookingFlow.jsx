import React, { useState } from 'react';
import './BookingFlow.css';

const BookingFlow = ({ contractor }) => {
  const [selectedService, setSelectedService] = useState('');
  const [selectedSlot, setSelectedSlot] = useState('');
  const services = ['Wall Painting', 'Ceiling Painting', 'Exterior Painting'];
  const slots = ['2025-09-18 10:00 AM', '2025-09-18 2:00 PM', '2025-09-19 10:00 AM'];

  const handleNext = (e) => {
    e.preventDefault();
    if (selectedService && selectedSlot) {
      // Add navigation or state update logic here
      console.log('Selected Service:', selectedService, 'Slot:', selectedSlot);
    }
  };

  return (
    <div className="booking-flow">
      <h2>Book {contractor.name}</h2>
      <p className="step">Step 1: Select Service & Slot</p>
      <form className="booking-form" onSubmit={handleNext}>
        <div className="form-group">
          <select
            value={selectedService}
            onChange={(e) => setSelectedService(e.target.value)}
            className="select-input"
          >
            <option value="" disabled>Select Service</option>
            {services.map((service, index) => (
              <option key={index} value={service}>
                {service}
              </option>
            ))}
          </select>
          <select
            value={selectedSlot}
            onChange={(e) => setSelectedSlot(e.target.value)}
            className="select-input"
          >
            <option value="" disabled>Select Slot</option>
            {slots.map((slot, index) => (
              <option key={index} value={slot}>
                {slot}
              </option>
            ))}
          </select>
        </div>
        <button type="submit" className="next-btn" disabled={!selectedService || !selectedSlot}>
          book & Pay
        </button>
      </form>
    </div>
  );
};

export default BookingFlow;