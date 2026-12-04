import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { request } from '../../api';

export default function Register({ setUsername }) {
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const navigate = useNavigate();

  async function register(event) {
    event.preventDefault();
    const fields = Object.fromEntries(new FormData(event.currentTarget));
    setError('');
    setBusy(true);
    try {
      const { userName } = await request('register', fields);
      setUsername(userName);
      navigate('/dealers');
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  }

  return (
    <main className="shell page narrow">
      <form className="panel form" onSubmit={register}>
        <h1>Create an account</h1>
        {error && <p role="alert" className="error">{error}</p>}
        <label>Username <input name="userName" autoComplete="username" maxLength="150" required /></label>
        <div className="field-row">
          <label>First Name <input name="firstName" autoComplete="given-name" maxLength="150" required /></label>
          <label>Last Name <input name="lastName" autoComplete="family-name" maxLength="150" required /></label>
        </div>
        <label>Email <input name="email" type="email" autoComplete="email" maxLength="254" required /></label>
        <label>Password <input name="password" type="password" autoComplete="new-password" minLength="8" required /></label>
        <button className="button" disabled={busy} type="submit">Register</button>
        <p>Already registered? <Link to="/login">Log in</Link></p>
      </form>
    </main>
  );
}
