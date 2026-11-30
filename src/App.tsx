import { useMemo, useState, type ReactNode } from 'react';
import {
  ArrowDownRight,
  ArrowRight,
  ArrowUpRight,
  BadgeCheck,
  BookOpen,
  Calculator,
  ChartNoAxesCombined,
  Check,
  ChevronDown,
  CircleHelp,
  Download,
  Landmark,
  Plus,
  Printer,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  Trash2,
  Wallet,
  X,
} from 'lucide-react';
import {
  calculateComparison,
  sampleOffers,
  type AmortizationRow,
  type CompoundingFrequency,
  type LoanOfferInput,
  type LoanOfferResult,
} from './lib/loan';

const money = (value: number) =>
  `Rs. ${new Intl.NumberFormat('en-PK', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(value)}`;
const shortMoney = (value: number) =>
  `Rs. ${new Intl.NumberFormat('en-PK', { maximumFractionDigits: 0 }).format(value)}`;
const percent = (value: number) => `${(value * 100).toFixed(2)}%`;
const frequencies: { value: CompoundingFrequency; label: string }[] = [
  { value: 'annually', label: 'Annually' },
  { value: 'semi-annually', label: 'Semi-annually' },
  { value: 'quarterly', label: 'Quarterly' },
  { value: 'monthly', label: 'Monthly' },
  { value: 'daily', label: 'Daily' },
];

function makeBlankOffers(): LoanOfferInput[] {
  return [
    { id: 'offer-a', name: 'Lender One', annualRate: 0, months: 24, compounding: 'monthly' },
    { id: 'offer-b', name: 'Lender Two', annualRate: 0, months: 36, compounding: 'monthly' },
  ];
}

function BarComparison({
  title,
  subtitle,
  offers,
  field,
}: {
  title: string;
  subtitle: string;
  offers: LoanOfferResult[];
  field: 'totalRepayment' | 'regularMonthlyPayment';
}) {
  const top = Math.max(...offers.map((offer) => offer[field]), 1);
  const colors = ['#28c6a5', '#82a9ff', '#e5b56d', '#b09bf0', '#e58b80'];
  return (
    <article className="chart-card">
      <div className="chart-heading">
        <div><span className="eyebrow">OFFER ANALYSIS</span><h3>{title}</h3><p>{subtitle}</p></div>
        <span className="chart-icon"><ChartNoAxesCombined size={18} /></span>
      </div>
      <div className="bar-list">
        {offers.map((offer, index) => (
          <div className="bar-row" key={offer.id}>
            <div className="bar-meta"><b>{offer.name}</b><strong>{money(offer[field])}</strong></div>
            <div className="bar-track"><span style={{ width: `${(offer[field] / top) * 100}%`, background: colors[index % colors.length] }} /></div>
          </div>
        ))}
      </div>
      <div className="chart-caption">Calculated from your current inputs · PKR</div>
    </article>
  );
}

function PrincipalInterestChart({ offers, principal }: { offers: LoanOfferResult[]; principal: number }) {
  const colors = ['#28c6a5', '#82a9ff', '#e5b56d', '#b09bf0', '#e58b80'];
  return (
    <article className="chart-card">
      <div className="chart-heading">
        <div><span className="eyebrow">PAYMENT COMPOSITION</span><h3>Principal vs interest</h3><p>How much of the repayment returns the borrowed amount versus financing cost.</p></div>
        <span className="chart-icon"><Wallet size={18} /></span>
      </div>
      <div className="composition-list">
        {offers.map((offer, index) => {
          const principalShare = (principal / offer.totalRepayment) * 100;
          const interestShare = 100 - principalShare;
          return (
            <div className="composition-item" key={offer.id}>
              <div className="bar-meta"><b>{offer.name}</b><strong>{money(offer.totalRepayment)}</strong></div>
              <div className="composition-track"><span style={{ width: `${principalShare}%`, background: colors[index % colors.length] }} /><span style={{ width: `${interestShare}%` }} /></div>
              <div className="legend-line"><span><i style={{ background: colors[index % colors.length] }} /> Principal {principalShare.toFixed(1)}%</span><span><i className="interest-dot" /> Interest {interestShare.toFixed(1)}%</span></div>
            </div>
          );
        })}
      </div>
    </article>
  );
}

function BalanceChart({ offers, principal }: { offers: LoanOfferResult[]; principal: number }) {
  const maxMonths = Math.max(...offers.map((offer) => offer.months), 1);
  const colors = ['#28c6a5', '#82a9ff', '#e5b56d', '#b09bf0', '#e58b80'];
  const x0 = 48;
  const x1 = 610;
  const y0 = 18;
  const y1 = 188;
  return (
    <article className="chart-card balance-card">
      <div className="chart-heading"><div><span className="eyebrow">AMORTIZATION VISUAL</span><h3>Remaining loan balance</h3><p>Outstanding principal over each offer's repayment period.</p></div><span className="chart-icon"><ArrowDownRight size={18} /></span></div>
      <div className="balance-plot">
        <svg viewBox="0 0 630 225" role="img" aria-label="Remaining loan balance line chart">
          {[0, 1, 2, 3, 4].map((step) => {
            const y = y0 + (step / 4) * (y1 - y0);
            return <g key={step}><line x1={x0} x2={x1} y1={y} y2={y} className="grid-line" /><text x="3" y={y + 4} className="axis-label">{Math.round((principal * (1 - step / 4)) / 1000)}k</text></g>;
          })}
          <text x={x0} y="215" className="axis-label">Month 0</text><text x={x1} y="215" textAnchor="end" className="axis-label">{maxMonths} months</text>
          {offers.map((offer, index) => {
            const points = [{ month: 0, balance: principal }, ...offer.schedule.map((row) => ({ month: row.month, balance: row.closingBalance }))];
            const path = points.map((point, pointIndex) => {
              const x = x0 + (point.month / maxMonths) * (x1 - x0);
              const y = y0 + (1 - point.balance / principal) * (y1 - y0);
              return `${pointIndex === 0 ? 'M' : 'L'} ${x.toFixed(2)} ${y.toFixed(2)}`;
            }).join(' ');
            return <path key={offer.id} d={path} fill="none" stroke={colors[index % colors.length]} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />;
          })}
        </svg>
      </div>
      <div className="legend-line chart-legend">{offers.map((offer, index) => <span key={offer.id}><i style={{ background: colors[index % colors.length] }} />{offer.name}</span>)}</div>
    </article>
  );
}

function ScheduleTable({ rows }: { rows: AmortizationRow[] }) {
  return (
    <div className="table-scroll schedule-scroll">
      <table className="schedule-table">
        <thead><tr><th>PAYMENT NO.</th><th>OPENING BALANCE</th><th>INSTALLMENT</th><th>INTEREST</th><th>PRINCIPAL</th><th>CLOSING BALANCE</th></tr></thead>
        <tbody>{rows.map((row) => <tr key={row.month}><td><span className="month-chip">{String(row.month).padStart(2, '0')}</span></td><td>{money(row.openingBalance)}</td><td>{money(row.payment)}</td><td>{money(row.interest)}</td><td className="principal-cell">{money(row.principal)}</td><td>{money(row.closingBalance)}</td></tr>)}</tbody>
      </table>
    </div>
  );
}

export default function App() {
  const [principal, setPrincipal] = useState('500000');
  const [offers, setOffers] = useState<LoanOfferInput[]>(makeBlankOffers);
  const [results, setResults] = useState<LoanOfferResult[] | null>(null);
  const [selectedId, setSelectedId] = useState('');
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [activeNav, setActiveNav] = useState('dashboard');

  const selected = useMemo(() => results?.find((offer) => offer.id === selectedId) ?? results?.[0] ?? null, [results, selectedId]);
  const lowestCost = results ? [...results].sort((a, b) => a.totalRepayment - b.totalRepayment)[0] : null;
  const lowestMonthly = results ? [...results].sort((a, b) => a.regularMonthlyPayment - b.regularMonthlyPayment)[0] : null;
  const amount = Number(principal);
  const maxInterest = results ? Math.max(...results.map((offer) => offer.totalInterest)) : 0;
  const minInterest = results ? Math.min(...results.map((offer) => offer.totalInterest)) : 0;
  const interestGap = maxInterest - minInterest;

  const resetResults = () => { setResults(null); setSelectedId(''); setNotice(''); };
  const updateOffer = (id: string, field: keyof LoanOfferInput, value: string | number) => {
    setOffers((current) => current.map((offer) => offer.id === id ? { ...offer, [field]: value } : offer));
    resetResults();
    setError('');
  };
  const calculate = () => {
    setError('');
    setNotice('');
    if (!Number.isFinite(amount) || amount <= 0) { setError('Enter a loan amount greater than zero.'); return; }
    for (const offer of offers) {
      if (!offer.name.trim()) { setError('Every offer must have a lender or bank name.'); return; }
      if (!Number.isFinite(offer.annualRate) || offer.annualRate < 0 || offer.annualRate > 100) { setError(`${offer.name}: enter an annual nominal rate from 0% to 100%.`); return; }
      if (!Number.isInteger(offer.months) || offer.months < 1 || offer.months > 600) { setError(`${offer.name}: repayment period must be a whole number from 1 to 600 months.`); return; }
    }
    try {
      const calculated = calculateComparison(amount, offers);
      setResults(calculated);
      setSelectedId(calculated[0].id);
      setNotice('Comparison calculated from your current inputs.');
      document.getElementById('results')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Unable to calculate these offers. Check the inputs and try again.');
    }
  };
  const loadSample = () => {
    setPrincipal('500000');
    setOffers(sampleOffers.map((offer) => ({ ...offer })));
    resetResults();
    setError('');
    setNotice('Illustrative sample values loaded. Select Calculate & Compare to generate the results.');
  };
  const reset = () => { setPrincipal('500000'); setOffers(makeBlankOffers()); resetResults(); setError(''); };
  const addOffer = () => {
    if (offers.length >= 5) { setError('You can compare up to five offers at a time.'); return; }
    setOffers((current) => [...current, { id: `offer-${Date.now()}`, name: `Lender ${current.length + 1}`, annualRate: 0, months: 24, compounding: 'monthly' }]);
    resetResults(); setError('');
  };
  const removeOffer = (id: string) => {
    if (offers.length <= 2) { setError('At least two offers are required for a comparison.'); return; }
    setOffers((current) => current.filter((offer) => offer.id !== id)); resetResults(); setError('');
  };
  const exportCSV = () => {
    if (!selected) return;
    const rows = [
      ['Payment Number', 'Opening Balance (PKR)', 'Monthly Installment (PKR)', 'Interest Portion (PKR)', 'Principal Portion (PKR)', 'Closing Balance (PKR)'],
      ...selected.schedule.map((row) => [String(row.month), row.openingBalance.toFixed(2), row.payment.toFixed(2), row.interest.toFixed(2), row.principal.toFixed(2), row.closingBalance.toFixed(2)]),
    ];
    const csv = rows.map((row) => row.map((cell) => `"${cell.replace(/"/g, '""')}"`).join(',')).join('\r\n');
    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8;' }));
    const link = document.createElement('a'); link.href = url;
    link.download = `loanwise-${selected.name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-amortization.csv`;
    document.body.appendChild(link); link.click(); link.remove(); URL.revokeObjectURL(url);
  };
  const scrollTo = (id: string) => {
    setActiveNav(id);
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };
  const printReport = () => window.print();

  return (
    <div className="app-shell">
      <header className="topbar no-print">
        <a className="brand" href="#dashboard" onClick={(event) => { event.preventDefault(); scrollTo('dashboard'); }}>
          <span className="brand-icon"><Landmark size={19} /></span><span className="brand-copy"><strong>LoanWise</strong><small>FINANCIAL CLARITY ENGINE</small></span>
        </a>
        <nav className="main-nav" aria-label="Main navigation">
          {[['dashboard', 'Dashboard'], ['compare', 'Compare loans'], ['amortization', 'Amortization'], ['formulas', 'Financial formulas'], ['about', 'About project']].map(([id, label]) => <a key={id} className={activeNav === id ? 'active' : ''} href={`#${id}`} onClick={(event) => { event.preventDefault(); scrollTo(id); }}>{label}</a>)}
        </nav>
        <button className="topbar-cta" onClick={() => scrollTo('compare')}>Start comparing <ArrowUpRight size={15} /></button>
      </header>

      <main>
        <section className="hero-section" id="dashboard">
          <div className="hero-grid">
            <div className="hero-copy">
              <div className="hero-kicker"><span className="live-dot" /> MATHEMATICAL ANALYSIS FOR FINANCE <span className="kicker-line" /></div>
              <h1>Compare loans.<br /><em>Understand</em> your<br />true cost.</h1>
              <p className="hero-description">A clearer way to compare financing offers. See the real cost behind every installment with transparent financial mathematics.</p>
              <div className="hero-actions"><button className="button button-primary" onClick={() => scrollTo('compare')}>Start comparing <ArrowRight size={17} /></button><button className="button button-ghost" onClick={loadSample}>Explore sample data <Sparkles size={16} /></button></div>
              <div className="hero-trust"><ShieldCheck size={16} /><span>Educational tool</span><b>·</b><span>PKR-based</span><b>·</b><span>No account required</span></div>
            </div>
            <div className="hero-visual">
              <div className="visual-orbit orbit-one" /><div className="visual-orbit orbit-two" /><div className="visual-glow" />
              <div className="visual-panel panel-back"><div className="mini-panel-top"><span>MONTHLY PAYMENT</span><span className="mini-status">● LIVE CALCULATOR</span></div><div className="mini-value">Rs. 23,536<span>.74</span></div><div className="mini-sparkline"><svg viewBox="0 0 260 58"><path d="M2 48 C32 46 38 25 65 31 S95 39 118 22 S152 32 175 13 S220 20 258 4" fill="none" stroke="#82a9ff" strokeWidth="2.6" strokeLinecap="round" /></svg></div></div>
              <div className="visual-panel panel-front"><div className="comparison-label"><span className="tiny-mark">LW</span> OFFER SNAPSHOT <span className="snapshot-dot" /></div><div className="snapshot-row"><span>Bank A</span><strong>12.00%</strong><small>nominal rate</small></div><div className="snapshot-divider" /><div className="snapshot-row"><span>Bank B</span><strong>15.00%</strong><small>nominal rate</small></div><div className="visual-insight"><span><Check size={14} /></span><p>Compare the whole picture,<br /><b>not just the monthly payment.</b></p></div></div>
              <div className="floating-chip chip-top"><ChartNoAxesCombined size={15} /> Smart comparison</div><div className="floating-chip chip-bottom"><Check size={13} /> Math, made clear.</div><div className="visual-caption">ILLUSTRATIVE DATA · NOT A BANK QUOTE</div>
            </div>
          </div>
          <div className="hero-bottomline"><span>01 / LOAN COMPARISON ENGINE</span><span>BUILT FOR FINANCIAL UNDERSTANDING <ArrowDownRight size={15} /></span></div>
        </section>

        <section className="metrics-section" aria-label="Comparison overview">
          <div className="metrics-intro"><span className="eyebrow">YOUR FINANCIAL OVERVIEW</span><p>One amount.<br /><b>Multiple perspectives.</b></p></div>
          <Metric icon={<Wallet size={17} />} label="LOAN AMOUNT" value={results ? money(amount) : '—'} note="Common principal" />
          <Metric icon={<Landmark size={17} />} label="OFFERS COMPARED" value={results ? String(results.length).padStart(2, '0') : '—'} note="Lender options" />
          <Metric icon={<ArrowDownRight size={17} />} label="LOWEST INSTALLMENT" value={lowestMonthly ? shortMoney(lowestMonthly.regularMonthlyPayment) : '—'} note={lowestMonthly?.name ?? 'Awaiting calculation'} />
          <Metric icon={<BadgeCheck size={17} />} label="LOWEST TOTAL COST" value={lowestCost ? shortMoney(lowestCost.totalRepayment) : '—'} note={lowestCost?.name ?? 'Awaiting calculation'} highlight />
        </section>

        <section className="content-section" id="compare">
          <div className="section-heading"><div><span className="eyebrow">02 / BUILD YOUR COMPARISON</span><h2>Put your offers<br /><em>side by side.</em></h2></div><p className="section-lead">Enter the same loan amount for every lender. Then adjust the nominal rate, repayment term and compounding convention to compare the real cost.</p></div>
          <div className="calculator-layout">
            <div className="calculator-main">
              <div className="input-panel"><div className="panel-heading"><div className="panel-heading-icon"><Wallet size={18} /></div><div><span className="eyebrow">STEP 01</span><h3>Loan details</h3></div><span className="panel-tag">COMMON TO ALL OFFERS</span></div>
                <label className="field-label" htmlFor="principal">Principal amount <span>PKR</span></label>
                <div className="principal-input-wrap"><span>Rs.</span><input id="principal" type="number" min="1" step="1000" value={principal} onChange={(event) => { setPrincipal(event.target.value); resetResults(); setError(''); }} placeholder="500000" /><span className="input-suffix">PKR</span></div>
                <p className="field-hint">The same starting principal is applied to each lender for a fair comparison.</p>
              </div>
              <div className="offers-heading"><div><span className="eyebrow">STEP 02</span><h3>Financing offers <span className="offer-count">{offers.length}/5</span></h3></div><span className="muted">Compare two to five offers</span></div>
              <div className="offer-list">{offers.map((offer, index) => <article className="offer-input-card" key={offer.id}>
                <div className="offer-card-top"><div className="offer-number">{String(index + 1).padStart(2, '0')}</div><div><span className="eyebrow">FINANCING OPTION</span><h4>Offer {String.fromCharCode(65 + index)}</h4></div>{index === 0 && <span className="offer-reference">REFERENCE OFFER</span>}{offers.length > 2 && <button className="icon-button remove-button" aria-label={`Remove ${offer.name}`} onClick={() => removeOffer(offer.id)}><Trash2 size={16} /></button>}</div>
                <div className="offer-fields">
                  <div className="field-group field-wide"><label htmlFor={`name-${offer.id}`}>Lender / bank name</label><input id={`name-${offer.id}`} type="text" maxLength={35} value={offer.name} onChange={(event) => updateOffer(offer.id, 'name', event.target.value)} placeholder="e.g. Bank A" /></div>
                  <div className="field-group"><label htmlFor={`rate-${offer.id}`}>Nominal annual rate</label><div className="input-with-unit"><input id={`rate-${offer.id}`} type="number" min="0" max="100" step="0.01" value={offer.annualRate} onChange={(event) => updateOffer(offer.id, 'annualRate', Number(event.target.value))} /><span>% p.a.</span></div></div>
                  <div className="field-group"><label htmlFor={`months-${offer.id}`}>Repayment period</label><div className="input-with-unit"><input id={`months-${offer.id}`} type="number" min="1" max="600" step="1" value={offer.months} onChange={(event) => updateOffer(offer.id, 'months', Number(event.target.value))} /><span>months</span></div></div>
                  <div className="field-group field-wide"><label htmlFor={`frequency-${offer.id}`}>Interest compounding frequency</label><div className="select-wrap"><select id={`frequency-${offer.id}`} value={offer.compounding} onChange={(event) => updateOffer(offer.id, 'compounding', event.target.value as CompoundingFrequency)}>{frequencies.map((frequency) => <option key={frequency.value} value={frequency.value}>{frequency.label}</option>)}</select><ChevronDown size={16} /></div></div>
                </div>
              </article>)}</div>
              <button className="add-offer-button" onClick={addOffer} disabled={offers.length >= 5}><Plus size={17} /> Add another offer <span>({5 - offers.length} remaining)</span></button>
              {error && <div className="alert alert-error" role="alert"><CircleHelp size={18} /><span>{error}</span><button aria-label="Dismiss error" onClick={() => setError('')}><X size={15} /></button></div>}
              {notice && <div className="alert alert-notice" role="status"><Check size={17} /><span>{notice}</span><button aria-label="Dismiss message" onClick={() => setNotice('')}><X size={15} /></button></div>}
              <div className="calculate-actions"><button className="button button-primary calculate-button" onClick={calculate}><Calculator size={18} /> Calculate & compare <ArrowRight size={17} /></button><button className="button button-soft" onClick={loadSample}><Sparkles size={16} /> Load sample data</button><button className="button button-text" onClick={reset}><RefreshCw size={15} /> Reset</button></div>
              <p className="privacy-note"><ShieldCheck size={14} /> Calculations run in your browser. No account or data submission is required.</p>
            </div>
            <aside className="calculator-aside"><div className="aside-card aside-dark"><span className="aside-number">01—02</span><span className="eyebrow">THE LOANWISE METHOD</span><h3>Same principal.<br /><em>Fair comparison.</em></h3><p>Each offer is converted to an effective monthly rate, then modelled with equal monthly payments on a reducing balance.</p><div className="aside-rule" /><div className="aside-mini-row"><span><i className="aside-dot teal" /> Rate conversion</span><b>EAR → monthly</b></div><div className="aside-mini-row"><span><i className="aside-dot blue" /> Repayment model</span><b>Reducing balance</b></div><div className="aside-mini-row"><span><i className="aside-dot gold" /> Payment structure</span><b>Equal installments</b></div></div><div className="aside-tip"><CircleHelp size={18} /><div><b>Look beyond the installment.</b><p>A longer term can lower the monthly payment while increasing total interest paid.</p></div></div></aside>
          </div>
        </section>

        <section className="content-section results-section" id="results">
          <div className="section-heading compact-heading"><div><span className="eyebrow">03 / YOUR RESULTS</span><h2>The numbers,<br /><em>made clear.</em></h2></div><button className="button button-soft no-print" onClick={printReport} disabled={!results}><Printer size={16} /> Print report</button></div>
          {!results ? <div className="empty-results"><div className="empty-icon"><Calculator size={25} /></div><div><h3>Your comparison will appear here.</h3><p>Enter two or more offers and choose Calculate & Compare, or load the illustrative sample values.</p></div><button className="button button-primary" onClick={() => scrollTo('compare')}>Enter loan offers <ArrowRight size={16} /></button></div> : <>
            <div className="result-callouts"><div className="winner-callout"><div className="winner-icon"><BadgeCheck size={20} /></div><div><span className="eyebrow">LOWEST TOTAL REPAYMENT</span><h3>{lowestCost?.name}</h3><p>{money(lowestCost?.totalRepayment ?? 0)} over {lowestCost?.months} months</p></div><span className="winner-tag">LOWEST COST</span></div><div className="insight-callout"><span className="insight-icon"><ArrowDownRight size={19} /></span><div><span className="eyebrow">TOTAL INTEREST GAP</span><strong>{money(interestGap)}</strong><p>{minInterest > 0 ? `${((interestGap / minInterest) * 100).toFixed(2)}% more than the lowest-interest offer` : 'Compared with the lowest-interest offer'}</p></div></div></div>
            <div className="offer-results-grid">{results.map((offer, index) => <article className={`result-card ${offer.id === lowestCost?.id ? 'result-card-winner' : ''}`} key={offer.id}><div className="result-card-top"><span className="result-index">OPTION 0{index + 1}</span>{offer.id === lowestCost?.id && <span className="winner-pill"><Check size={12} /> LOWEST COST</span>}</div><h3>{offer.name}</h3><div className="result-payment">{money(offer.regularMonthlyPayment)}<small>/ month</small></div><div className="result-card-divider" /><Detail label="Effective annual rate" value={percent(offer.effectiveAnnualRate)} /><Detail label="Total interest" value={money(offer.totalInterest)} /><Detail label="Total repayment" value={money(offer.totalRepayment)} /><Detail label="Repayment duration" value={`${offer.months} months`} />{offer.id === lowestMonthly?.id && <div className="lowest-monthly-note"><ArrowDownRight size={14} /> Lowest monthly installment</div>}</article>)}</div>
            <div className="comparison-table-wrap"><div className="table-title-row"><div><span className="eyebrow">SIDE-BY-SIDE BREAKDOWN</span><h3>Compare every detail</h3></div><span className="table-caption">All values based on {money(amount)} principal</span></div><div className="table-scroll"><table className="comparison-table"><thead><tr><th>COMPARISON</th>{results.map((offer) => <th key={offer.id}>{offer.name.toUpperCase()}</th>)}</tr></thead><tbody>
              <CompareRow label="Nominal annual rate" values={results.map((offer) => `${offer.annualRate.toFixed(2)}%`)} /><CompareRow label="Compounding" values={results.map((offer) => frequencies.find((frequency) => frequency.value === offer.compounding)?.label ?? offer.compounding)} /><CompareRow label="Effective annual rate" values={results.map((offer) => percent(offer.effectiveAnnualRate))} /><CompareRow label="Monthly installment" values={results.map((offer) => money(offer.regularMonthlyPayment))} /><CompareRow label="Total interest" values={results.map((offer) => money(offer.totalInterest))} /><CompareRow label="Total repayment" values={results.map((offer) => money(offer.totalRepayment))} highlight /><CompareRow label="Repayment duration" values={results.map((offer) => `${offer.months} months`)} />
            </tbody></table></div><p className="comparison-caveat"><CircleHelp size={15} /> {lowestMonthly?.name} has the lowest monthly installment, but {lowestCost?.name} has the lowest total repayment. A smaller monthly payment does not automatically mean a cheaper loan.</p></div>
            <div className="charts-heading"><div><span className="eyebrow">04 / VISUAL ANALYSIS</span><h3>See the difference.</h3></div><p>Every visualization uses the calculated values from your current offers.</p></div>
            <div className="charts-grid"><BarComparison title="Total repayment" subtitle="Compare the complete amount paid over each loan's life." offers={results} field="totalRepayment" /><BarComparison title="Monthly installments" subtitle="Compare the regular monthly commitment for each offer." offers={results} field="regularMonthlyPayment" /><PrincipalInterestChart offers={results} principal={amount} /><BalanceChart offers={results} principal={amount} /></div>
          </>}
        </section>

        <section className="content-section amortization-section" id="amortization">
          <div className="section-heading compact-heading"><div><span className="eyebrow">05 / MONTH-BY-MONTH DETAIL</span><h2>Follow every<br /><em>rupee.</em></h2></div><p className="section-lead">Inspect how every installment is split between interest and principal, with the closing balance rolling into the next month.</p></div>
          {!selected ? <div className="amort-empty"><BookOpen size={22} /><div><b>Your schedule is waiting.</b><p>Calculate a comparison to generate a complete monthly schedule for any offer.</p></div></div> : <div className="amortization-panel">
            <div className="amortization-toolbar"><div><span className="eyebrow">SELECT A FINANCING OFFER</span><h3>Amortization schedule</h3></div><div className="amort-actions no-print"><div className="select-wrap amort-select"><select value={selected.id} onChange={(event) => setSelectedId(event.target.value)} aria-label="Choose offer for amortization schedule">{results?.map((offer) => <option key={offer.id} value={offer.id}>{offer.name}</option>)}</select><ChevronDown size={16} /></div><button className="button button-soft" onClick={exportCSV}><Download size={16} /> Export CSV</button><button className="button button-soft icon-only-print" onClick={printReport} aria-label="Print amortization schedule"><Printer size={16} /></button></div></div>
            <div className="amort-summary"><Summary label="ORIGINAL LOAN" value={money(amount)} /><Summary label="REGULAR INSTALLMENT" value={money(selected.regularMonthlyPayment)} /><Summary label="TOTAL INTEREST" value={money(selected.totalInterest)} /><Summary label="TOTAL REPAYMENT" value={money(selected.totalRepayment)} /><Summary label="ENDING BALANCE" value={money(selected.schedule.at(-1)?.closingBalance ?? 0)} green /></div>
            <ScheduleTable rows={selected.schedule} /><div className="schedule-footer"><span><Check size={15} /> Final balance is zero after payment {selected.months}.</span><span>{selected.schedule.length} monthly payment rows</span></div>
          </div>}
        </section>

        <section className="formula-section" id="formulas"><div className="formula-inner"><div className="formula-intro"><span className="eyebrow">06 / THE FINANCIAL MATHEMATICS</span><h2>The logic<br />behind the <em>loan.</em></h2><p>LoanWise turns financial mathematics into practical comparisons. These are the ideas powering every result.</p><div className="formula-note"><BookOpen size={17} /><span>Mathematical Analysis for Finance<br /><b>Concept guide</b></span></div></div><div className="formula-list">
          <Formula index="01" title="Compound interest & effective annual rate" description="Interest can itself earn interest when it is compounded during the year. EAR expresses the actual yearly growth after compounding." equation={<>EAR = (1 + i / m)<sup>m</sup> − 1</>} definition="i = nominal annual rate as a decimal · m = compounding periods per year" />
          <Formula index="02" title="Equivalent monthly rate" description="Convert the effective annual rate into an equivalent monthly rate so that offers with different compounding frequencies can be modelled on a monthly basis." equation={<>r = (1 + EAR)<sup>1/12</sup> − 1</>} definition="r = effective monthly interest rate" />
          <Formula index="03" title="Annuities & equal monthly installments" description="An annuity is a series of equal payments made at regular intervals. The payment formula finds the installment that repays principal and interest over n months." equation={<>PMT = P × <span className="fraction"><span>r</span><span>1 − (1 + r)<sup>−n</sup></span></span></>} definition="P = principal · r = monthly rate · n = number of installments" />
          <Formula index="04" title="Present value" description="The principal is the present value of future installments discounted at the monthly interest rate." equation={<>PV = PMT × <span className="fraction"><span>1 − (1 + r)<sup>−n</sup></span><span>r</span></span></>} definition="For a positive monthly rate. At zero interest, PV = PMT × n." />
          <Formula index="05" title="Loan amortization" description="Each installment is split into interest on the opening balance and a principal portion that reduces the amount still owed." equation={<>Interest = Opening Balance × r<br /><span className="equation-muted">Principal = Payment − Interest</span></>} definition="The next opening balance equals the previous closing balance." />
          <Formula index="06" title="Zero-interest special case" description="When interest is zero, the principal is repaid evenly across all monthly installments. This avoids dividing by zero in the annuity formula." equation={<>PMT = P / n</>} definition="Total repayment = principal · Total interest = zero" />
        </div></div></section>

        <section className="content-section about-section" id="about"><div className="about-top"><div><span className="eyebrow">07 / PROJECT NOTES</span><h2>Clarity is a<br /><em>financial skill.</em></h2></div><div className="about-copy"><p>LoanWise is an educational loan and installment comparison engine demonstrating how compounding, annuities, present value and amortization work together in financing decisions.</p><div className="about-tags"><span>MATHEMATICAL ANALYSIS</span><span>REDUCING-BALANCE METHOD</span><span>PKR CURRENCY</span></div></div></div>
          <div className="assumptions-grid"><Assumption icon={<Calculator size={18} />} title="Calculation assumptions" body="Fixed nominal interest rates, selected compounding convention, equivalent monthly rate and equal monthly installments on a reducing balance." /><Assumption icon={<ShieldCheck size={18} />} title="What is excluded" body="Processing fees, taxes, insurance, penalties and variable interest rates are excluded. Actual lender terms may produce different costs." /><Assumption icon={<BookOpen size={18} />} title="Academic purpose" body="Sample values are illustrative and are not actual bank offers or quotations. The tool is designed for learning and demonstration." /></div>
          <div className="disclaimer"><ShieldCheck size={18} /><p><b>Important disclaimer</b><br />LoanWise is an educational financial calculation tool. It does not provide official bank quotations or personalized financial advice. Results are estimates based on the inputs and assumptions shown.</p></div>
        </section>
      </main>
      <footer className="footer"><a className="brand footer-brand" href="#dashboard"><span className="brand-icon"><Landmark size={18} /></span><span className="brand-copy"><strong>LoanWise</strong><small>FINANCIAL CLARITY ENGINE</small></span></a><span>MATHEMATICS YOU CAN MAKE DECISIONS WITH.</span><a href="#dashboard">BACK TO TOP ↑</a></footer>
    </div>
  );
}

function Metric({ icon, label, value, note, highlight = false }: { icon: ReactNode; label: string; value: string; note: string; highlight?: boolean }) {
  return <div className={`metric-item ${highlight ? 'metric-highlight' : ''}`}><span className="metric-icon">{icon}</span><small>{label}</small><strong>{value}</strong><span className="metric-note">{note}</span></div>;
}
function Detail({ label, value }: { label: string; value: string }) { return <div className="result-detail"><span>{label}</span><b>{value}</b></div>; }
function CompareRow({ label, values, highlight = false }: { label: string; values: string[]; highlight?: boolean }) { return <tr className={highlight ? 'total-row' : ''}><td>{label}</td>{values.map((value, index) => <td key={`${label}-${index}`}>{value}</td>)}</tr>; }
function Summary({ label, value, green = false }: { label: string; value: string; green?: boolean }) { return <div><small>{label}</small><b className={green ? 'zero-balance' : ''}>{value}</b></div>; }
function Formula({ index, title, description, equation, definition }: { index: string; title: string; description: string; equation: ReactNode; definition: string }) { return <article className="formula-item"><span className="formula-index">{index}</span><div><h3>{title}</h3><p>{description}</p><div className="equation">{equation}</div><small>{definition}</small></div></article>; }
function Assumption({ icon, title, body }: { icon: ReactNode; title: string; body: string }) { return <div><span className="assumption-icon">{icon}</span><h3>{title}</h3><p>{body}</p></div>; }
