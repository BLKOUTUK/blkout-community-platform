import { useEffect, useRef, useState } from 'react';
import './HomeBands.css';
import { LeapButton, LEAP_INVITE } from './ArchiveLeap';

/**
 * Two homepage bands (29 Nov 2026, replacing the rotating quotes and the
 * pastel "where to go next" circles).
 *
 * NewsTicker: a tickertape of this month's newsletter stories (Rob, 29 Nov 2026), read from
 * /ticker.json, which each newsletter edition refreshes. Items past their 'until' date drop off.
 * Renders nothing if the file is empty or fails.
 * Pauses on hover/focus; static and scrollable under prefers-reduced-motion.
 */

const TICKER_URL = '/ticker.json';

type Story = { title: string; label?: string; href: string; until?: string };

export function NewsTicker() {
  const [stories, setStories] = useState<Story[]>([]);
  const [editionUrl, setEditionUrl] = useState('https://comms.blkoutuk.com');
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    let live = true;
    fetch(TICKER_URL, { cache: 'no-cache' })
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        const today = new Date().toISOString().slice(0, 10);
        const list = Array.isArray(d?.items) ? d.items : [];
        if (!live) return;
        if (typeof d?.edition_url === 'string') setEditionUrl(d.edition_url);
        setStories(list.filter((s: Story) => s?.title && s?.href && (!s.until || s.until >= today)).slice(0, 12));
      })
      .catch(() => {});
    return () => {
      live = false;
    };
  }, []);

  if (stories.length === 0) return null;

  const items = (copy: boolean) =>
    stories.map((s) => (
      <li key={(copy ? 'b-' : 'a-') + s.href} className="nt-item">
        <a
          href={s.href}
          tabIndex={copy ? -1 : undefined}
          onFocus={(e) => e.currentTarget.scrollIntoView({ inline: 'nearest', block: 'nearest' })}
        >
          {s.title}
        </a>
        {s.label ? <span className="nt-src">— {s.label}</span> : null}
      </li>
    ));

  return (
    <section className={paused ? 'nt nt--paused' : 'nt'} aria-label="This month from BLKOUT">
      <a className="nt-label" href={editionUrl}>
        <span className="nt-label-b">This&nbsp;</span>Month
      </a>
      <div className="nt-viewport">
        <div className="nt-track" style={{ ['--nt-dur' as string]: `${Math.max(stories.length, 4) * 8}s` }}>
          <ul>{items(false)}</ul>
          <ul aria-hidden="true">{items(true)}</ul>
        </div>
      </div>
      <button
        type="button"
        className="nt-toggle"
        aria-label={paused ? 'Resume news ticker' : 'Pause news ticker'}
        onClick={() => setPaused((v) => !v)}
      >
        <span aria-hidden="true">{paused ? '▶' : '❚❚'}</span>
      </button>
    </section>
  );
}

/**
 * DepartureBoard (29 Nov 2026, Rob: "a train timetable ... the names of different parts of the
 * website would flicker up ... another set would roll up, so there's a reason to be curious",
 * plus a "try a new destination" button that takes you somewhere from a curated list, quieter
 * pages included). Split-flap style; one row changes every 6s; pausable; still under reduced motion.
 * Every line is the destination's own wording (source noted per entry).
 */

type Dest = { name: string; platform: string; line: string; tab?: string; href?: string; quiet?: boolean };

const POOL: Dest[] = [
  // Ten Years page subtitle
  { name: 'Ten Years', platform: 'Archive', line: 'ten years of revolutionary love', tab: 'ten-years' },
  // Movement page
  { name: 'Movement', platform: 'The plan', line: 'a plan by us, for us', tab: 'movement' },
  // Shop page headline
  { name: 'Shop', platform: 'Shop', line: 'wear it loud, bring it home', tab: 'shop' },
  // Constellations page description
  { name: 'Constellations', platform: 'Commons', line: 'a mapping of who holds us', href: 'https://commons.blkoutuk.com/constellations.html', quiet: true },
  // Principles page headline
  { name: '12 Principles', platform: 'Society', line: '12 principles for action', tab: 'about/principles', quiet: true },
  // shared footer
  { name: "Ivor's Compass", platform: 'Heritage', line: "Ivor Cummings' story, made personal", href: 'https://compass.blkoutuk.com/', quiet: true },
  // Journal page headline
  { name: 'The Journal', platform: 'In print', line: "Ivor's Compass. In print.", tab: 'shop/drops/compass-journal', quiet: true },
  // Ten Years page, archive section
  { name: 'The Archive', platform: 'Stories', line: 'nearly three hundred pieces, written as it happened', tab: 'stories', quiet: true },
  // door page descriptions
  { name: 'Lambeth', platform: 'Local', line: 'Brixton, Clapham, Vauxhall, Streatham', href: 'https://events.blkoutuk.com/lambeth/', quiet: true },
  // shared footer
  { name: 'BLKOUT Heroes', platform: 'Comic', line: 'an interactive Afrofuturist comic', href: 'https://oomf.blkoutuk.com/', quiet: true },
  // The 10s start page
  { name: 'The 10s', platform: 'Game', line: 'the house that YOU built', href: 'https://the10s.blkoutuk.com', quiet: true },
  // shared footer
  { name: 'Year One', platform: 'Report', line: 'our annual report', href: '/year-one', quiet: true },
  // Mental health page
  { name: 'Mental Health', platform: 'Health', line: 'without community, there is no liberation', href: '/mental-health', quiet: true },
  // Kit page description
  { name: 'Commons Kit', platform: 'Commons', line: 'test any tool, partnership or platform', href: 'https://commons.blkoutuk.com/kit.html', quiet: true },
  { name: 'Birmingham', platform: 'Local', line: 'Handsworth, Lozells, Digbeth, Balsall Heath', href: 'https://events.blkoutuk.com/birmingham/', quiet: true },
  // shared footer (name shortened, as boards do)
  { name: 'Critical Freq.', platform: 'Research', line: 'research and campaigns', href: 'https://critical.blkoutuk.com/', quiet: true },
  { name: 'Croydon', platform: 'Local', line: "what's here, what's beside us", href: 'https://events.blkoutuk.com/croydon/', quiet: true },
  // shared footer
  { name: 'Voices', platform: 'Writing', line: 'essays and long reads', href: 'https://voices.blkoutuk.com/' },
];
const FLAP_LEN = 14;
const FLAP_CHARS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';

function prefersReducedMotion() {
  return typeof window !== 'undefined' && !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
}

function FlapText({ text, reduced }: { text: string; reduced: boolean }) {
  const target = text.toUpperCase().padEnd(FLAP_LEN).slice(0, FLAP_LEN);
  const [shown, setShown] = useState(target);
  useEffect(() => {
    if (reduced) {
      setShown(target);
      return;
    }
    let frame = 0;
    const id = window.setInterval(() => {
      frame += 1;
      setShown(
        target
          .split('')
          .map((c, i) => (frame > 3 + i * 1.3 || c === ' ' ? c : FLAP_CHARS[Math.floor(Math.random() * FLAP_CHARS.length)]))
          .join('')
      );
      if (frame > 4 + FLAP_LEN * 1.3) window.clearInterval(id);
    }, 45);
    return () => window.clearInterval(id);
  }, [target, reduced]);
  return (
    <span className="db-flaps" aria-hidden="true">
      {shown.split('').map((c, i) => (
        <span key={i} className={c === ' ' ? 'db-tile db-tile--blank' : 'db-tile'}>
          {c}
        </span>
      ))}
    </span>
  );
}

export function DepartureBoard({ onGo }: { onGo: (tab: string) => void }) {
  const [reduced] = useState(prefersReducedMotion);
  const [rows, setRows] = useState([0, 1, 2, 3]);
  const [paused, setPaused] = useState(false);
  const [held, setHeld] = useState(false);
  const [now, setNow] = useState(() => new Date());
  const nextRef = useRef(4);
  const slotRef = useRef(0);

  useEffect(() => {
    if (paused || held || reduced) return;
    const id = window.setInterval(() => {
      setRows((current) => {
        const copy = [...current];
        let n = nextRef.current;
        while (copy.includes(n % POOL.length)) n += 1;
        copy[slotRef.current % copy.length] = n % POOL.length;
        nextRef.current = n + 1;
        slotRef.current += 1;
        return copy;
      });
    }, 6000);
    return () => window.clearInterval(id);
  }, [paused, held, reduced]);

  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), 30000);
    return () => window.clearInterval(id);
  }, []);

  const go = (d: Dest) => {
    if (d.tab) onGo(d.tab);
    else if (d.href) window.location.href = d.href;
  };
  const leap = () => {
    const options = POOL.filter((d, i) => d.quiet && !rows.includes(i));
    go(options[Math.floor(Math.random() * options.length)] ?? POOL[0]);
  };
  const clock = now.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });

  return (
    <section
      className="db"
      aria-labelledby="db-k"
      onMouseEnter={() => setHeld(true)}
      onMouseLeave={() => setHeld(false)}
      onFocus={() => setHeld(true)}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setHeld(false);
      }}
    >
      <div className="db-head">
        <div className="db-titles">
          <p className="db-k">Where to go next</p>
          <h2 id="db-k" className="db-title">Departures</h2>
        </div>
        <span className="db-clock" aria-hidden="true">
          {clock}
        </span>
        {!reduced ? (
          <button
            type="button"
            className="db-pause"
            aria-label={paused ? 'Resume departures' : 'Pause departures'}
            onClick={() => setPaused((v) => !v)}
          >
            <span aria-hidden="true">{paused ? '▶' : '❚❚'}</span>
          </button>
        ) : null}
      </div>
      <ul className="db-rows">
        {rows.map((idx, slot) => {
          const d = POOL[idx];
          const href = d.tab ? `/${d.tab}` : d.href;
          return (
            <li key={slot}>
              <a
                href={href}
                onClick={(e) => {
                  if (d.tab) {
                    e.preventDefault();
                    onGo(d.tab);
                  }
                }}
              >
                <span className="db-sr">{d.name}: {d.line}</span>
                <FlapText text={d.name} reduced={reduced} />
                <span className="db-platform" aria-hidden="true">{d.platform}</span>
                <span className="db-line" aria-hidden="true">{d.line}</span>
                <span className="db-arrow" aria-hidden="true">→</span>
              </a>
            </li>
          );
        })}
      </ul>
      <button type="button" className="db-leap" onClick={leap}>
        <span>Try a new destination <span aria-hidden="true">→</span></span>
        <span className="db-leap-tag" aria-hidden="true">Platform ?</span>
      </button>
      <LeapButton label={LEAP_INVITE} />
    </section>
  );
}
