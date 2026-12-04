import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { request } from '../../api';

export default function Dealers({ username }) {
  const [allDealers, setAllDealers] = useState([]);
  const [result, setResult] = useState(null);
  const { state = '' } = useParams();
  const navigate = useNavigate();

  useEffect(() => {
    let active = true;
    request('get_dealers').then(({ dealers }) => {
      if (active) setAllDealers(dealers);
    }).catch(() => {});
    return () => { active = false; };
  }, []);

  useEffect(() => {
    let active = true;
    const path = state ? 'get_dealers/' + encodeURIComponent(state) : 'get_dealers';
    request(path).then(({ dealers }) => {
      if (active) {
        if (!state) setAllDealers(dealers);
        setResult({ state, dealers });
      }
    }).catch(err => {
      if (active) setResult({ state, error: err.message });
    });
    return () => { active = false; };
  }, [state]);

  const states = [...new Set(allDealers.map(dealer => dealer.state).concat(state || []))].sort();
  const current = result?.state === state ? result : null;

  return (
    <main className="shell page">
      <div className="page-top">
        <div><h1>Find a dealership</h1><p>Browse branches and read customer reviews.</p></div>
        <label className="filter">Filter by state
          <select value={state} onChange={event => {
            const value = event.target.value;
            navigate(value ? '/dealers/' + encodeURIComponent(value) : '/dealers');
          }}>
            <option value="">All states</option>
            {states.map(name => <option key={name}>{name}</option>)}
          </select>
        </label>
      </div>
      {!current && <p role="status">Loading dealerships…</p>}
      {current?.error && <p role="alert" className="error">{current.error}</p>}
      {current?.dealers && (
        current.dealers.length ? (
          <div className="table-wrap">
            <table>
              <thead><tr>
                <th scope="col">ID</th><th scope="col">Dealer Name</th><th scope="col">City</th>
                <th scope="col">Address</th><th scope="col">ZIP</th><th scope="col">State</th>
                {username && <th scope="col">Review Dealer</th>}
              </tr></thead>
              <tbody>{current.dealers.map(dealer => (
                <tr key={dealer.id}>
                  <td>{dealer.id}</td><td><Link to={'/dealer/' + dealer.id}>{dealer.full_name}</Link></td>
                  <td>{dealer.city}</td><td>{dealer.address}</td><td>{dealer.zip}</td><td>{dealer.state}</td>
                  {username && <td><Link to={'/postreview/' + dealer.id} aria-label={'Review ' + dealer.full_name}>Write review</Link></td>}
                </tr>
              ))}</tbody>
            </table>
          </div>
        ) : <p>No dealerships found in {state}.</p>
      )}
    </main>
  );
}
