import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import {
  ArrowRight, ArrowUpRight, CalendarDays, ChartNoAxesColumn, Check, ChevronRight,
  Menu, Moon, Package, Plus, ReceiptText, Scissors, Store, Sun, X,
} from 'lucide-react';
import SalonLogo from './SalonLogo';
import { MAX_PRICE } from './InlinePriceInput';
import { MoneyText } from './kit';
import { calculateServiceEconomics } from '../utils/pricingCalculations';
import { getPaymentSplit, getTodaySales, sumSales } from '../utils/salesAnalytics';
import { isSupabaseConfigured } from '../utils/supabaseClient';
import '../design/landing.css';

const tasks = [
  { id: 'visit', label: 'Client visit', icon: CalendarDays, route: 'clients', destination: 'Clients',
    question: 'What did the client book?', next: 'View the bill' },
  { id: 'bill', label: 'Billing', icon: ReceiptText, route: 'overview', destination: 'Today',
    question: 'How did the client pay?', next: 'Check stock used' },
  { id: 'stock', label: 'Stock used', icon: Package, route: 'products', destination: 'Stock',
    question: 'What did the supplies cost?', next: 'Check commission' },
  { id: 'pay', label: 'Commission', icon: Scissors, route: 'staff', destination: 'Payroll',
    question: 'How much commission did the stylist earn?', next: 'See the profit' },
  { id: 'profit', label: 'Profit', icon: ChartNoAxesColumn, route: 'services', destination: 'Menu',
    question: 'What’s left after costs?' },
];

const questions = [
  ['How does the app estimate profit?', 'You set your service times, product quantities, pay rates and monthly expenses. The app subtracts those costs and commission from each service price. Review these settings when your costs change. An estimate for one service won’t tell you whether the whole month was profitable.'],
  ['How do I start with my own salon?', 'Choose Set up my salon. Enter your salon details, hours, costs and team. Choose your pricing, GST and loyalty settings. Add your own services or edit 16 starter prices. Review everything before you create the salon.'],
  ['Can I use it if I work alone?', 'Yes. Set up one chair and add yourself to the team to include the cost of your own time. Keep client notes, see previous visits and issue bills from the same workspace.'],
  ['Can each staff member sign in separately?', 'The salon owner manages one shared workspace. It does not provide separate staff logins or hide costs from people who use the same device.'],
  ['Can I keep billing without internet?', 'Yes. Open the app online first so it can save the files it needs. Reopen it on the same device to bill offline. Use one register while disconnected. Cloud sync needs a connection.'],
  ['Where are my records saved?', 'Your main copy lives in this browser. Before changing devices or clearing browser data, download a backup from Studio → Backup & Recovery. On a new device, choose Set up my salon, then Restore from a backup.'],
];

const sections = ['tour', 'pricing-example', 'faq', 'overview'];

// Keep real anchors for sharing and opening in a new tab. Ordinary clicks
// only move within the landing page and never add a duplicate history entry.
function navigateSection(event) {
  if (event.defaultPrevented || event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
  const link = event.target.closest('a[href^="#"]');
  const id = link?.hash.slice(1);
  if (!sections.includes(id)) return;
  const section = document.getElementById(id);
  if (!section) return;
  event.preventDefault();
  section.focus({ preventScroll: true });
  section.scrollIntoView({ block: 'start' });
}

function LandingHeader({ theme, toggleTheme, onSignIn }) {
  const [expanded, setExpanded] = useState(false);
  const header = useRef(null);
  useEffect(() => {
    if (!expanded) return;
    const dismiss = event => {
      if (!header.current?.contains(event.target)) setExpanded(false);
    };
    document.addEventListener('pointerdown', dismiss);
    document.addEventListener('focusin', dismiss);
    return () => {
      document.removeEventListener('pointerdown', dismiss);
      document.removeEventListener('focusin', dismiss);
    };
  }, [expanded]);
  const dark = theme === 'dark';
  return <header ref={header} id="overview" tabIndex={-1} className="landing-header" onKeyDown={event => {
    if (event.key === 'Escape' && expanded) {
      setExpanded(false);
      event.currentTarget.querySelector('[aria-expanded]').focus();
    }
  }}>
    <div className="landing-wrap">
      <a className="landing-wordmark focus-ring" href="#overview" onClick={() => setExpanded(false)}>
        <SalonLogo size={34} /> Salon Studio Pro
      </a>
      <div className="landing-tools">
        <button className="focus-ring" aria-label={dark ? 'Switch to light theme' : 'Switch to dark theme'} onClick={toggleTheme}>
          {dark ? <Sun size={18} /> : <Moon size={18} />}
        </button>
        {isSupabaseConfigured && <button className="focus-ring" onClick={onSignIn}>Sign in</button>}
        <button className="landing-menu focus-ring" aria-controls="landing-links" aria-expanded={expanded}
          aria-label={expanded ? 'Close menu' : 'Open menu'} onClick={() => setExpanded(!expanded)}>
          {expanded ? <X size={22} /> : <Menu size={22} />}
        </button>
      </div>
      <nav id="landing-links" aria-label="About Salon Studio Pro" data-expanded={expanded} onClick={() => setExpanded(false)}>
        <a className="focus-ring" href="#tour">Product tour</a>
        <a className="focus-ring" href="#pricing-example">Test a price</a>
        <a className="focus-ring" href="#faq">FAQ</a>
      </nav>
    </div>
  </header>;
}

function Amount({ value }) {
  return <MoneyText value={value} showDecimals={!Number.isInteger(value)} />;
}

function Ledger({ rows }) {
  return <dl className="tour-ledger">
    {rows.map(([name, value]) => <div key={name}><dt>{name}</dt><dd>{value}</dd></div>)}
  </dl>;
}

// The same single-service sample bill is used in every walkthrough. No permissions,
// stock changes or payroll writes are made from this page.
function VisitAnswer({ task, sale, salon, sales, onExplain }) {
  const service = salon.services.find(item => item.id === sale.items[0].serviceId);
  const cost = calculateServiceEconomics(service, salon);
  const appointment = salon.appointments.find(item => item.id === sale.linkedAppointmentId);
  switch (task.id) {
    case 'visit': {
      const client = salon.clients.find(person => person.id === sale.selectedClientId);
      const previous = salon.sales.findLast(item => item.selectedClientId === client.id && item.dateISO < sale.dateISO);
      return <>
        <strong className="tour-answer">{service.name}</strong>
        <p>Check the client’s last service and notes before they arrive. At checkout, choose “Bill now” to carry the service and stylist over from the booking.</p>
        <Ledger rows={[
          ['Client', client.name],
          ['Booking', appointment.time + ' · ' + appointment.staffName],
          ['Time booked', cost.durationMinutes + ' min'],
          ['Previous service', previous?.items[0].name || 'First visit'],
          ['Client notes', client.notes || 'No notes yet'],
          ['Loyalty points', client.points],
        ]} />
      </>;
    }
    case 'bill': {
      const payments = getPaymentSplit(sales);
      return <>
        <strong className="tour-answer"><Check size={24} /> Paid by {sale.paymentMode}</strong>
        <p>Record the <Amount value={sale.total} /> payment once. It appears in the client’s history and today’s {sale.paymentMode} total, ready to check against your receipts at closing.</p>
        <Ledger rows={[
          ['Booking', appointment.time + ' · ' + appointment.staffName],
          ['Receipt ' + sale.billNo, <Amount value={sale.total} />],
          ...payments.map(({ mode, total }) => [mode + ' today', <Amount value={total} />]),
        ]} />
      </>;
    }
    case 'pay':
      return <>
        <strong className="tour-answer"><Amount value={sale.commissionAmount} /></strong>
        <p>{sale.staffName} gets {cost.commissionPercent}% on this service. The app adds this amount to the stylist’s payroll record. You can check what you owe without adding up individual bills.</p>
        <Ledger rows={[
          ['Service price', <Amount value={sale.total} />],
          ['Hands-on work', cost.handsOnMinutes + ' min'],
          ['Commission on this bill', <Amount value={sale.commissionAmount} />],
        ]} />
      </>;
    case 'stock':
      return <>
        <strong className="tour-answer"><Amount value={cost.productCost} /></strong>
        <p>Finishing the bill deducts the quantities you set for this service. Check low stock before the next appointment and update the quantities if your team uses more or less.</p>
        <Ledger rows={sale.stockDebits.map(({ productId, qty }) => {
          const product = salon.products.find(p => p.id === productId);
          return [product.name, qty + ' ' + product.unit];
        })} />
      </>;
    case 'profit':
      return <>
        <strong className="tour-answer"><Amount value={sale.profit} /></strong>
        <p>That’s the estimated profit before tax on this service. Of the <Amount value={sale.total} /> paid, <Amount value={cost.totalCurrentCost} /> covers supplies, staff pay and a share of the salon’s running costs.</p>
        <Ledger rows={[
          ['Client paid', <Amount value={sale.total} />],
          ['Products and supplies', <Amount value={cost.productCost} />],
          ['Stylist time · ' + cost.handsOnMinutes + ' min', <Amount value={cost.laborCost} />],
          ['Chair costs · ' + cost.durationMinutes + ' min', <Amount value={cost.overheadCost} />],
          ['Commission', <Amount value={cost.currentCommissionAmt} />],
        ]} />
        <a href="#pricing-example" className="tour-link focus-ring" onClick={() => onExplain(service.id)}>
          Try a different price or duration <ArrowRight size={15} />
        </a>
      </>;
  }
}

function ProductTour({ salon, onExplain, onDemo, visit, setVisit }) {
  const { step, billId } = visit;
  const task = tasks[step];
  const tabs = useRef(null);

  function showTask(index) {
    setVisit({ ...visit, step: index });
    tabs.current.children[index].focus({ preventScroll: true });
    tabs.current.scrollIntoView({ block: 'start' });
  }

  function handleTabKey(event) {
    const index = {
      ArrowRight: (step + 1) % tasks.length,
      ArrowLeft: (step + tasks.length - 1) % tasks.length,
      Home: 0,
      End: tasks.length - 1,
    }[event.key];
    if (index === undefined) return;
    event.preventDefault();
    showTask(index);
  }

  const lastBill = salon.sales.at(-1);
  const sales = getTodaySales(salon, lastBill && new Date(lastBill.dateISO));
  const bills = [...sales].sort((a, b) => b.total - a.total);
  const sale = bills.find(s => s.id === billId) || bills.find(s => s.items[0].serviceId === 'srv-12') || bills[0];
  const totals = sumSales(sales);
  const selectedBill = useRef(null);

  // A shorter answer can shrink the register. Keep the chosen row visible
  // inside that list without scrolling the whole landing page on mount.
  useLayoutEffect(() => {
    const row = selectedBill.current;
    if (!row || !row.offsetHeight) return;
    const list = row.parentElement;
    const bounds = list.getBoundingClientRect();
    const { top, bottom } = row.getBoundingClientRect();
    if (bottom > bounds.bottom) list.scrollTop += Math.ceil(bottom - bounds.bottom);
    else if (top < bounds.top) list.scrollTop -= Math.ceil(bounds.top - top);
  }, [step, billId]);

  function chooseBill(id) {
    const bill = bills.find(item => item.id === id);
    setVisit({ step, billId: id });
    onExplain(bill.items[0].serviceId);
  }
  return <section id="tour" tabIndex={-1} aria-label="Product tour" className="landing-wrap product-tour">
    <div className="tour-intro">
      <h2>Follow a sample appointment</h2>
      <p>{sale.clientName} paid <Amount value={sale.total} /> for {sale.items[0].name.toLowerCase()}. Choose a step to see why the estimated profit is <Amount value={sale.profit} />.</p>
    </div>
    <div ref={tabs} className="tour-tasks" role="tablist" aria-label="From client visit to service profit" onKeyDown={handleTabKey}>
      {tasks.map((item, index) => <button key={item.id} className="focus-ring" role="tab" id={'task-' + item.id}
        aria-selected={item === task} tabIndex={item === task ? 0 : -1} aria-controls="visit-answer" onClick={() => showTask(index)}>
        <item.icon size={18} strokeWidth={1.7} aria-hidden="true" />{item.label}
      </button>)}
    </div>
    <div className="tour-workspace">
      <div className="tour-bar">
        <div><Store size={17} />{salon.salonInfo.name} <span>Sample salon</span></div>
        <a className="tour-link focus-ring" href="#demo" onClick={event => onDemo(event, task.route, 'tour')}
          aria-label={'Try in demo – ' + task.destination}>
          Try in demo <ArrowUpRight size={16} />
        </a>
      </div>
      <div className="tour-panes">
        <div className="tour-register">
          <div className="tour-sales">
            <span>Today’s sales <small>{totals.bills} bills</small></span>
            <Amount value={totals.revenue} />
          </div>
          <div className="tour-bills" role="group" aria-label="Choose a bill">
            {bills.map(bill => <button className="focus-ring" key={bill.id}
              ref={bill === sale ? selectedBill : null} aria-pressed={bill === sale} onClick={() => chooseBill(bill.id)}>
              <time className="nums-tabular">{bill.timeLabel}</time>
              <span>{bill.clientName}<small>{bill.items[0].name}</small></span>
              <Amount value={bill.total} /><ChevronRight size={16} />
            </button>)}
          </div>
          <select className="tour-choose focus-ring" aria-label="Choose a bill" value={sale.id} onChange={e => chooseBill(e.target.value)}>
            {bills.map(bill => <option key={bill.id} value={bill.id}>{bill.clientName} · {bill.items[0].name}</option>)}
          </select>
        </div>
        <div className="tour-detail" role="tabpanel" id="visit-answer" aria-labelledby={'task-' + task.id} aria-live="polite" aria-atomic="true">
          <div className="tour-visit">{sale.clientName} <span>/</span> {task.id === 'visit' ? sale.timeLabel : sale.items[0].name}</div>
          <h3>{task.question}</h3>
          <VisitAnswer {...{ task, sale, sales, salon, onExplain }} />
          {step < tasks.length - 1 && <button className="tour-link focus-ring" onClick={() => showTask(step + 1)}>
            {task.next} <ArrowRight size={15} />
          </button>}
        </div>
      </div>
    </div>
  </section>;
}

const scenarios = [
  { id: 'usual', label: 'Usual time', extra: 0, work: 0 },
  { id: 'wait', label: '15 min extra waiting', extra: 15, work: 0 },
  { id: 'work', label: '15 min extra work', extra: 15, work: 15 },
];

function PricingExample({ salon, example, setExample, onSelect }) {
  const { serviceId, scenario, price } = example;
  const service = salon.services.find(s => s.id === serviceId);
  // Only the local illustration changes. Use the same costing engine as Menu.
  const input = price ?? String(service.currentMenuPrice);
  // Accept rupee amounts pasted from the bill, including Indian digit grouping.
  const amount = input.trim().replace(/^₹\s*/, '');
  const numeric = amount.replaceAll(',', '');
  const valid = /^(?:\d+|\d{1,2}(?:,\d{2})*,\d{3}|\d{1,3}(?:,\d{3})+)(?:\.\d{0,2})?$/.test(amount)
    && Number(numeric) <= MAX_PRICE;
  const preview = { ...service, currentMenuPrice: valid ? Number(numeric) : service.currentMenuPrice };
  const original = calculateServiceEconomics(preview, salon);
  const cost = calculateServiceEconomics({
    ...preview,
    durationMinutes: original.durationMinutes + scenario.extra,
    handsOnMinutes: original.handsOnMinutes + scenario.work,
  }, salon);
  return <section className="pricing-lesson landing-wrap" id="pricing-example" tabIndex={-1} aria-labelledby="lesson-title">
    <div className="lesson-intro">
      <h2 id="lesson-title">Does your price cover your costs?</h2>
      <p>Try a discount or a longer appointment. Only this estimate changes. Your bills and menu stay the same.</p>
    </div>
    <div className="lesson-method">
      <h3>How time affects profit</h3>
      <p>At {salon.salonInfo.name}, each occupied chair costs about <Amount value={cost.overheadMinuteRate} /> per minute in rent, electricity and other expenses. Hands-on work adds about <Amount value={cost.laborMinuteRate} /> per minute in stylist pay.</p>
      <p><strong>{service.name}</strong> takes {original.durationMinutes} minutes. {original.processingMinutes
        ? <>The stylist works for {original.handsOnMinutes} minutes. For the other {original.processingMinutes} minutes, the stylist can help another client. Only the chair cost continues during that time.</>
        : <>The stylist works for the entire visit. Both costs apply to every minute.</>}</p>
      <p>The app subtracts supplies, commission and both time costs from the price to estimate profit before tax.</p>
      <details>
        <summary className="focus-ring">How does TDABC work? <Plus size={17} /></summary>
        <p>Time-driven activity-based costing (TDABC) assigns costs according to the time a service uses. Enter your monthly costs, opening hours, number of chairs and how often they’re occupied. The app divides rent, electricity and other overheads by the minutes you expect to sell.</p>
        <p>It divides each stylist’s base pay by their expected hands-on minutes. A service uses both rates while the stylist works and only the chair rate during processing. Product quantities and commission are counted separately.</p>
      </details>
    </div>
    <div className="lesson-example">
      <div className="lesson-fields">
        <label>Sample service
          <select className="focus-ring" value={serviceId} onChange={e => onSelect(e.target.value)}>
            {salon.services.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
          </select>
        </label>
        <label>Try a price (₹)
          <input className="focus-ring nums-tabular" inputMode="decimal" autoComplete="off" value={input}
            aria-invalid={!valid} aria-describedby={valid ? undefined : 'price-help'}
            onChange={event => setExample({ ...example, price: event.target.value })} />
        </label>
      </div>
      {!valid && <p id="price-help" role="alert">Enter a price from ₹0 to <Amount value={MAX_PRICE} /> with up to two decimal places.</p>}
      <fieldset>
        <legend>What if the appointment runs late?</legend>
        {scenarios.map(item => <label key={item.id}>
          <input type="radio" name="timing" className="focus-ring" checked={item === scenario} onChange={() => setExample({ ...example, scenario: item })} />
          {item.label}
        </label>)}
      </fieldset>
      {valid && <div aria-live="polite" aria-atomic="true">
        <Ledger rows={[
          ['Service price', <Amount value={cost.currentMenuPrice} />],
          ['Products', <Amount value={cost.productCost} />],
          ['Stylist time · ' + cost.handsOnMinutes + ' min', <Amount value={cost.laborCost} />],
          ['Chair time · ' + cost.durationMinutes + ' min', <Amount value={cost.overheadCost} />],
          ['Commission · ' + cost.commissionPercent + '%', <Amount value={cost.currentCommissionAmt} />],
          ['Total cost', <Amount value={cost.totalCurrentCost} />],
          [cost.healthStatus === 'loss' ? 'Est. loss before tax' : 'Est. profit before tax', <Amount value={cost.currentNetProfit} />],
        ]} />
        <p>Totals use unrounded costs. Adding rounded rows can give a slightly different total.</p>
        <p>{cost.healthStatus === 'loss' ? 'This price doesn’t cover the cost of the service. ' : null}
          {scenario.extra > 0
          ? <>At the usual duration, the estimate is <Amount value={original.currentNetProfit} />. {scenario.work ? 'Both chair time and staff time increase.' : 'The extra wait adds chair cost only.'}</>
          : <>The chair is occupied for {cost.durationMinutes} minutes. {cost.processingMinutes > 0
            ? <>That includes {cost.processingMinutes} minutes of processing with no hands-on work.</>
            : 'The stylist works for the whole appointment.'}</>}</p>
      </div>}
      <button className="focus-ring tour-link" onClick={() => onSelect(serviceId)}>
        Reset to <Amount value={service.currentMenuPrice} /> and usual time
      </button>
    </div>
  </section>;
}

export default function LandingPage({ salon, onSetup, onDemo, tourReturn, ...header }) {
  const [example, setExample] = useState(tourReturn?.example ?? { serviceId: 'srv-12', scenario: scenarios[0] });
  const [visit, setVisit] = useState(tourReturn?.visit ?? { step: 0 });
  const root = useRef(null);

  // URL fragments can arrive before React has mounted their targets.
  useLayoutEffect(() => {
    const hash = window.location.hash;
    const target = hash === '#tour' ? 'tour' : tourReturn?.section || hash.slice(1);
    if (!sections.includes(target)) return;
    const section = document.getElementById(target);
    section?.scrollIntoView?.({ block: 'start', behavior: 'instant' });
    if (sections.includes(hash.slice(1))) {
      // Never change demo, sign-in or password recovery parameters.
      window.history.replaceState(window.history.state, '', window.location.pathname + window.location.search);
    }
    if (tourReturn) {
      const selector = target === 'tour' ? '[aria-selected=true]' : '.landing-primary';
      root.current.querySelector(selector)?.focus({ preventScroll: true });
    }
  }, []);

  function explore(event, route, section) {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    onDemo(route, { visit, example, section });
  }
  function selectService(serviceId) {
    setExample({ serviceId, scenario: scenarios[0] });
  }
  const preview = import.meta.env.SALON_PREVIEW;
  return <div className="landing no-print" ref={root} onClick={navigateSection}>
    {preview && <aside className="landing-preview">
      Preview only. <a className="focus-ring" href="https://salon-studio-pro.vercel.app/">Open the public site</a>
    </aside>}
    <LandingHeader {...header} />
    <main>
      <div className="landing-wrap landing-intro">
        <h1>Manage your salon from booking to bill.</h1>
        <p>Keep client records, stock and staff pay in one app. Spot underpriced services by checking what’s left after supplies, wages and rent.</p>
        <div className="landing-actions">
          <a className="focus-ring landing-primary" href="#demo" onClick={event => explore(event, 'overview', 'overview')}>Explore demo <ArrowRight size={17} /></a>
          <button className="focus-ring" onClick={onSetup}>Set up my salon</button>
        </div>
      </div>
      <ProductTour salon={salon} onExplain={selectService} onDemo={explore} visit={visit} setVisit={setVisit} />
      <PricingExample salon={salon} example={example} setExample={setExample} onSelect={selectService} />
      <section id="faq" tabIndex={-1} className="landing-faq landing-wrap" aria-labelledby="faq-title">
        <h2 id="faq-title">Common questions</h2>
        <div>{questions.map(([question, answer]) => <details key={question}>
          <summary className="focus-ring">{question}<Plus size={18} aria-hidden="true" /></summary>
          <p>{answer}</p>
        </details>)}</div>
      </section>
    </main>
    <footer className="landing-wrap">
      <a className="landing-wordmark focus-ring" href="#overview"><SalonLogo size={30} /> Salon Studio Pro</a>
      <button className="tour-link focus-ring" onClick={onSetup}>Set up my salon <ArrowRight size={16} /></button>
    </footer>
  </div>;
}
