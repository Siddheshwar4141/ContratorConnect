import React, { useState } from 'react';
import './LoginSignup.css';

// Toast Component (डार्क निऑन)
const Toast = ({ message, onClose }) => {
  React.useEffect(() => {
    const timer = setTimeout(onClose, 4500);
    return () => clearTimeout(timer);
  }, [onClose]);

  return (
    <div className="custom-toast">
      <span>{message}</span>
      <button onClick={onClose}>×</button>
    </div>
  );
};

const LoginSignup = ({ onClose }) => {
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState(''); // Required आता
  const [otp, setOtp] = useState('');
  const [step, setStep] = useState('enter'); // 'enter' or 'verify'
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState(null);

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(null), 4800);
  };

  // Send OTP
  const sendOtp = async (e) => {
    e.preventDefault();

    // दोन्ही फील्ड्स Required
    if (!email || !email.includes('@')) {
      showToast('Valid Email टाका भावा!');
      return;
    }
    if (!phone || phone.length < 10) {
      showToast('10 अंकाचा Mobile Number टाका!');
      return;
    }

    setLoading(true);
    try {
      const res = await fetch('http://localhost:5000/api/auth/request-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          email: email.trim(),
          phone: phone.trim()  // Mobile पण Backend ला पाठवतो
        })
      });
      const data = await res.json();

      if (data.success) {
        setStep('verify');
        showToast('OTP पाठवला! ईमेल तपासा');
      } else {
        showToast(data.message || 'OTP पाठवता आला नाही');
      }
    } catch (err) {
      showToast('Backend चालू नाही का?');
    } finally {
      setLoading(false);
    }
  };

  // Verify OTP + JWT Save + Redirect
  const verifyOtp = async (e) => {
    e.preventDefault();
    if (!otp || otp.length !== 4) {
      showToast('4 अंकाचा OTP टाका');
      return;
    }

    setLoading(true);
    try {
      const res = await fetch('http://localhost:5000/api/auth/verify-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          email: email.trim(), 
          phone: phone.trim(), // Mobile पण पाठवतो (नंतर SMS साठी)
          otp 
        })
      });
      const data = await res.json();

      if (data.success) {
        // JWT आणि Contractor Info Save
        localStorage.setItem("contractorToken", data.token);
        localStorage.setItem("contractor", JSON.stringify(data.contractor));

        showToast(`लॉगिन झालं ${data.contractor.fullName}! Dashboard उघडतोय...`);
        onClose();

        // Dashboard वर Redirect
        setTimeout(() => {
          window.location.href = "/contractor-dashboard";
        }, 1800);
      } else {
        showToast(data.message || 'OTP चुकला');
      }
    } catch (err) {
      showToast('Network Error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      {/* Toast Notification */}
      {toast && <Toast message={toast} onClose={() => setToast(null)} />}

      <div className="login-overlay" onClick={onClose}>
        <div className="login-card" onClick={e => e.stopPropagation()}>
          <button className="login-close" onClick={onClose}>×</button>
          <h2 className="login-title">Contractor Login</h2>

          {/* Step 1: Email + Mobile (दोन्ही Required) */}
          {step === 'enter' && (
            <form onSubmit={sendOtp}>
              <p className="login-sub">Registered Email आणि Mobile टाका</p>
              <input
                className="login-input"
                type="email"
                placeholder="Email ID *"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                autoFocus
              />
              <input
                className="login-input"
                type="tel"
                placeholder="Mobile Number * (+91)"
                value={phone}
                onChange={(e) => setPhone(e.target.value.replace(/\D/g, '').slice(0, 10))}
                maxLength="10"
                style={{ marginTop: 10 }}
                required
              />
              <button type="submit" className="glow-btn" disabled={loading}>
                {loading ? 'पाठवतोय...' : 'Send OTP'}
              </button>
            </form>
          )}

          {/* Step 2: OTP */}
          {step === 'verify' && (
            <form onSubmit={verifyOtp}>
              <p className="login-sub">
                OTP पाठवला: <strong>{email}</strong>
              </p>
              <input
                className="login-input"
                type="text"
                placeholder="4 अंकाचा OTP"
                value={otp}
                onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 4))}
                maxLength="4"
                required
                autoFocus
              />
              <div style={{ display: 'flex', gap: 12, marginTop: 15 }}>
                <button type="submit" className="glow-btn" disabled={loading}>
                  {loading ? 'चेक करतोय...' : 'Verify & Login'}
                </button>
                <button type="button" className="glow-btn secondary" onClick={() => setStep('enter')}>
                  Back
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </>
  );
};

export default LoginSignup;