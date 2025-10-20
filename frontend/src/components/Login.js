import React, { useState } from 'react';
import API from '../utils/api';
import { saveToken } from '../utils/auth';
import { useNavigate } from 'react-router-dom';
import './Login.css';
import { motion } from 'framer-motion';

export default function Login() {
  const [form, setForm] = useState({ email: '', password: '' });
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const { data } = await API.post('/login', form);
      saveToken(data.token);
      navigate('/');
    } catch (err) {
      alert('Invalid credentials');
    }
  };

  return (
    <div className="login-page">
      <motion.div
        className="login-card"
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8 }}
      >
        <h2 className="login-title">🔐 Welcome Back</h2>
        <p className="login-subtitle">Sign in to continue to your dashboard</p>

        <form onSubmit={handleSubmit} className="login-form">
          <div className="input-group">
            <i className="fas fa-envelope"></i>
            <input
              type="email"
              placeholder="Email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              required
            />
          </div>

          <div className="input-group">
            <i className="fas fa-lock"></i>
            <input
              type="password"
              placeholder="Password"
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              required
            />
          </div>

          <button className="btn login-btn" type="submit">
            Login
          </button>
        </form>

        <p className="signup-text">
          Don’t have an account?{' '}
          <span onClick={() => navigate('/signup')} className="signup-link">
            Sign up
          </span>
        </p>
      </motion.div>
    </div>
  );
}
