import { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { request } from '../../api';

export default function Header({ username, setUsername }) {
  const [error, setError] = useState('');

  async function signOut() {
    try {
      await request('logout', {});
      setUsername('');
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <header className="site-header">
      <nav className="shell nav" aria-label="Main navigation">
        <a className="brand" href="/">Best Cars <span>Dealership</span></a>
        <div className="nav-links">
          <a href="/">Home</a>
          <NavLink to="/dealers" className={({ isActive }) => isActive ? 'active' : ''}>Dealerships</NavLink>
          <a href="/about">About Us</a>
          <a href="/contact">Contact Us</a>
        </div>
        <div className="nav-account">
          {username ? (
            <><span className="username">{username}</span><button className="button secondary" onClick={signOut}>Log out</button></>
          ) : (
            <><Link to="/login">Log in</Link><Link className="button secondary" to="/register">Register</Link></>
          )}
        </div>
      </nav>
      {error && <p role="alert" className="shell error">{error}</p>}
    </header>
  );
}
