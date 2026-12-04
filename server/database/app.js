const express = require('express');
const mongoose = require('mongoose');

const dealerships = require('./data/dealerships.json').dealerships;
const reviews = require('./data/reviews.json').reviews;
const Dealership = require('./dealership');
const Review = require('./review');

const app = express();
const port = process.env.PORT || 3030;
const mongoUrl = process.env.MONGO_URL || 'mongodb://mongo_db:27017/dealershipsDB';

app.use(express.json({ limit: '16kb' }));

app.get('/', (req, res) => res.json({ service: 'Dealerships and Reviews' }));

function route(handler) {
  return (req, res, next) => handler(req, res).catch(next);
}

app.get('/fetchReviews', route(async (req, res) => {
  res.json(await Review.find().sort({ id: -1 }).lean());
}));

app.get('/fetchReviews/dealer/:id', route(async (req, res) => {
  const dealerId = Number(req.params.id);
  if (!Number.isSafeInteger(dealerId) || dealerId < 1) {
    return res.status(400).json({ error: 'Invalid dealership ID.' });
  }
  res.json(await Review.find({ dealership: dealerId }).sort({ id: -1 }).lean());
}));

app.get('/fetchDealers/:state?', route(async (req, res) => {
  const state = req.params.state;
  const filter = state && state.toLowerCase() !== 'all' ? { state } : {};
  res.json(await Dealership.find(filter).collation({ locale: 'en', strength: 2 }).sort({ id: 1 }).lean());
}));

app.get('/fetchDealer/:id', route(async (req, res) => {
  const dealerId = Number(req.params.id);
  if (!Number.isSafeInteger(dealerId) || dealerId < 1) {
    return res.status(400).json({ error: 'Invalid dealership ID.' });
  }
  const dealer = await Dealership.findOne({ id: dealerId }).lean();
  return dealer ? res.json([dealer]) : res.status(404).json({ error: 'Dealer not found.' });
}));

app.post('/insert_review', route(async (req, res) => {
  const { name, dealership, review, purchase, purchase_date, car_make, car_model, car_year } = req.body;
  if (!Number.isSafeInteger(dealership) || dealership < 1) {
    return res.status(400).json({ error: 'Invalid dealership ID.' });
  }
  if (!await Dealership.exists({ id: dealership })) {
    return res.status(404).json({ error: 'Dealer not found.' });
  }
  const record = new Review({ name, dealership, review, purchase, purchase_date, car_make, car_model, car_year });
  await record.validate(['name', 'dealership', 'review', 'purchase', 'purchase_date', 'car_make', 'car_model', 'car_year']);

  const counter = await mongoose.connection.collection('counters').findOneAndUpdate(
    { _id: 'reviewId' },
    { $inc: { value: 1 } },
    { returnDocument: 'after' },
  );
  record.id = counter.value;
  await record.save();
  res.status(201).json(record);
}));

app.use((err, req, res, next) => {
  if (res.headersSent) return next(err);
  if (err.status === 400 || err.status === 413 || err instanceof mongoose.Error.ValidationError) {
    return res.status(err.status || 400).json({ error: 'Invalid request data.' });
  }
  console.error(err);
  return res.status(500).json({ error: 'The dealership service could not complete the request.' });
});

async function seed(Model, records) {
  await Model.init();
  await Model.bulkWrite(records.map(record => ({
    updateOne: { filter: { id: record.id }, update: { $setOnInsert: record }, upsert: true },
  })));
}

async function start() {
  await mongoose.connect(mongoUrl);
  await Promise.all([seed(Review, reviews), seed(Dealership, dealerships)]);
  const latest = await Review.findOne().sort({ id: -1 }).lean();
  await mongoose.connection.collection('counters').updateOne(
    { _id: 'reviewId' }, { $max: { value: latest.id } }, { upsert: true },
  );
  app.listen(port, () => console.log(`Dealership service listening on port ${port}`));
}

start().catch(error => {
  console.error(error);
  process.exit(1);
});
