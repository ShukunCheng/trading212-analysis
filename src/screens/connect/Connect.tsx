import { type FormEvent, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import type { AlpacaEnv, Trading212Env } from '../../core/credentials/types';
import { getProxyUrl, setProxyUrl } from '../../data/connection';
import { useConnection } from '../../data/useConnection';
import { Icon } from '../../ui/primitives/Icon';
import { credentialStore } from '../../web/credentials/local-store';

function Field(props: {
  id: string;
  label: string;
  value: string;
  onChange: (v: string) => void;
  type?: string;
  placeholder?: string;
  hint?: string;
}) {
  const { id, label, value, onChange, type = 'text', placeholder, hint } = props;
  return (
    <div style={{ marginBottom: 14 }}>
      <label
        htmlFor={id}
        style={{ display: 'block', fontSize: 'var(--fs-3)', fontWeight: 500, marginBottom: 6 }}
      >
        {label}
      </label>
      <input
        id={id}
        className="input"
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        autoComplete="off"
        spellCheck={false}
      />
      {hint && (
        <div style={{ fontSize: 'var(--fs-2)', color: 'var(--text-tertiary)', marginTop: 4 }}>
          {hint}
        </div>
      )}
    </div>
  );
}

// Connect accounts (BYOK). Keys are stored only in localStorage on this device.
export function Connect() {
  const navigate = useNavigate();
  const { status, error, isLive, isConnecting, connect, disconnect } = useConnection();
  const initial = credentialStore.load();
  const [proxyUrl, setProxy] = useState(
    getProxyUrl() || (import.meta.env.DEV ? 'http://localhost:8787' : ''),
  );
  const [t212Env, setT212Env] = useState<Trading212Env>(initial.trading212Env ?? 'demo');
  const [t212Key, setT212Key] = useState(initial.trading212Key ?? '');
  const [alpacaKeyId, setAlpacaKeyId] = useState(initial.alpacaKeyId ?? '');
  const [alpacaSecret, setAlpacaSecret] = useState(initial.alpacaSecret ?? '');
  const [alpacaEnv, setAlpacaEnv] = useState<AlpacaEnv>(initial.alpacaEnv ?? 'paper');

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    setProxyUrl(proxyUrl);
    credentialStore.save({
      trading212Key: t212Key,
      trading212Env: t212Env,
      alpacaKeyId,
      alpacaSecret,
      alpacaEnv,
    });
    void connect();
  };

  const onClear = () => {
    credentialStore.clear();
    setT212Key('');
    setAlpacaKeyId('');
    setAlpacaSecret('');
    disconnect();
  };

  return (
    <div className="page" style={{ maxWidth: 640 }}>
      <button
        type="button"
        className="btn btn-ghost btn-sm"
        style={{ marginBottom: 12, paddingLeft: 6 }}
        onClick={() => navigate(-1)}
      >
        <Icon name="arrowleft" size={15} /> Back
      </button>
      <h1
        style={{
          fontSize: 'var(--fs-8)',
          fontWeight: 700,
          letterSpacing: '-0.02em',
          margin: '0 0 8px',
        }}
      >
        Connect your accounts
      </h1>

      <div
        className="card"
        style={{
          display: 'flex',
          gap: 10,
          padding: 14,
          marginBottom: 18,
          borderColor: 'var(--accent-border)',
          background: 'var(--accent-bg)',
        }}
      >
        <Icon
          name="lock"
          size={16}
          style={{ color: 'var(--accent)', flexShrink: 0, marginTop: 1 }}
        />
        <div style={{ fontSize: 'var(--fs-3)', color: 'var(--text-secondary)' }}>
          Keys are stored <strong>only on this device</strong> (localStorage) and only ever sent to
          the API or your own proxy. Use a <strong>READ-ONLY</strong> Trading212 key and an Alpaca{' '}
          <strong>paper-account</strong> key. <strong>Trading212</strong> needs the{' '}
          <code>worker/</code> proxy (see its README); Alpaca connects directly.
        </div>
      </div>

      {(status === 'error' || isLive) && (
        <div
          className="card"
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 8,
            padding: '10px 14px',
            marginBottom: 18,
            borderColor: isLive ? 'var(--up-border)' : 'var(--down-border)',
            background: isLive ? 'var(--up-bg)' : 'var(--down-bg)',
            color: isLive ? 'var(--up-strong)' : 'var(--down)',
            fontSize: 'var(--fs-3)',
          }}
        >
          <Icon name={isLive ? 'success' : 'warn'} size={16} />
          <span>
            {isLive
              ? 'Connected — live data is active.'
              : `Connection failed: ${error ?? 'unknown error'}`}
          </span>
        </div>
      )}

      <form onSubmit={onSubmit}>
        <div className="card" style={{ marginBottom: 16 }}>
          <div style={{ fontWeight: 600, fontSize: 'var(--fs-5)', marginBottom: 12 }}>
            Worker proxy · Trading212 only
          </div>
          <Field
            id="proxyUrl"
            label="CORS proxy URL"
            value={proxyUrl}
            onChange={setProxy}
            placeholder="https://your-worker.workers.dev"
            hint="Only needed for Trading212 — Alpaca connects directly, so leave blank if you only use Alpaca. Point it at your deployed worker/ (or http://localhost:8787 when running npm run dev:all)."
          />
        </div>

        <div className="card" style={{ marginBottom: 16 }}>
          <div style={{ fontWeight: 600, fontSize: 'var(--fs-5)', marginBottom: 12 }}>
            Trading212 · portfolio
          </div>
          <div style={{ marginBottom: 14 }}>
            <div style={{ fontSize: 'var(--fs-3)', fontWeight: 500, marginBottom: 6 }}>
              Environment
            </div>
            <div className="tabs">
              {(['demo', 'live'] as const).map((e) => (
                <div
                  key={e}
                  className={`tab ${t212Env === e ? 'active' : ''}`}
                  onClick={() => setT212Env(e)}
                  style={{ textTransform: 'capitalize' }}
                >
                  {e}
                </div>
              ))}
            </div>
          </div>
          <Field
            id="t212Key"
            label="Read-only API key"
            value={t212Key}
            onChange={setT212Key}
            type="password"
            placeholder="Trading212 READ-ONLY key"
            hint="Generate a key with no trading permission. Required scopes: account + portfolio."
          />
        </div>

        <div className="card" style={{ marginBottom: 16 }}>
          <div style={{ fontWeight: 600, fontSize: 'var(--fs-5)', marginBottom: 12 }}>
            Alpaca · market data
          </div>
          <div style={{ marginBottom: 14 }}>
            <div style={{ fontSize: 'var(--fs-3)', fontWeight: 500, marginBottom: 6 }}>
              Account type
            </div>
            <div className="tabs">
              {(['paper', 'live'] as const).map((e) => (
                <div
                  key={e}
                  className={`tab ${alpacaEnv === e ? 'active' : ''}`}
                  onClick={() => setAlpacaEnv(e)}
                  style={{ textTransform: 'capitalize' }}
                >
                  {e}
                </div>
              ))}
            </div>
          </div>
          <Field
            id="alpacaKeyId"
            label="API key id"
            value={alpacaKeyId}
            onChange={setAlpacaKeyId}
            type="password"
            placeholder="APCA-API-KEY-ID"
            hint="A paper-account key is recommended (it can't move real money)."
          />
          <Field
            id="alpacaSecret"
            label="API secret"
            value={alpacaSecret}
            onChange={setAlpacaSecret}
            type="password"
            placeholder="APCA-API-SECRET-KEY"
          />
        </div>

        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <button type="submit" className="btn btn-primary btn-lg" disabled={isConnecting}>
            {isConnecting ? 'Connecting…' : isLive ? 'Reconnect' : 'Save & connect'}
          </button>
          {isLive && (
            <button type="button" className="btn btn-secondary btn-lg" onClick={disconnect}>
              Disconnect
            </button>
          )}
          <button
            type="button"
            className="btn btn-ghost btn-lg"
            style={{ color: 'var(--down)' }}
            onClick={onClear}
          >
            Clear keys
          </button>
        </div>
      </form>
    </div>
  );
}
