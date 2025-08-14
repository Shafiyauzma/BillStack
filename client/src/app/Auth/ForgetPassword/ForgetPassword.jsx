import React from 'react';
import { useNavigate } from 'react-router-dom';


const ForgetPassword = () => {

    const navigate = useNavigate();

    const handleLogin = () => {
        navigate('/');
    }

  return (
    <div className="login-container">
      <div className="form-container-auth">
        <div className="img-section">
          <img src="logo.png" alt="App Logo" width={120} />
          <div>
            <p className="login-title">Login</p>
            <p className="login-subtitle">To Continue</p>
          </div>
        </div>

        <form className="form-section">
          <div className="input-section">
            <label htmlFor="email">Email</label>
            <input type="email" id="email" placeholder="Enter your email" required />
          </div>

          <div className="login-btn-container">
            <button type="submit" className="login-btn">Continue</button>
            <p className="forgot-password" onClick={handleLogin}>Back to Login</p>
          </div>
        </form>
      </div>
      <p className='bottom-stamp'>© 2025 AZ Bills Stack</p>
    </div>
  );
};

export default ForgetPassword;
