import { useState } from 'react';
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
  const list: Piece[] = Array.isArray(d?.data) ? d.data : Array.isArray(d?.data?.stories) ? d.data.stories : [];
  cache = list.filter((p) => p?.slug && p.source === 'archive');
  return cache;
}

export async function leapToArchive(currentSlug?: string) {
  const pool = await archivePool();
  if (pool.length === 0) throw new Error('archive empty');
  const seen = new Set(readSeen());
  if (currentSlug) seen.add(currentSlug);
  let options = pool.filter((p) => !seen.has(p.slug));
  if (options.length === 0) {
    // Seen everything: start the round again, but never land on the current piece.
    try { window.localStorage.removeItem(SEEN_KEY); } catch { /* ignore */ }
    options = pool.filter((p) => p.slug !== currentSlug);
  }
  const pick = options[Math.floor(Math.random() * options.length)];
  window.location.href = `/stories/${encodeURIComponent(pick.slug)}?leap=1`;
}

export function LeapButton({ variant = 'link', label = "Take me somewhere I've not been" }: { variant?: 'link' | 'button'; label?: string }) {
  const [state, setState] = useState<'idle' | 'busy' | 'failed'>('idle');
  const go = () => {
    setState('busy');
    leapToArchive().catch(() => setState('failed'));
  };
  return (
    <button type="button" className={variant === 'button' ? 'al-btn' : 'al-link'} onClick={go} disabled={state === 'busy'}>
      {state === 'failed' ? 'The archive is resting. Try again in a moment' : label}
      <span aria-hidden="true"> →</span>
    </button>
  );
}

/** Band shown above an archive piece reached by a leap. */
export function LeapBanner({ slug, publishedAt }: { slug: string; publishedAt?: string }) {
  const [state, setState] = useState<'idle' | 'busy' | 'failed'>('idle');
  const year = publishedAt ? String(publishedAt).slice(0, 4) : '';
  return (
    <div className="al-band" role="note">
      <p className="al-k">
        You leapt into the archive{year ? <> · <strong>from {year}</strong></> : null}
      </p>
      <div className="al-actions">
        <button
          type="button"
          className="al-btn"
          disabled={state === 'busy'}
          onClick={() => {
            setState('busy');
            markSeen(slug);
            leapToArchive(slug).catch(() => setState('failed'));
          }}
        >
          {state === 'failed' ? 'Try again in a moment' : 'Leap again'} <span aria-hidden="true">→</span>
        </button>
        <a className="al-back" href="/">
          Back to the board
        </a>
      </div>
    </div>
  );
}
