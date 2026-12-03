import { useState } from 'react';
import { getAnnouncementBar, getCartSummary } from '../../api/endpoints.js';
import { useApi } from '../../hooks/useApi.js';
import { ThemeToggle } from '../ThemeToggle/ThemeToggle.jsx';
import envelopeIcon from '../../assets/topbar-envelope.svg';
import phoneIcon from '../../assets/topbar-phone.svg';
import userIcon from '../../assets/topbar-user.svg';
import heartIcon from '../../assets/topbar-heart.svg';
import cartIcon from '../../assets/topbar-cart.svg';
import './TopBar.css';

function Count({ summary, value, label }) {
  if (summary.error) {
    return (
      <span className="topbar__count topbar__count--error" title={`Couldn't load ${label}`} aria-label={`Couldn't load ${label}`}>
        !
      </span>
    );
  }
  if (summary.loading || !value) return null;
  return (
    <span className="topbar__count" aria-label={`${value} ${label}`} data-testid={`${label.split(' ')[0]}-count`}>
      {value}
    </span>
  );
}

function Picker({ label, options, value, onChange }) {
  return (
    <label className="topbar__picker">
      <span className="visually-hidden">{label}</span>
      <select value={value} onChange={e => onChange(e.target.value)}>
        {options.map(o => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
    </label>
  );
}

/** Section 1 — top announcement bar (Figma 79:1232). */
export function TopBar() {
  const bar = useApi(getAnnouncementBar);
  const summary = useApi(getCartSummary);
  const [language, setLanguage] = useState(null);
  const [currency, setCurrency] = useState(null);

  const data = bar.data;
  const login = data?.links.find(l => l.label === 'Login');

  return (
    <div className="topbar" data-testid="topbar">
      <div className="container topbar__inner">
        {bar.error && (
          <p className="topbar__error" role="alert">
            Couldn&apos;t load the top bar.{' '}
            <button type="button" onClick={bar.retry}>
              Retry
            </button>
          </p>
        )}
        {data && (
          <>
            <div className="topbar__contact">
              <a href={`mailto:${data.contact.email}`} className="topbar__item" aria-label={`Email ${data.contact.email}`}>
                <img src={envelopeIcon} alt="" width="16" height="16" />
                <span className="topbar__hide-phone">{data.contact.email}</span>
              </a>
              <a href={`tel:${data.contact.phone.replace(/[^\d+]/g, '')}`} className="topbar__item" aria-label={`Call ${data.contact.phone}`}>
                <img src={phoneIcon} alt="" width="16" height="16" />
                <span className="topbar__hide-phone">{data.contact.phone}</span>
              </a>
            </div>
            <div className="topbar__actions">
              <Picker
                label="Language"
                value={language ?? data.languages.find(l => l.default)?.code}
                onChange={setLanguage}
                options={data.languages.map(l => ({ value: l.code, label: l.label }))}
              />
              <Picker
                label="Currency"
                value={currency ?? data.currencies.find(c => c.default)?.code}
                onChange={setCurrency}
                options={data.currencies.map(c => ({ value: c.code, label: c.code }))}
              />
              {login && (
                <a href={login.url} className="topbar__item">
                  <span>{login.label}</span>
                  <img src={userIcon} alt="" width="16" height="16" />
                </a>
              )}
              <a href="/wishlist" className="topbar__item" aria-label="Wishlist">
                <span className="topbar__hide-phone" aria-hidden="true">
                  Wishlist
                </span>
                <span className="topbar__icon">
                  <img src={heartIcon} alt="" width="16" height="16" />
                  <Count summary={summary} value={summary.data?.wishlist.itemCount} label="wishlist items" />
                </span>
              </a>
              <a href="/cart" className="topbar__item" aria-label="Cart">
                <span className="topbar__icon">
                  <img src={cartIcon} alt="" width="24" height="24" />
                  <Count summary={summary} value={summary.data?.cart.itemCount} label="cart items" />
                </span>
              </a>
            </div>
          </>
        )}
        {/* Always shown, even while the top bar data loads or fails. */}
        <div className="topbar__theme">
          <ThemeToggle />
        </div>
      </div>
    </div>
  );
}
