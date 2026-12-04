import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { request } from '../../api';

export default function Login({ setUsername }) {
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const navigate = useNavigate();

  async function signIn(event) {
    event.preventDefault();
    const fields = Object.fromEntries(new FormData(event.currentTarget));
    setError('');
    setBusy(true);
    try {
      const { userName } = await request('login', fields);
      setUsername(userName);
      navigate('/dealers');
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  }

  return (
    <main className="shell page narrow">
      <form className="panel form" onSubmit={signIn}>
        <h1>Log in</h1>
        {error && <p role="alert" className="error">{error}</p>}
        <label>Username <input name="userName" autoComplete="username" required /></label>
        <label>Password <input name="password" type="password" autoComplete="current-password" required /></label>
        <button className="button" disabled={busy} type="submit">Log in</button>
        <p>Need an account? <Link to="/register">Register</Link></p>
      </form>
    </main>
  );
}
