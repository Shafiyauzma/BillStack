import React from 'react';
import './Login.css';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios'

const Login = () => {

  const navigate = useNavigate()
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const handleForgetPassword = () => {
    navigate('/forgetpassword') 
  }

  const handleLogin = async (e) => {
    e.preventDefault(); // stop form from refreshing

    try {
      const response = await axios.post(
        'http://localhost:3000/api/admin/login',
        { email, password },
        { withCredentials: true } // send cookies if backend sends them
      );

      if (response.status === 200) {
        if (response.data.token) {
          localStorage.setItem('token', response.data.token);
        }
        navigate('/dashboard');
      }
    } catch (error) {
        console.error('Login error:', error);
        if (error.response && error.response.data) {
          alert(error.response.data.message || 'Login failed');
        } else {
          alert('Something went wrong');
        }
    }
  };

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

        <form className="form-section" onSubmit={handleLogin}>
          <div className="input-section">
            <label htmlFor="email">Email</label>
            <input 
              type="email" 
              id="email" 
              placeholder="Enter your email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required 
            />
          </div>

          <div className="input-section">
            <label htmlFor="password">Password</label>
            <input 
              type="password" 
              id="password" 
              placeholder="Enter your password" 
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required 
            />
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
