import React from 'react'
import './App.css';
import Login from './app/Auth/Login';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import ForgetPassword from './app/Auth/ForgetPassword/ForgetPassword';
import Dashboard from './app/Dashboard/Dashboard';

const App = () => {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Login />} />
        <Route path="/forgetpassword" element={<ForgetPassword />} />
        <Route path='/dashboard' element={<Dashboard />} />
      </Routes>
    </Router>
  )
}

export default App
