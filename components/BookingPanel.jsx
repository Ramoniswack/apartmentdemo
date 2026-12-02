'use client';
import { useState } from 'react';
import Icon, { Star } from './Icons';
import DateRange from './DateRange';
import { useApp } from './Providers';
import { PLANS, rateFor } from '../lib/data';
import { fmtShort, nightsBetween } from '../lib/dates';

// Nightly price and inquiry panel (demo: nothing is sent).
export default function BookingPanel({ l, dates, setDates, guests, setGuests, blocked }) {
  const { fmt } = useApp();
  const [cal, setCal] = useState(false);
  const [gOpen, setGOpen] = useState(false);
  const [f, setF] = useState({ name: '', contact: '', msg: '' });
  const [err, setErr] = useState('');
  const [sent, setSent] = useState(null);

  const P = PLANS[0];
  const price = rateFor(l, 'night');
  const nights = dates.start && dates.end ? nightsBetween(dates.start, dates.end) : 0;
  const units = nights;
  const stay = units * price;
  const service = Math.round(stay * 0.1);
  const total = stay + (units ? l.cleaning : 0) + service;
  const unitLabel = (n) => (n === 1 ? P.unit : P.plural);
  const set = (k) => (e) => { setF({ ...f, [k]: e.target.value }); setErr(''); };
  const submit = (e) => {
    e.preventDefault();
    if (!f.name.trim()) return setErr('Please enter your name.');
    if (!f.contact.trim()) return setErr('Add a phone number or email so the host can reply.');
    setSent({ name: f.name.trim() });
  };

  return (
    <div className="book" id="booking">
      <div className="book-price">
        <span><b>{fmt(price)}</b> <span className="muted">{P.unit}</span></span>
        <span className="rate"><Star size={13} /> {l.rating.toFixed(2)} · <a href="#reviews" className="ul">{l.reviews} reviews</a></span>
      </div>
      <p className="book-sub muted small-t">
        {fmt(l.cleaning)} one-time cleaning fee
      </p>

      <div className="book-fields">
        <button className="bf" onClick={() => { setCal(!cal); setGOpen(false); }} aria-expanded={cal}>
          <small>Check-in</small><span>{dates.start ? fmtShort(dates.start) : 'Add date'}</span>
        </button>
        <button className="bf" onClick={() => { setCal(!cal); setGOpen(false); }} aria-expanded={cal}>
          <small>Check-out</small><span>{dates.end ? fmtShort(dates.end) : 'Add date'}</span>
        </button>
        <button className="bf wide" onClick={() => { setGOpen(!gOpen); setCal(false); }} aria-expanded={gOpen}>
          <small>Guests</small><span>{guests} guest{guests > 1 ? 's' : ''}</span><Icon name="chevD" size={16} />
        </button>
      </div>
      {cal && <div className="book-cal"><DateRange start={dates.start} end={dates.end} onChange={(d) => { setDates(d); setSent(null); }} blocked={blocked} months={1} /></div>}

      {gOpen && (
        <div className="book-g">
          <div><b>Guests</b><span className="muted small-t">Up to {l.guests} guests</span></div>
          <div className="stepper">
            <button onClick={() => setGuests(Math.max(1, guests - 1))} disabled={guests <= 1} aria-label="Fewer guests"><Icon name="minus" size={14} /></button>
            <span aria-live="polite">{guests}</span>
            <button onClick={() => setGuests(Math.min(l.guests, guests + 1))} disabled={guests >= l.guests} aria-label="More guests"><Icon name="plus" size={14} /></button>
          </div>
        </div>
      )}

      {units > 0 ? (
        <div className="sum">
          <div><span>{fmt(price)} × {units} {unitLabel(units)}</span><span>{fmt(stay)}</span></div>
          <div><span>Cleaning fee</span><span>{fmt(l.cleaning)}</span></div>
          <div><span>Service fee</span><span>{fmt(service)}</span></div>
          <div className="tot"><span>Asking total</span><span>{fmt(total)}</span></div>
        </div>
      ) : (
        <p className="center muted small-t" style={{ marginTop: 12 }}>Add dates to see the total price</p>
      )}
      <div className="deal">
        <h3 className="deal-h">Message the host</h3>
        {sent ? (
          <div className="ok" role="status">
            <b>Message sent, {sent.name}.</b>{' '}
            The host will get back to you with availability and details.
            <br /><span className="muted small-t">Demo only: nothing was actually sent.</span>
          </div>
        ) : (
          <form onSubmit={submit} noValidate>
            <label className="fld"><span>Your name</span><input type="text" value={f.name} onChange={set('name')} autoComplete="name" /></label>
            <label className="fld"><span>Phone or email</span><input type="text" value={f.contact} onChange={set('contact')} autoComplete="email" /></label>
            <label className="fld"><span>Message (optional)</span><textarea rows={3} value={f.msg} onChange={set('msg')} placeholder="Ask about availability, long stays or facilities" /></label>
            {err && <p className="err" role="alert">{err}</p>}
            <button type="submit" className="btn brand block">Send message</button>
            <p className="center muted small-t">No payment taken. You and the host agree the final price.</p>
          </form>
        )}
      </div>
    </div>
  );
}
