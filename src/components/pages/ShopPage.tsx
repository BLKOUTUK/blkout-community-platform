import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';

interface ShopPageProps {
  onNavigate?: (tab: string) => void;
  /** Opens AIvor in shop-assistant mode. */
  onAskIvor?: () => void;
}

interface RangeTileProps {
  num: string;
  name: string;
  brief: string;
  href: string;
  img?: string;
}

function ZeffyEmbed({ formUrl, title }: { formUrl: string; title: string }) {
  useEffect(() => {
    if (document.querySelector('script[data-zeffy-embed-script]')) return;
    const script = document.createElement('script');
    script.src = 'https://www.zeffy.com/embed/v2/zeffy-embed.js';
    script.setAttribute('data-zeffy-embed-script', 'true');
    script.onerror = () => {
      document.querySelectorAll('[data-zeffy-embed-fallback]').forEach((el) => {
        (el as HTMLElement).style.display = 'block';
        el.querySelectorAll('iframe[data-zeffy-embed-src]').forEach((f) => {
          (f as HTMLIFrameElement).src = f.getAttribute('data-zeffy-embed-src') || '';
        });
      });
    };
    document.body.appendChild(script);
  }, []);

  return (
    <div>
      <div data-zeffy-embed data-form-url={formUrl} />
      <div data-zeffy-embed-fallback style={{ display: 'none' }}>
        <div style={{ position: 'relative', overflow: 'hidden', height: 450, width: '100%', paddingTop: 450 }}>
          <iframe
            title={title}
            style={{ position: 'absolute', border: 0, top: 0, left: 0, bottom: 0, right: 0, width: '100%', height: '100%' }}
            data-zeffy-embed-src={`https://www.zeffy.com${formUrl}`}
            allowTransparency
          />
        </div>
      </div>
    </div>
  );
}

function RangeTile({ num, name, brief, href, img }: RangeTileProps) {
  return (
    <a
      href={href}
      className="border border-liberation-neutral-800 p-6 aspect-[4/5] flex flex-col justify-between transition-colors hover:border-liberation-pride-orange hover:bg-[rgba(255,140,0,0.04)]"
    >
      {img ? (
        <div
          className="flex-1 -mx-2 -mt-2 mb-4"
          style={{
            backgroundImage: `url(${img})`,
            backgroundSize: 'cover',
            backgroundPosition: 'center top',
          }}
          role="img"
          aria-label={`${name} range`}
        />
      ) : (
        <div
          className="flex-1 -mx-2 -mt-2 mb-4 border border-dashed border-liberation-neutral-800 grid place-items-center text-liberation-neutral-700 text-xs tracking-[0.2em] uppercase"
          style={{
            backgroundImage:
              'repeating-linear-gradient(45deg, rgba(255,140,0,0.04) 0, rgba(255,140,0,0.04) 8px, transparent 8px, transparent 16px)',
            backgroundColor: '#0A0A0A',
          }}
        >
          [range image]
        </div>
      )}
      <span className="font-mono text-xs text-liberation-pride-orange tracking-[0.2em] uppercase">
        {num}
      </span>
      <h3 className="font-display font-black uppercase tracking-tight text-2xl mt-2 mb-1 m-0">
        {name}
      </h3>
      <p className="font-disrupt italic text-liberation-neutral-500 text-base m-0">{brief}</p>
    </a>
  );
}

interface SectionHeaderProps {
  roman: string;
  name: string;
  pitch: string;
}

function SectionHeader({ roman, name, pitch }: SectionHeaderProps) {
  return (
    <header>
      <span className="font-mono text-sm text-liberation-pride-orange tracking-[0.2em] uppercase block mb-4">
        {roman}
      </span>
      <h2 className="font-display font-black uppercase tracking-tight text-4xl md:text-6xl leading-none m-0">
        {name}
      </h2>
      <p className="font-disrupt italic text-xl leading-snug text-liberation-neutral-300 mt-6 mb-0 max-w-[50ch]">
        {pitch}
      </p>
    </header>
  );
}

function CTA({
  href,
  label,
  primary,
  external,
  onClick,
}: {
  href: string;
  label: string;
  primary?: boolean;
  external?: boolean;
  onClick?: (e: React.MouseEvent<HTMLAnchorElement>) => void;
}) {
  const baseClasses =
    'inline-flex items-baseline gap-3 mt-8 px-6 py-4 border font-display font-black text-sm tracking-[0.15em] uppercase transition-colors';
  const styleClasses = primary
    ? 'bg-liberation-pride-orange text-liberation-black-power border-liberation-pride-orange hover:bg-white hover:border-white'
    : 'border-liberation-neutral-800 text-white hover:border-liberation-pride-orange hover:text-liberation-pride-orange';
  const props = external ? { target: '_blank', rel: 'noopener' } : {};
  return (
    <a href={href} className={`${baseClasses} ${styleClasses}`} onClick={onClick} {...props}>
      {label}
    </a>
  );
}

interface NextEvent {
  title: string;
  date: string;
  start_time: string | null;
  location: string | null;
}

export default function ShopPage({ onAskIvor }: ShopPageProps) {
  const [nextEvent, setNextEvent] = useState<NextEvent | null>(null);

  useEffect(() => {
    const today = new Date().toISOString().split('T')[0];
    supabase
      .from('events')
      .select('title,date,start_time,location')
      .eq('status', 'approved')
      .ilike('organizer', '%blkout%')
      .gte('date', today)
      .order('date', { ascending: true })
      .limit(1)
      .then(({ data }) => {
        if (data && data.length > 0) setNextEvent(data[0] as NextEvent);
      });
  }, []);

  // Links from Discover, Voices and emails land on #beam-day; the section renders after load,
  // so scroll to it once it exists.
  useEffect(() => {
    if (window.location.hash !== '#beam-day') return;
    const t = setTimeout(() => document.getElementById('beam-day')?.scrollIntoView({ block: 'start' }), 300);
    return () => clearTimeout(t);
  }, []);

  return (
    <main className="bg-liberation-black-power min-h-screen px-6 md:px-12 text-white">
      <div className="max-w-6xl mx-auto">

        {/* Top crumb with logo */}
        <div className="pt-6 flex justify-between items-center text-liberation-neutral-500 text-xs tracking-[0.2em] uppercase font-bold">
          <a href="/" className="inline-flex items-center gap-3" aria-label="BLKOUT home">
            <img width={300} height={300} src="/images/blkout-logo-white.png" alt="BLKOUT" className="h-10 w-auto block" />
            <span className="text-liberation-pride-orange text-[0.7rem] tracking-[0.25em]">
              ← back to blkoutuk.com
            </span>
          </a>
          <span>Issue 01 · 2026</span>
        </div>

        {/* HERO */}
        <header className="pt-16 pb-12 md:pt-24 md:pb-20">
          <span className="font-display uppercase tracking-widest text-xs text-liberation-pride-orange">
            BLKOUT Shop
          </span>
          <h1 className="font-display font-black uppercase tracking-tight leading-[0.95] text-6xl sm:text-7xl md:text-8xl lg:text-9xl mt-6 mb-0">
            Wear it loud.<br />
            <span className="text-liberation-pride-orange">Bring it home.</span>
          </h1>
          <p className="font-disrupt italic text-xl md:text-2xl lg:text-[1.75rem] leading-snug text-liberation-neutral-300 max-w-[42ch] mt-8 mb-0">
            Three clothing ranges. A journal in print. Organic cotton, printed to order — designs you won't find anywhere else.
          </p>
          <hr className="h-1.5 bg-liberation-pride-orange border-0 mt-12 w-24" />
        </header>

        {/* JOSEPH BEAM DAY TICKETS (21 Nov 2026; the block drops itself after the day) */}
        {new Date() < new Date('2026-12-29T00:00:00Z') && (
          <section id="beam-day" className="scroll-mt-24 border-t-8 border-liberation-pride-orange pt-12 pb-12 mb-16 mt-4">
            <div className="grid grid-cols-1 lg:grid-cols-[1fr_1.1fr] gap-10 lg:gap-14 items-start">
              <div>
                <span className="font-display uppercase tracking-widest text-xs text-liberation-pride-orange">
                  Tickets · Monday 28 December · Croydon
                </span>
                <h2 className="font-display font-black uppercase tracking-tight leading-[0.95] text-4xl md:text-5xl mt-4 mb-0">
                  A Day in the Life
                </h2>
                <p className="font-disrupt italic text-2xl text-liberation-pride-orange mt-3 mb-0">Joseph Beam Day 2026</p>
                <a
                  href="#beam-day-tickets"
                  className="lg:hidden inline-block mt-6 bg-liberation-pride-orange text-liberation-black-power font-display font-black uppercase tracking-tight px-5 py-3"
                >
                  Book tickets &darr;
                </a>
                <video
                  src="https://commons.blkoutuk.com/beam-day-assets/a-day-in-the-life-title-1x1.mp4"
                  poster="https://commons.blkoutuk.com/beam-day-assets/a-day-in-the-life-cover-1x1.jpg"
                  autoPlay
                  muted
                  loop
                  playsInline
                  preload="metadata"
                  width={1080}
                  height={1080}
                  aria-label="A Day in the Life: the Joseph Beam Day title film, on loop without sound"
                  className="w-full h-auto mt-8 block"
                />
                <ul className="mt-8 border-t border-liberation-neutral-800 list-none p-0">
                  <li className="py-3 border-b border-liberation-neutral-800 text-liberation-neutral-300"><strong className="text-white">1pm · Ivor&rsquo;s Table.</strong> A sit-down lunch, cooked by our chef, Mark.</li>
                  <li className="py-3 border-b border-liberation-neutral-800 text-liberation-neutral-300"><strong className="text-white">From 3pm · The Play Parlour.</strong> Black men at play: make art, join the games, put yourself on the cover of BLKOUT Review.</li>
                  <li className="py-3 border-b border-liberation-neutral-800 text-liberation-neutral-300"><strong className="text-white">From 6pm · Club Frolic.</strong> Our White Party, with the crew&rsquo;s Kings&rsquo; Speech and dancing to see the year out.</li>
                </ul>
                <p className="text-liberation-neutral-300 mt-6 mb-0">
                  Hosted by Black queer men, for Black queer men, 18+. Lower prices and pay what you can for every part of the day: money never closes the door.{' '}
                  <a href="https://commons.blkoutuk.com/beam-day" className="text-liberation-pride-orange underline underline-offset-4">The whole day &rarr;</a>
                </p>
                {onAskIvor && (
                  <button
                    type="button"
                    onClick={onAskIvor}
                    className="mt-6 border-2 border-liberation-pride-orange text-liberation-pride-orange font-display font-black uppercase tracking-tight px-5 py-3 hover:bg-liberation-pride-orange hover:text-liberation-black-power transition-colors"
                  >
                    Questions? Ask AIvor &rarr;
                  </button>
                )}
              </div>
              <div id="beam-day-tickets" className="scroll-mt-24 lg:sticky lg:top-24 bg-liberation-neutral-900 border border-liberation-neutral-800 lg:min-h-[600px]">
                <ZeffyEmbed formUrl="/embed/ticketing/a-day-in-the-life-joseph-beam-day--2026" title="Joseph Beam Day tickets, powered by Zeffy" />
              </div>
            </div>
          </section>
        )}

        {/* PREFACE */}
        <section className="border-t border-b border-liberation-neutral-800 py-12 mb-20 grid grid-cols-1 lg:grid-cols-[14rem_1fr] gap-6 lg:gap-16">
          <span className="font-display uppercase tracking-widest text-xs text-liberation-neutral-500">
            What this is
          </span>
          <p className="font-disrupt italic text-xl md:text-2xl leading-snug text-white max-w-[50ch] m-0">
            Organic tees and hoods, printed to order in the UK — no inventory, no waste, free returns. A journal worth holding. Events worth leaving the house for. And every purchase lands in a{' '}
            <span className="not-italic font-display font-black uppercase tracking-tight text-liberation-pride-orange">
              community-owned pot
            </span>{' '}
            that stays working for Black queer men in the UK.
          </p>
        </section>

        {/* I · APPAREL */}
        <section className="border-t-8 border-liberation-pride-orange pt-12 pb-16">
          <SectionHeader
            roman="I · Wear it"
            name="Apparel."
            pitch="Three ranges, fulfilled by Teemill — print-on-demand, organic, low-waste. Read what each range is for, then buy where it's printed."
          />
          <div className="grid grid-cols-1 md:grid-cols-3 gap-2 md:gap-4 mt-8">
            <RangeTile
              num="range 01"
              name="BLKOUT Proud"
              brief="Pride pieces — joy as a political act."
              href="/shop/apparel/blkout-proud"
              img="/images/apparel/blkout-proud-poster.jpg"
            />
            <RangeTile
              num="range 02"
              name="Brother to Brother"
              brief="Joseph Beam's revolutionary act, worn out loud."
              href="/shop/apparel/brother-to-brother"
              img="/images/apparel/brother-to-brother-poster.jpg"
            />
            <RangeTile
              num="range 03"
              name="Black Queer Icons UK"
              brief="Our forebears — worn into the present."
              href="/shop/apparel/icons"
              img="/images/apparel/icons-poster.jpg"
            />
          </div>
          <CTA href="/shop/apparel" label="See the ranges →" />
          <p className="font-disrupt italic text-sm text-liberation-neutral-500 mt-6 max-w-[60ch]">
            BLKOUT earns the margin, Teemill prints + ships, no inventory risk. The buying decision happens here; the cart happens there.
          </p>
        </section>

        {/* II · DROPS */}
        <section className="border-t-8 border-liberation-pride-orange pt-12 pb-16">
          <SectionHeader
            roman="II · Pre-orders"
            name="Drops."
            pitch="Limited print runs. Reserve a copy and pay nothing: when enough of us are in, we email you a link to pay. No inventory, no waste."
          />
          <div className="mt-8">
            <a
              href="/shop/drops/compass-journal"
              className="border border-liberation-neutral-800 border-t-4 border-t-liberation-pride-orange p-8 flex flex-col min-h-[22rem] transition-colors hover:border-liberation-pride-orange hover:border-t-liberation-pride-orange"
            >
              <img width={1600} height={900}
                src="/images/drops/compass-journal-hardback-3d.jpg"
                alt="Ivor's Compass, the hardback journal"
                className="w-full h-auto block mb-6"
              />
              <span className="font-mono text-xs text-liberation-pride-orange tracking-[0.2em] uppercase">
                drop 01 · reservations open
              </span>
              <h3 className="font-display font-black uppercase tracking-tight text-2xl md:text-3xl my-2 leading-none">
                Ivor's Compass: the journal
              </h3>
              <p className="font-disrupt italic text-liberation-neutral-300 text-base leading-snug m-0">
                A guided journal in seven steps, inspired by the life of Ivor Cummings. Hardback, £15. We print when 30 of us are in.
              </p>
            </a>
          </div>
          <CTA href="/shop/drops/compass-journal" label="See drop 01 →" />
          <p className="font-disrupt italic text-sm text-liberation-neutral-500 mt-6 max-w-[60ch]">
            Nothing to pay when you reserve, and no card details. If a drop doesn't reach its target within 90 days, it closes and you've paid nothing.
          </p>
        </section>

        {/* III · MEMBERSHIP */}
        <section className="border-t-8 border-liberation-pride-orange pt-12 pb-16">
          <SectionHeader
            roman="III · Become"
            name="Membership."
            pitch="BLKOUT is a co-operative: our members own it, one member, one vote. Membership opens on Joseph Beam Day, Monday 28 December 2026."
          />
          <div className="grid grid-cols-1 md:grid-cols-3 gap-2 md:gap-4 mt-8">
            {[
              { roman: 'I', price: '£10', name: 'To join', brief: 'Paid when you join. One member, one vote.' },
              { roman: 'II', price: '£10 /yr', name: 'Subscription', brief: 'Your first £10 within three months: £20 in your first three months, then £10 a year.' },
              { roman: 'III', price: '£20 in kind', name: 'Time instead of money', brief: 'Time, skills or something the collective can use, agreed with two of our directors.' },
            ].map((t) => (
              <a
                key={t.roman}
                href="https://commons.blkoutuk.com/join?from=shop"
                className="border border-liberation-neutral-800 p-6 transition-colors hover:border-liberation-pride-orange hover:bg-[rgba(255,140,0,0.04)]"
              >
                <span className="font-mono text-xs text-liberation-pride-orange tracking-[0.2em] uppercase">
                  {t.roman}
                </span>
                <p className="font-mono text-2xl text-liberation-pride-orange font-medium my-1">{t.price}</p>
                <p className="font-display font-black uppercase tracking-tight text-base my-1">{t.name}</p>
                <p className="font-disrupt italic text-sm text-liberation-neutral-500 m-0">{t.brief}</p>
              </a>
            ))}
          </div>
          <CTA href="https://commons.blkoutuk.com/join?from=shop" label="Tell me when it opens →" primary />
          <p className="font-disrupt italic text-sm text-liberation-neutral-500 mt-6 max-w-[60ch]">
            You need to be 16 or over. Everyone we admit by 31 January 2027 is a First Wave member.
          </p>
        </section>

        {/* IV · EVENTS */}
        <section className="border-t-8 border-liberation-pride-orange pt-12 pb-16">
          <SectionHeader
            roman="IV · What's on"
            name="Events."
            pitch="Workshops, panels, gatherings. Tickets where they're priced; free where they're not."
          />
          <a
            href="https://events.blkoutuk.com"
            target="_blank"
            rel="noopener"
            className="grid grid-cols-1 md:grid-cols-[7rem_1fr_auto] items-center gap-4 md:gap-8 border border-liberation-neutral-800 p-8 mt-8 transition-colors hover:border-liberation-pride-orange"
          >
            {nextEvent ? (
              <>
                <div className="font-mono text-sm text-liberation-pride-orange tracking-[0.1em] uppercase leading-tight">
                  <strong className="block text-liberation-pride-orange text-3xl font-medium leading-none mb-1">
                    {new Date(`${nextEvent.date}T12:00:00`).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })}
                  </strong>
                  <span>
                    {new Date(`${nextEvent.date}T12:00:00`).toLocaleDateString('en-GB', { weekday: 'long' })}
                    {nextEvent.start_time ? <><br />{nextEvent.start_time.slice(0, 5)}</> : null}
                  </span>
                </div>
                <div>
                  <h3 className="font-display font-black uppercase tracking-tight text-xl m-0">
                    {nextEvent.title}
                  </h3>
                  {nextEvent.location && (
                    <p className="font-disrupt italic text-liberation-neutral-500 text-base mt-1 m-0">
                      {nextEvent.location}
                    </p>
                  )}
                </div>
              </>
            ) : (
              <>
                <div className="font-mono text-sm text-liberation-pride-orange tracking-[0.1em] uppercase leading-tight">
                  <strong className="block text-liberation-pride-orange text-3xl font-medium leading-none mb-1">—</strong>
                  <span>next event<br />tba</span>
                </div>
                <div>
                  <h3 className="font-display font-black uppercase tracking-tight text-xl m-0">
                    What we're gathering next
                  </h3>
                  <p className="font-disrupt italic text-liberation-neutral-500 text-base mt-1 m-0">
                    The full calendar lives at events.blkoutuk.com.
                  </p>
                </div>
              </>
            )}
            <span className="font-display font-black tracking-[0.15em] uppercase text-sm text-liberation-pride-orange">
              RSVP →
            </span>
          </a>
          <CTA href="https://events.blkoutuk.com" label="All events at events.blkoutuk.com →" external />
        </section>

        {/* V · COURSES */}
        <section className="border-t-8 border-liberation-pride-orange pt-12 pb-16">
          <SectionHeader
            roman="V · Learn"
            name="Courses."
            pitch="BLKOUT-developed learning, delivered through BLKOUTHUB. The teacher is the headline. The first cohort is in the works."
          />
          <div className="border border-liberation-neutral-800 p-8 mt-8 font-disrupt italic text-lg text-liberation-neutral-500">
            First cohort coming. Until then, this section stays quiet — we'll tell you when it opens, not before.
          </div>
        </section>

        {/* VI · DONATE */}
        <section className="border-t-8 border-liberation-pride-orange pt-12 pb-16 border-b border-b-liberation-neutral-800">
          <SectionHeader
            roman="VI · Support"
            name="Donate."
            pitch="Any amount. No strings. Zeffy charges no platform fees, so 100% reaches BLKOUT."
          />
          <div className="mt-8">
            <ZeffyEmbed formUrl="/embed/ticketing/shop-blkoutuk-2" title="Donation form powered by Zeffy" />
          </div>
          <p className="font-disrupt italic text-sm text-liberation-neutral-500 mt-6 max-w-[60ch]">
            Donations don't get you a vote — that's what membership is for. They just back the work. If you want a say too, <a href="https://commons.blkoutuk.com/join?from=shop" className="text-liberation-pride-orange not-italic">membership</a> is the way in.
          </p>
        </section>

        {/* DISRUPTION — asset lock */}
        <section
          className="my-20 py-16 text-center"
          style={{
            background: 'linear-gradient(180deg, transparent 0%, rgb(10,10,10) 50%, transparent 100%)',
          }}
        >
          <p className="font-disrupt italic text-2xl md:text-3xl lg:text-4xl leading-snug text-white max-w-[32ch] mx-auto m-0">
            Any surplus serves the community.{' '}
            <span className="not-italic font-display font-black uppercase tracking-tight text-liberation-gold-divine">
              Never extracted.
            </span>
          </p>
          <p className="font-display text-xs tracking-[0.25em] uppercase text-liberation-neutral-500 mt-8 mb-0">
            BLKOUT CBS · asset lock
          </p>
        </section>

        {/* HONEST CLOSE */}
        <section
          className="mb-16 p-10 border border-liberation-neutral-800 border-l-4"
          style={{ borderLeftColor: '#E31E24' }}
        >
          <p className="font-display font-black uppercase tracking-tight text-xl m-0 mb-3">
            Where this is right now
          </p>
          <p className="font-mono text-xs tracking-[0.2em] uppercase text-liberation-neutral-400 mt-0 mb-4">Updated Friday 4 December 2026</p>
          <ul className="text-liberation-neutral-300 m-0 pl-0 list-none text-base leading-relaxed max-w-[60ch] space-y-2">
            <li><strong className="text-white">Live now:</strong> Joseph Beam Day tickets, apparel, donations.</li>
            <li><strong className="text-white">Reservations open:</strong> the Ivor&rsquo;s Compass journal. We print when 30 of us are in.</li>
            <li><strong className="text-white">Opens Monday 28 December:</strong> membership. Tell us now and we&rsquo;ll email you that day.</li>
            <li><strong className="text-white">In the works:</strong> courses, with the first cohort.</li>
          </ul>
          <p className="text-liberation-neutral-400 mt-4 mb-0 text-sm max-w-[60ch]">We mark each part of the shop honestly, so you know what&rsquo;s ready and what&rsquo;s promised.</p>
        </section>

        {/* FOOT */}
      </div>
      {onAskIvor && (
        <button
          type="button"
          onClick={onAskIvor}
          className="hidden md:inline-flex fixed bottom-5 right-5 z-40 bg-liberation-pride-orange text-liberation-black-power font-display font-black uppercase tracking-tight px-5 py-3 shadow-lg hover:bg-white transition-colors"
          style={{ marginBottom: 'env(safe-area-inset-bottom, 0px)' }}
        >
          Ask AIvor
        </button>
      )}
    </main>
  );
}
