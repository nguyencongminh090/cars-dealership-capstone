import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { request } from '../../api';

function ReviewForm({ id }) {
  const [dealer, setDealer] = useState(null);
  const [cars, setCars] = useState([]);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    let active = true;
    Promise.all([request('dealer/' + id), request('get_cars')]).then(([detail, catalog]) => {
      if (active) {
        setDealer(detail.dealer[0]);
        setCars(catalog.CarModels);
      }
    }).catch(err => { if (active) setError(err.message); });
    return () => { active = false; };
  }, [id]);

  async function postReview(event) {
    event.preventDefault();
    const fields = Object.fromEntries(new FormData(event.currentTarget));
    setError('');
    setBusy(true);
    try {
      await request('add_review', { ...fields, dealership: Number(id), car: Number(fields.car) });
      navigate('/dealer/' + id);
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  }

  return (
    <main className="shell page narrow">
      <Link to={'/dealer/' + id}>← Back to dealership</Link>
      <form className="panel form" onSubmit={postReview}>
        <div><h1>Post a review</h1>{dealer && <p>{dealer.full_name}</p>}</div>
        {error && <p role="alert" className="error">{error}</p>}
        {!dealer && !error && <p role="status">Loading review form…</p>}
        {dealer && <>
          <label>Your review <textarea name="review" rows="5" maxLength="2000" required /></label>
          <div className="field-row">
            <label>Purchase date <input name="purchase_date" type="date" required /></label>
            <label>Car make, model, and year
              <select name="car" required defaultValue="">
                <option value="" disabled>Choose a vehicle</option>
                {cars.map(car => <option key={car.id} value={car.id}>{car.CarMake} {car.CarModel} ({car.CarYear})</option>)}
              </select>
            </label>
          </div>
          <button className="button" type="submit" disabled={busy}>Post Review</button>
        </>}
      </form>
    </main>
  );
}

export default function PostReview({ username }) {
  const { id } = useParams();
  if (username === null) return <p className="shell page" role="status">Loading account…</p>;
  if (!username) return <main className="shell page"><h1>Post a review</h1><p><Link to="/login">Log in</Link> to review this dealership.</p></main>;
  return <ReviewForm key={id} id={id} />;
}
