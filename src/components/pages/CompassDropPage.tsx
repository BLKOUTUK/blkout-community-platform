import { useState } from 'react';
import { supabase } from '@/lib/supabase';
import { imageSize } from '@/lib/imageSize';

interface CompassDropPageProps {
  onNavigate?: (tab: string) => void;
}

const DROP_SLUG = 'compass-journal';
// Asset convention (drop in when ready):
//   public/videos/drops/compass-journal.mp4 — looping muted hero, 10–15s
const HERO_VIDEO: string | undefined = undefined;
// Hero still — accio-specs internal, optimised.
const HERO_POSTER: string | undefined = '/images/drops/compass-journal-hardback-3d.jpg';
// Inside-the-journal gallery: real spreads rendered from the inner press file (17 Nov 2026), pp 4–5, 26–27, 40–41, 82–83.
const GALLERY: { src: string; alt: string }[] = [
  { src: '/images/drops/compass-journal-page-1.jpg', alt: 'Journal spread: the contents page and the welcome' },
  { src: '/images/drops/compass-journal-page-2.jpg', alt: 'Journal spread: chapter 1, Home, and a moment from Ivor’s life' },
  { src: '/images/drops/compass-journal-page-3.jpg', alt: 'Journal spread: chapter 2, Night, and a moment from Ivor’s life' },
  { src: '/images/drops/compass-journal-page-4.jpg', alt: 'Journal spread: chapter 5, Shadow, and a moment from Ivor’s life' },
];

// Second printing, run as a Drop (Rob, 2 Dec 2026). Target 30 copies (Rob, 2 Dec 2026).
const THRESHOLD = 30;
const SPECS = [
  { label: 'Price', value: '£15' },
  { label: 'Postage (UK)', value: '£3.50' },
  { label: 'Format', value: 'Hardback · A5' },
  { label: 'Pages', value: '128' },
  { label: 'We print at', value: `${THRESHOLD} copies` },
];

export default function CompassDropPage({ onNavigate }: CompassDropPageProps) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [motivation, setMotivation] = useState('');
  const [newsletter, setNewsletter] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const go = (tab: string) => (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (onNavigate) {
      e.preventDefault();
      onNavigate(tab);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    if (!name.trim() || !email.trim()) {
      setError('Add your name and email so we can tell you when we reach the target.');
      return;
    }
    setSubmitting(true);
    setError(null);

    const params = new URLSearchParams(window.location.search);
    const { error: insertError } = await supabase
      .from('drop_interest')
      .insert({
        drop_slug: DROP_SLUG,
        name: name.trim(),
        email: email.trim().toLowerCase(),
        quantity_intent: quantity,
        motivation_text: motivation.trim() || null,
        newsletter_opt_in: newsletter,
        utm_source: params.get('utm_source'),
        utm_medium: params.get('utm_medium'),
        utm_campaign: params.get('utm_campaign'),
      });

    if (insertError) {
      const isDuplicate = insertError.code === '23505' || /duplicate/i.test(insertError.message);
      setError(
        isDuplicate
          ? "You're already on the list. We'll email you when we reach the target."
          : "Couldn't save your reservation right now. Try again, or email rob@blkoutuk.com.",
      );
      setSubmitting(false);
      return;
    }

    setSubmitted(true);
    setSubmitting(false);
  };

  const placeholderStyle = {
    backgroundImage:
      'repeating-linear-gradient(45deg, rgba(212,175,55,0.04) 0, rgba(212,175,55,0.04) 8px, transparent 8px, transparent 16px)',
    backgroundColor: '#0A0A0A',
  };

  return (
    <main className="bg-liberation-black-power min-h-screen px-6 md:px-12 pb-20 text-white">
      <div className="max-w-6xl mx-auto">

        {/* Top crumb */}
        <div className="pt-6 flex justify-between items-center gap-4 text-liberation-neutral-400 text-xs tracking-[0.2em] uppercase font-bold">
          <a href="/shop" onClick={go('shop')} className="whitespace-nowrap text-liberation-pride-orange text-[0.7rem] tracking-[0.25em] py-3" aria-label="Back to the BLKOUT Shop">
            ← Shop
          </a>
          <span className="hidden sm:inline whitespace-nowrap">Drop 01 · Reservations open</span>
        </div>

        {/* HERO */}
        <header className="pt-16 pb-12 md:pt-20 md:pb-16">
          <span className="font-display uppercase tracking-widest text-xs text-liberation-pride-orange">
            BLKOUT Drops · Drop 01
          </span>
          <h1 className="font-display font-black uppercase tracking-tight leading-[0.9] text-5xl sm:text-6xl md:text-8xl mt-6 mb-0">
            Ivor's Compass.<br />
            <span className="text-liberation-pride-orange">In print.</span>
          </h1>
          <p className="font-disrupt italic text-xl md:text-2xl leading-snug text-liberation-neutral-300 max-w-[42ch] mt-6 mb-0">
            A guided journal in seven steps, inspired by the life of Ivor&nbsp;Cummings. Hardback, £15.
          </p>
          <p className="font-display font-black uppercase tracking-tight text-xl md:text-2xl leading-snug text-white max-w-[38ch] mt-6 mb-0">
            Reserve now, pay nothing. We print when {THRESHOLD} of us are in. If we don't get there in 90 days, the drop closes and you've paid nothing.
          </p>
          <a href="#terms" className="inline-block mt-4 text-liberation-pride-orange underline underline-offset-4">How this drop works ↓</a>
          <hr className="h-1.5 bg-liberation-pride-orange border-0 mt-10 w-24" />
        </header>

        {/* Hero — video > poster > placeholder */}
        <section className="mb-16">
          {HERO_VIDEO ? (
            <video
              className="w-full h-auto block"
              autoPlay
              muted
              loop
              playsInline
              preload="metadata"
              poster={HERO_POSTER}
              aria-label="Ivor's Compass print journal promo"
            >
              <source src={HERO_VIDEO} type="video/mp4" />
            </video>
          ) : HERO_POSTER ? (
            <img src={HERO_POSTER} {...imageSize(HERO_POSTER)} alt="Ivor's Compass, the BLKOUT hardback journal" className="w-full h-auto block aspect-[4/5] sm:aspect-auto object-cover object-center" />
          ) : (
            <div
              className="border border-dashed border-liberation-neutral-800 min-h-[24rem] md:min-h-[32rem] grid place-items-center text-liberation-neutral-700 text-sm tracking-[0.2em] uppercase"
              style={placeholderStyle}
            >
              [hero · ivor-compass folder]
            </div>
          )}
        </section>

        {/* Editorial body */}
        <section className="mb-16 grid grid-cols-1 lg:grid-cols-[14rem_1fr] gap-6 lg:gap-16">
          <span className="font-display uppercase tracking-widest text-xs text-liberation-neutral-400">
            Who he was
          </span>
          <div className="space-y-6 max-w-[55ch] text-liberation-neutral-300 text-lg leading-relaxed">
            <p className="m-0">
              A Black queer man who opened doors. At twenty-one he became warden of Aggrey House, home to Africa's future leaders in London. In the Blitz, when Black Londoners were turned away from air-raid shelters, he made sure the doors opened. He was the Colonial Office's first Black official. In 1948 he stood on the dock at Tilbury to welcome the Windrush, and found its passengers somewhere to stay. Ten years later he trained independent Ghana's first diplomats. He did all of it when the law said men like him were criminals.
            </p>
            <p className="m-0">
              His name was Ivor Cummings. <em className="font-disrupt italic">You weren't taught about him.</em> That was the point.
            </p>
            <p className="m-0">
              <span className="font-disrupt italic text-white">Ivor's Compass</span> is the journal we made to put him back. Seven steps through one man's life: <em className="font-disrupt italic">home, night, fire, threshold, shadow, silence, return.</em> Each step begins with a moment from Ivor's story, then hands you the pen.
            </p>
            <p className="m-0">
              Write your answers, or say them into the free app. By the last page, your story is written down. Made by Black queer men, for Black queer men and the communities we're part of.
            </p>
          </div>
        </section>

        {/* Inside the journal — gallery */}
        <section className="mb-20">
          <div className="grid grid-cols-1 lg:grid-cols-[14rem_1fr] gap-6 lg:gap-16 mb-8">
            <span className="font-display uppercase tracking-widest text-xs text-liberation-neutral-400">
              Inside the journal
            </span>
            <p className="font-disrupt italic text-xl text-liberation-neutral-300 max-w-[55ch] m-0">
              Real pages from the print file. Each step opens with a moment from Ivor's story, then hands you the pen.
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 md:gap-4">
            {GALLERY.map((g) => (
              <img
                key={g.src}
                src={g.src}
                width={1284}
                height={910}
                alt={g.alt}
                className="w-full h-auto block"
                loading="lazy"
              />
            ))}
          </div>
        </section>

        {/* Pull quote */}
        <section
          className="my-20 py-16 text-center"
          style={{
            background: 'linear-gradient(180deg, transparent 0%, rgb(10,10,10) 50%, transparent 100%)',
          }}
        >
          <p className="font-disrupt italic text-2xl md:text-3xl leading-snug text-white max-w-[34ch] mx-auto m-0 [text-wrap:balance]">
            Seven steps. <span className="not-italic font-display font-black uppercase tracking-tight text-liberation-pride-orange whitespace-nowrap">One man's life.</span> A way back to ourselves.
          </p>
          <p className="font-display text-xs tracking-[0.25em] uppercase text-liberation-neutral-400 mt-8 mb-0">
            Ivor's Compass
          </p>
        </section>

        {/* The terms, limits first (no small print). */}
        <section id="terms" className="scroll-mt-24 mb-20 border-t border-b border-liberation-neutral-800 py-10">
          <div className="grid grid-cols-1 lg:grid-cols-[14rem_1fr] gap-6 lg:gap-16">
            <span className="font-display uppercase tracking-widest text-xs text-liberation-neutral-400">
              How this drop works
            </span>
            <div>
              <div className="grid grid-cols-2 md:grid-cols-5 gap-6">
                {SPECS.map((s) => (
                  <div key={s.label}>
                    <p className="font-display uppercase tracking-widest text-xs text-liberation-neutral-400 m-0 mb-1">
                      {s.label}
                    </p>
                    <p className="font-mono text-base md:text-lg text-liberation-pride-orange font-medium m-0 leading-tight">
                      {s.value}
                    </p>
                  </div>
                ))}
              </div>
              <ul className="mt-8 mb-0 pl-0 list-none space-y-4 max-w-[60ch] text-lg leading-relaxed text-liberation-neutral-300">
                <li><strong className="text-white">Nothing to pay now.</strong> Reserve a copy. We print when {THRESHOLD} of us have.</li>
                <li><strong className="text-white">Target reached within 30 days:</strong> we email you a link to pay (7 days). Your journal arrives about five weeks after the target is reached.</li>
                <li><strong className="text-white">Not reached in 30 days:</strong> we ask if you still want yours. Say yes to stay in. No reply after a reminder, and by day 45 we take you off the list.</li>
                <li><strong className="text-white">Not reached in 90 days:</strong> the drop closes and we let you know. You've paid nothing.</li>
              </ul>
            </div>
          </div>
        </section>

        {/* Reserve form */}
        <section
          id="reserve"
          className="mb-20 border-t-8 border-liberation-pride-orange pt-12"
        >
          <span className="font-display uppercase tracking-widest text-xs text-liberation-pride-orange">
            Reserve your copy
          </span>

          {submitted ? (
            <div className="mt-6">
              <h2 className="font-display font-black uppercase tracking-tight text-4xl md:text-5xl m-0 mb-4">
                You're on the list.
              </h2>
              <p className="font-disrupt italic text-lg text-liberation-neutral-300 max-w-[50ch] m-0">
                We'll email you when we reach the target, with a link to pay. If we haven't reached it in 30 days, we'll ask if you still want yours.
              </p>
            </div>
          ) : (
            <>
              <h2 className="font-display font-black uppercase tracking-tight text-4xl md:text-5xl m-0 mt-4 mb-4">
                Tell us you're in.
              </h2>
              <p className="font-disrupt italic text-lg text-liberation-neutral-300 max-w-[55ch] mb-10">
                Nothing to pay now, and no card details. If we reach the target, we email you a link to pay. If we don't, you've paid nothing.
              </p>

              <form onSubmit={handleSubmit} noValidate className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-2xl">
                <div className="flex flex-col gap-2">
                  <label htmlFor="c-name" className="font-display font-bold uppercase tracking-[0.2em] text-xs text-liberation-neutral-400">
                    Name
                  </label>
                  <input
                    id="c-name"
                    type="text"
                    autoComplete="name"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="bg-transparent border border-liberation-neutral-500 rounded-none px-4 py-3 text-white text-base outline-none transition-colors focus:border-liberation-pride-orange"
                  />
                </div>
                <div className="flex flex-col gap-2">
                  <label htmlFor="c-email" className="font-display font-bold uppercase tracking-[0.2em] text-xs text-liberation-neutral-400">
                    Email
                  </label>
                  <input
                    id="c-email"
                    type="email"
                    autoComplete="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="bg-transparent border border-liberation-neutral-500 rounded-none px-4 py-3 text-white text-base outline-none transition-colors focus:border-liberation-pride-orange"
                  />
                </div>

                <div className="flex flex-col gap-2">
                  <label htmlFor="c-qty" className="font-display font-bold uppercase tracking-[0.2em] text-xs text-liberation-neutral-400">
                    How many copies?
                  </label>
                  <div className="relative">
                  <select
                    id="c-qty"
                    value={quantity}
                    onChange={(e) => setQuantity(parseInt(e.target.value, 10))}
                    className="bg-transparent border border-liberation-neutral-500 rounded-none px-4 py-3 text-white text-base outline-none transition-colors focus:border-liberation-pride-orange appearance-none cursor-pointer w-full pr-10"
                  >
                    {[1, 2, 3, 4, 5, 10].map((n) => (
                      <option key={n} value={n} className="bg-liberation-black-power">
                        {n} {n === 1 ? 'copy' : 'copies'}
                      </option>
                    ))}
                  </select>
                  <span aria-hidden="true" className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-liberation-pride-orange">▾</span>
                  </div>
                </div>

                <div className="flex flex-col gap-2 md:col-span-2">
                  <label htmlFor="c-note" className="font-display font-bold uppercase tracking-[0.2em] text-xs text-liberation-neutral-400">
                    Anything you want to tell us?{' '}
                    <span className="normal-case tracking-normal text-liberation-neutral-400 font-normal">— optional</span>
                  </label>
                  <textarea
                    id="c-note"
                    rows={3}
                    value={motivation}
                    onChange={(e) => setMotivation(e.target.value)}
                    placeholder="Why this matters to you. Who you'd give a copy to."
                    className="bg-transparent border border-liberation-neutral-500 rounded-none px-4 py-3 text-white text-base outline-none transition-colors focus:border-liberation-pride-orange resize-y"
                  />
                </div>

                <label htmlFor="c-news" className="md:col-span-2 flex items-start gap-3 py-2 text-base text-liberation-neutral-300 cursor-pointer">
                  <input
                    id="c-news"
                    type="checkbox"
                    checked={newsletter}
                    onChange={(e) => setNewsletter(e.target.checked)}
                    className="mt-1 shrink-0 !h-5 !w-5 accent-[#ff8c00]"
                  />
                  <span>Send me the BLKOUT monthly newsletter too. <span className="text-liberation-neutral-400">Optional. Unsubscribe any time.</span></span>
                </label>

                {error && (
                  <p className="md:col-span-2 m-0 text-base text-liberation-error">{error}</p>
                )}

                <div className="md:col-span-2">
                  <button
                    type="submit"
                    disabled={submitting}
                    className="bg-liberation-pride-orange text-liberation-black-power border-0 rounded-none px-8 py-5 font-display font-black text-sm tracking-[0.15em] uppercase cursor-pointer transition-colors hover:bg-white disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {submitting
                      ? 'Reserving…'
                      : quantity === 1
                        ? 'Reserve my copy →'
                        : `Reserve ${quantity} copies →`}
                  </button>
                </div>
              </form>
            </>
          )}
        </section>

        {/* Related — single inline line, not over-built cards */}
        <section className="mb-0 border-t border-liberation-neutral-800 pt-8">
          <p className="font-disrupt italic text-base text-liberation-neutral-300 m-0">
            Ivor's story, free online, at{' '}
            <a
              href="https://compass.blkoutuk.com/"
              target="_blank"
              rel="noopener"
              className="not-italic font-display font-bold uppercase tracking-[0.15em] text-sm text-liberation-pride-orange hover:text-liberation-pride-orange"
            >
              compass.blkoutuk.com →
            </a>
          </p>
        </section>

        {/* FOOT */}
      </div>
    </main>
  );
}
