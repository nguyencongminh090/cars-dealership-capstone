import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { request } from '../../api';

function DealerDetails({ id, username }) {
  const [dealer, setDealer] = useState(null);
  const [reviews, setReviews] = useState(null);
  const [error, setError] = useState('');
  const [reviewError, setReviewError] = useState('');

  useEffect(() => {
    let active = true;
    request('dealer/' + id).then(data => {
      if (active) setDealer(data.dealer[0]);
    }).catch(err => { if (active) setError(err.message); });
    request('reviews/dealer/' + id).then(data => {
      if (active) setReviews(data.reviews);
    }).catch(err => { if (active) setReviewError(err.message); });
    return () => { active = false; };
  }, [id]);

  return (
    <main className="shell page">
      <Link to="/dealers">← All dealerships</Link>
      {error && <p className="error" role="alert">{error}</p>}
      {!dealer && !error && <p role="status">Loading dealership…</p>}
      {dealer && <>
        <div className="page-top">
          <div><h1>{dealer.full_name}</h1><p>{dealer.address}, {dealer.city}, {dealer.st || dealer.state} {dealer.zip}</p></div>
          {username && <Link className="button" to={'/postreview/' + id}>Post a review</Link>}
        </div>
        <h2>Customer reviews</h2>
        {reviewError && <p className="error" role="alert">{reviewError}</p>}
        {!reviews && !reviewError && <p role="status">Loading reviews…</p>}
        {reviews?.length === 0 && <p>No reviews yet.</p>}
        <div className="review-grid">{reviews?.map(review => (
          <article className="panel review" key={review.id}>
            <header><strong>{review.name}</strong>
              <span className={'sentiment ' + review.sentiment}>
                {review.sentiment === 'unavailable' ? 'Sentiment unavailable' : review.sentiment}
              </span>
            </header>
            <p>{review.review}</p>
            <footer>{review.car_year} {review.car_make} {review.car_model}</footer>
          </article>
        ))}</div>
      </>}
    </main>
  );
}

export default function Dealer({ username }) {
  const { id } = useParams();
  return <DealerDetails key={id} id={id} username={username} />;
}
