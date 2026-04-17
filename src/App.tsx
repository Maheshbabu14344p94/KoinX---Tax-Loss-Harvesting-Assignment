import { useEffect, useMemo, useState } from 'react';
import { fetchCapitalGains, fetchHoldings } from './api/mockApi';
import { computePostHarvestGains, summarizeGains } from './utils/capitalGains';
import type { CapitalGains, Holding } from './types';

const INR_FORMATTER = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 2,
});

const QUANTITY_FORMATTER = new Intl.NumberFormat('en-US', {
  maximumFractionDigits: 8,
});

const PRICE_FORMATTER = new Intl.NumberFormat('en-IN', {
  maximumFractionDigits: 4,
});

const ROWS_PER_PAGE = 8;

const formatInr = (value: number): string => INR_FORMATTER.format(value);

const formatQty = (value: number): string => QUANTITY_FORMATTER.format(value);

const formatPrice = (value: number): string => `₹${PRICE_FORMATTER.format(value)}`;

interface GainsCardProps {
  title: string;
  gains: CapitalGains;
  variant: 'pre' | 'post';
  savings?: number;
}

const GainsCard = ({ title, gains, variant, savings }: GainsCardProps) => {
  const summary = summarizeGains(gains);

  return (
    <article className={`gains-card gains-card--${variant}`}>
      <h2>{title}</h2>
      <div className="gains-grid">
        <section className="gains-row">
          <h3>Short-term</h3>
          <dl>
            <div>
              <dt>Profits</dt>
              <dd>{formatInr(gains.stcg.profits)}</dd>
            </div>
            <div>
              <dt>Losses</dt>
              <dd>{formatInr(gains.stcg.losses)}</dd>
            </div>
            <div className="net">
              <dt>Net Capital Gains</dt>
              <dd>{formatInr(summary.netStcg)}</dd>
            </div>
          </dl>
        </section>

        <section className="gains-row">
          <h3>Long-term</h3>
          <dl>
            <div>
              <dt>Profits</dt>
              <dd>{formatInr(gains.ltcg.profits)}</dd>
            </div>
            <div>
              <dt>Losses</dt>
              <dd>{formatInr(gains.ltcg.losses)}</dd>
            </div>
            <div className="net">
              <dt>Net Capital Gains</dt>
              <dd>{formatInr(summary.netLtcg)}</dd>
            </div>
          </dl>
        </section>
      </div>

      <footer>
        <span>Realised Capital Gains</span>
        <strong>{formatInr(summary.realized)}</strong>
      </footer>

      {variant === 'post' && savings && savings > 0 ? (
        <p className="savings-banner">You&apos;re going to save {formatInr(savings)}</p>
      ) : null}
    </article>
  );
};

const App = () => {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [holdings, setHoldings] = useState<Holding[]>([]);
  const [preHarvestGains, setPreHarvestGains] = useState<CapitalGains | null>(null);
  const [selectedHoldingIds, setSelectedHoldingIds] = useState<Set<string>>(new Set());
  const [showAll, setShowAll] = useState(false);

  const loadData = async () => {
    setLoading(true);
    setError(null);

    try {
      const [holdingsResponse, capitalGainsResponse] = await Promise.all([
        fetchHoldings(),
        fetchCapitalGains(),
      ]);
      setHoldings(holdingsResponse);
      setPreHarvestGains(capitalGainsResponse.capitalGains);
      setSelectedHoldingIds(new Set());
    } catch {
      setError('We could not load portfolio data. Please retry.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadData();
  }, []);

  const afterHarvestGains = useMemo(() => {
    if (!preHarvestGains) {
      return null;
    }

    return computePostHarvestGains(preHarvestGains, holdings, selectedHoldingIds);
  }, [holdings, preHarvestGains, selectedHoldingIds]);

  const preSummary = useMemo(() => {
    if (!preHarvestGains) {
      return null;
    }

    return summarizeGains(preHarvestGains);
  }, [preHarvestGains]);

  const postSummary = useMemo(() => {
    if (!afterHarvestGains) {
      return null;
    }

    return summarizeGains(afterHarvestGains);
  }, [afterHarvestGains]);

  const savings =
    preSummary && postSummary && preSummary.realized > postSummary.realized
      ? preSummary.realized - postSummary.realized
      : 0;

  const allSelected = holdings.length > 0 && selectedHoldingIds.size === holdings.length;

  const visibleRows = showAll ? holdings : holdings.slice(0, ROWS_PER_PAGE);

  const toggleSelectAll = () => {
    if (allSelected) {
      setSelectedHoldingIds(new Set());
      return;
    }

    setSelectedHoldingIds(new Set(holdings.map((holding) => holding.id)));
  };

  const toggleRowSelection = (holdingId: string) => {
    setSelectedHoldingIds((previous) => {
      const next = new Set(previous);
      if (next.has(holdingId)) {
        next.delete(holdingId);
      } else {
        next.add(holdingId);
      }
      return next;
    });
  };

  if (loading) {
    return (
      <main className="page-state">
        <p className="loader">Loading portfolio data...</p>
      </main>
    );
  }

  if (error || !preHarvestGains || !afterHarvestGains) {
    return (
      <main className="page-state">
        <p>{error ?? 'Something went wrong.'}</p>
        <button type="button" onClick={() => void loadData()}>
          Retry
        </button>
      </main>
    );
  }

  return (
    <main className="app-shell">
      <header className="hero">
        <p className="eyebrow">KoinX Assignment</p>
        <h1>Tax Loss Harvesting</h1>
        <p>Select holdings to simulate harvesting and compare realised capital gains instantly.</p>
      </header>

      <section className="cards" aria-label="Capital gains summary">
        <GainsCard title="Pre Harvesting" gains={preHarvestGains} variant="pre" />
        <GainsCard
          title="After Harvesting"
          gains={afterHarvestGains}
          variant="post"
          savings={savings}
        />
      </section>

      <section className="table-panel">
        <div className="table-header">
          <h2>Holdings</h2>
          <p>
            Selected: <strong>{selectedHoldingIds.size}</strong> / {holdings.length}
          </p>
        </div>

        <div className="table-wrapper">
          <table>
            <thead>
              <tr>
                <th>
                  <label className="checkbox-wrap">
                    <input
                      type="checkbox"
                      checked={allSelected}
                      onChange={toggleSelectAll}
                      aria-label="Select all holdings"
                    />
                    <span>Asset</span>
                  </label>
                </th>
                <th>Holdings / Avg Buy Price</th>
                <th>Current Price</th>
                <th>Short-Term Gain</th>
                <th>Long-Term Gain</th>
                <th>Amount to Sell</th>
              </tr>
            </thead>
            <tbody>
              {visibleRows.map((holding) => {
                const isSelected = selectedHoldingIds.has(holding.id);

                return (
                  <tr key={holding.id} className={isSelected ? 'selected' : ''}>
                    <td>
                      <label className="asset-cell">
                        <input
                          type="checkbox"
                          checked={isSelected}
                          onChange={() => toggleRowSelection(holding.id)}
                          aria-label={`Select ${holding.coin}`}
                        />
                        <img src={holding.logo} alt={holding.coinName} loading="lazy" />
                        <span>
                          <strong>{holding.coin}</strong>
                          <small>{holding.coinName}</small>
                        </span>
                      </label>
                    </td>
                    <td>
                      <strong>{formatQty(holding.totalHolding)}</strong>
                      <small>{formatPrice(holding.averageBuyPrice)}</small>
                    </td>
                    <td>{formatPrice(holding.currentPrice)}</td>
                    <td>
                      <strong className={holding.stcg.gain >= 0 ? 'gain' : 'loss'}>
                        {formatInr(holding.stcg.gain)}
                      </strong>
                      <small>Bal: {formatQty(holding.stcg.balance)}</small>
                    </td>
                    <td>
                      <strong className={holding.ltcg.gain >= 0 ? 'gain' : 'loss'}>
                        {formatInr(holding.ltcg.gain)}
                      </strong>
                      <small>Bal: {formatQty(holding.ltcg.balance)}</small>
                    </td>
                    <td>{isSelected ? formatQty(holding.totalHolding) : '-'}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {holdings.length > ROWS_PER_PAGE ? (
          <button className="view-all" type="button" onClick={() => setShowAll((value) => !value)}>
            {showAll ? 'Show Less' : 'View All'}
          </button>
        ) : null}
      </section>
    </main>
  );
};

export default App;
