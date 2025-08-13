import React from 'react';
import './Login.css';
import { useNavigate } from 'react-router-dom';

const Login = () => {

  const navigate = useNavigate()

  const handleForgetPassword = () => {
    navigate('/forgetpassword') 
  }

  const handleLogin = () => {
    navigate('/dashboard')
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

          <div className="input-section">
            <label htmlFor="password">Password</label>
            <input type="password" id="password" placeholder="Enter your password" required />
          </div>

          <div className="login-btn-container">
            <button type="submit" className="login-btn" onClick={handleLogin}>Log In</button>
            <p className="forgot-password" onClick={handleForgetPassword}>Forgot your password?</p>
          </div>
        </form>
      </div>
      <p className='bottom-stamp'>© 2025 AZ Bills Stack</p>
    </div>
  );
};

export default Login;
