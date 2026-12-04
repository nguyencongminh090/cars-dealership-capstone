import { useEffect, useState } from 'react';
import { Route, Routes } from 'react-router-dom';
import { request } from './api';
import Header from './components/Header/Header';
import Dealers from './components/Dealers/Dealers';
import Dealer from './components/Dealers/Dealer';
import PostReview from './components/Dealers/PostReview';
import Login from './components/Login/Login';
import Register from './components/Register/Register';

export default function App() {
  const [username, setUsername] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    request('session').then(({ userName }) => setUsername(userName)).catch(err => {
      setUsername('');
      setError(err.message);
    });
  }, []);

  return (
    <>
      <Header username={username} setUsername={setUsername} />
      {error && <p className="shell error" role="alert">{error}</p>}
      <Routes>
        <Route path="/dealers/:state?" element={<Dealers username={username} />} />
        <Route path="/dealer/:id" element={<Dealer username={username} />} />
        <Route path="/postreview/:id" element={<PostReview username={username} />} />
        <Route path="/login" element={<Login setUsername={setUsername} />} />
        <Route path="/register" element={<Register setUsername={setUsername} />} />
      </Routes>
    </>
  );
}
