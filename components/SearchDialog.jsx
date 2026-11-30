'use client';
import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import Icon, { Star } from './Icons';
import { CATEGORIES, EXPERIENCES, LISTINGS, img } from '../lib/data';
import { blockedRanges, nightsBetween, rangeIsFree } from '../lib/dates';
import { useApp } from './Providers';

const CAT_LABEL = Object.fromEntries(CATEGORIES.map((c) => [c.id, c.label]));

function haystack(l) {
  return [l.title, l.area, l.type, ...l.cats.map((c) => CAT_LABEL[c] || c), ...l.amenities]
    .join(' ')
    .toLowerCase();
}

export default function SearchDialog({ open, onClose, kind = 'apartments', area = '', start = null, end = null, guests = 1 }) {
  const isExp = kind === 'experiences';
  const { fmt } = useApp();
  const [q, setQ] = useState('');

  useEffect(() => { if (open) setQ(''); }, [open]);

  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => { if (e.key === 'Escape') onClose(); };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  const nights = start && end ? nightsBetween(start, end) : 0;

  const results = useMemo(() => {
    if (!open) return [];
    const needle = q.trim().toLowerCase();
    if (isExp) {
      return EXPERIENCES.filter((e) =>
        !needle || [e.title, e.area, e.dur, e.tag, e.time].filter(Boolean).join(' ').toLowerCase().includes(needle)
      ).slice(0, 12);
    }
    return LISTINGS.filter((l) =>
      (!area || l.area === area) &&
      l.guests >= (guests || 1) &&
      (!nights || rangeIsFree(start, end, blockedRanges(l))) &&
      (!needle || haystack(l).includes(needle))
    ).slice(0, 12);
  }, [open, q, isExp, area, guests, start, end, nights]);

  if (!open) return null;

  const params = new URLSearchParams();
  if (area) params.set('area', area);
  if (start && end) { params.set('in', start); params.set('out', end); }
  if (guests > 1) params.set('guests', String(guests));
  const query = params.toString();
  const filtered = !!(area || nights || guests > 1);

  return (
    <div className="modal-back" onClick={onClose}>
      <div className="modal-box hsr" role="dialog" aria-modal="true" aria-label={isExp ? 'Search experiences' : 'Search apartments'} onClick={(e) => e.stopPropagation()}>
        <div className="modal-top">
          <button type="button" className="icon-btn" onClick={onClose} aria-label="Close"><Icon name="close" size={18} /></button>
          <b>{isExp ? 'Search experiences' : 'Search apartments'}</b>
          <span />
        </div>
        <div className="modal-body hsr-body" data-lenis-prevent>
          <label className="hsr-field">
            <Icon name="search" size={18} />
            <input
              autoFocus
              type="search"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder={isExp ? 'Search experiences, areas or activities' : 'Search by name, neighbourhood or amenity'}
              aria-label={isExp ? 'Search experiences' : 'Search apartments'}
            />
            {q && (
              <button type="button" className="icon-btn" onClick={() => setQ('')} aria-label="Clear search">
                <Icon name="close" size={14} />
              </button>
            )}
          </label>
          <p className="hsr-count" role="status">
            {results.length} {isExp
              ? (results.length === 1 ? 'experience' : 'experiences')
              : (results.length === 1 ? 'apartment' : 'apartments')} found
            {!isExp && nights ? ` · ${nights} night${nights > 1 ? 's' : ''}` : ''}
          </p>
          {results.length === 0 ? (
            <div className="empty">
              <h3>No {isExp ? 'experiences' : 'apartments'} match your search</h3>
              <p className="muted">{isExp ? 'Try a different keyword like “lake”, “sunrise” or an area name.' : 'Try a different keyword, or clear the neighbourhood, dates and guests filters.'}</p>
              <button type="button" className="btn out" onClick={onClose}>Close search</button>
            </div>
          ) : isExp ? (
            <div className="hsr-list">
              {results.map((e) => (
                <Link
                  key={e.id}
                  href={`/experiences#exp-${e.id}`}
                  className="hsr-item"
                  onClick={(ev) => {
                    const el = document.getElementById(`exp-${e.id}`);
                    const target = el && el.getClientRects().length ? el : document.getElementById('experience-list');
                    if (target) { ev.preventDefault(); target.scrollIntoView({ behavior: 'smooth', block: target.id === 'experience-list' ? 'start' : 'center' }); }
                    onClose();
                  }}
                >
                  <img src={img(e.img)} alt="" loading="lazy" style={{ objectPosition: e.pos }} />
                  <span className="hsr-info">
                    <b>{e.title}</b>
                    <span>{e.area} · {e.dur}{e.time ? ` · ${e.time}` : ''}</span>
                    <em>from NPR {e.price.toLocaleString('en-IN')} person</em>
                  </span>
                  <span className="rate hsr-rate"><Star size={13} /> {e.rating.toFixed(2)}</span>
                </Link>
              ))}
            </div>
          ) : (
            <div className="hsr-list">
              {results.map((l) => (
                <Link key={l.id} href={`/apartments/${l.id}`} className="hsr-item">
                  <img src={img(l.images[0])} alt="" loading="lazy" />
                  <span className="hsr-info">
                    <b>{l.title}</b>
                    <span>{l.area} · {l.bedrooms} bedroom{l.bedrooms > 1 ? 's' : ''} · Up to {l.guests} guests</span>
                    <em>{fmt(l.price)} / night</em>
                  </span>
                  <span className="rate hsr-rate"><Star size={13} /> {l.rating.toFixed(2)}</span>
                </Link>
              ))}
            </div>
          )}
        </div>
        <div className="modal-foot">
          {isExp ? (
            <Link href="#experience-list" className="btn dark" onClick={(ev) => { const el = document.getElementById('experience-list'); if (el) { ev.preventDefault(); el.scrollIntoView({ behavior: 'smooth' }); } onClose(); }}>Browse all experiences</Link>
          ) : (
            <>
              <span className="muted small-t">{filtered ? `Filtered by ${[area, nights ? `${nights} nights` : '', guests > 1 ? `${guests}+ guests` : ''].filter(Boolean).join(' · ')}` : 'All apartments in Pokhara'}</span>
              <Link href={query ? `/apartments?${query}` : '/apartments'} className="btn dark">View all apartments</Link>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
