import { useEffect, useState } from 'react';
import './ArchiveLeap.css';

/**
 * "Take me somewhere I've not been" (29 Nov 2026, Rob): a leap into the archive — the pieces
 * fading from public memory. Draws from source 'archive' in /api/stories (read-only GET),
 * skips pieces this browser has already opened (localStorage, best effort), and lands on
 * /stories/<slug>?leap=1 so the article shows where you landed, with "leap again".
 */

type Piece = { slug: string; title?: string; publishedAt?: string; source?: string };

const SEEN_KEY = 'blkout-archive-seen';
let cache: Piece[] | null = null;

function readSeen(): string[] {
  try {
    const raw = window.localStorage.getItem(SEEN_KEY);
    const list = raw ? JSON.parse(raw) : [];
    return Array.isArray(list) ? list : [];
  } catch {
    return [];
  }
}

export function markSeen(slug: string) {
  try {
    const seen = readSeen().filter((s) => s !== slug);
    seen.push(slug);
    window.localStorage.setItem(SEEN_KEY, JSON.stringify(seen.slice(-400)));
  } catch {
    /* storage unavailable: leaps still work, they just may repeat */
  }
}

async function archivePool(): Promise<Piece[]> {
  if (cache) return cache;
  const r = await fetch('/api/stories?limit=500');
  if (!r.ok) throw new Error('archive unavailable');
  const d = await r.json();
  const list: Piece[] | null = Array.isArray(d?.data) ? d.data : Array.isArray(d?.data?.stories) ? d.data.stories : null;
  if (!list) throw new Error('archive unavailable');
  cache = list.filter((p) => p?.slug && p.source === 'archive');
  return cache;
}

function storageWorks(): boolean {
  try {
    const k = '__blkout_leap_test';
    window.localStorage.setItem(k, '1');
    window.localStorage.removeItem(k);
    return true;
  } catch {
    return false;
  }
}

const REMEMBERS = storageWorks();
export const LEAP_LABEL = REMEMBERS ? "Take me somewhere I've not been" : 'Take me somewhere in the archive';
export const LEAP_INVITE = REMEMBERS
  ? "Or take me somewhere I've not been: a piece from the archive"
  : 'Or take me somewhere in the archive';
const NEW_ROUND = "You've opened every piece in this browser. Starting again.";

/** Resolves only if navigation could not happen; rejects with a message to show. */
export async function leapToArchive(currentSlug?: string) {
  let pool: Piece[];
  try {
    pool = await archivePool();
  } catch {
    throw new Error("The archive couldn't be reached. Try again in a moment.");
  }
  if (pool.length === 0) throw new Error('The archive has no pieces to leap to yet.');
  const others = pool.filter((p) => p.slug !== currentSlug);
  if (others.length === 0) throw new Error('This is the only piece in the archive for now.');
  const seen = new Set(readSeen());
  let options = others.filter((p) => !seen.has(p.slug));
  let round = '';
  if (options.length === 0) {
    // Seen everything in this browser: start a new round and say so on landing.
    try { window.localStorage.removeItem(SEEN_KEY); } catch { /* ignore */ }
    options = others;
    round = '&round=new';
  }
  const pick = options[Math.floor(Math.random() * options.length)];
  window.location.href = `/stories/${encodeURIComponent(pick.slug)}?leap=1${round}`;
}

type LeapState = 'idle' | 'busy' | 'failed';

function useLeap() {
  const [state, setState] = useState<LeapState>('idle');
  const [message, setMessage] = useState('');
  // Back from a piece restores this page from the bfcache: reset, or the button stays "busy".
  useEffect(() => {
    const reset = (e: PageTransitionEvent) => {
      if (e.persisted) {
        setState('idle');
        setMessage('');
      }
    };
    window.addEventListener('pageshow', reset);
    return () => window.removeEventListener('pageshow', reset);
  }, []);
  const run = (currentSlug?: string) => {
    if (state === 'busy') return;
    setState('busy');
    setMessage('Finding a piece…');
    if (currentSlug) markSeen(currentSlug);
    leapToArchive(currentSlug).catch((e: Error) => {
      setState('failed');
      setMessage(e.message);
    });
  };
  return { state, message, setMessage, run };
}

export function LeapButton({ variant = 'link', label = LEAP_LABEL }: { variant?: 'link' | 'button' | 'outline'; label?: string }) {
  const { state, message, run } = useLeap();
  const cls = variant === 'button' ? 'al-btn' : variant === 'outline' ? 'al-btn al-btn--outline' : 'al-link';
  return (
    <span className="al-wrap">
      <button type="button" className={cls} onClick={() => run()} aria-disabled={state === 'busy'} aria-busy={state === 'busy'}>
        {label}
        <span className="al-arrow" aria-hidden="true"> →</span>
      </button>
      <span className="al-status" role="status" aria-live="polite">{message}</span>
    </span>
  );
}

/** Band shown above an archive piece reached by a leap. */
export function LeapBanner({ slug, publishedAt }: { slug: string; publishedAt?: string }) {
  const { state, message, setMessage, run } = useLeap();
  const year = publishedAt ? String(publishedAt).slice(0, 4) : '';
  const [newRound] = useState(() => new URLSearchParams(window.location.search).get('round') === 'new');
  useEffect(() => {
    if (!newRound) return;
    setMessage(NEW_ROUND);
    const q = new URLSearchParams(window.location.search);
    if (q.has('round')) {
      q.delete('round');
      const qs = q.toString();
      window.history.replaceState(window.history.state, '', window.location.pathname + (qs ? `?${qs}` : ''));
    }
  }, [newRound, setMessage]);
  return (
    <div className="al-band" role="note">
      <div className="al-where">
        <p className="al-k">You leapt into the archive</p>
        {year ? <p className="al-year"><span className="al-from">from</span> {year}</p> : null}
      </div>
      <div className="al-actions">
        <button type="button" className="al-btn" onClick={() => run(slug)} aria-disabled={state === 'busy'} aria-busy={state === 'busy'}>
          Leap again <span aria-hidden="true">→</span>
        </button>
        <a className="al-back" href="/">
          <span aria-hidden="true">←&nbsp;</span>Back to the board
        </a>
        <a className="al-quiet" href="/stories">
          All stories
        </a>
        <span className="al-status" role="status" aria-live="polite">{message}</span>
      </div>
    </div>
  );
}
