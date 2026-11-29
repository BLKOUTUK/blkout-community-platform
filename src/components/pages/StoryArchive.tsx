import React, { useState, useEffect } from 'react';
import { Search, ArrowLeft, BookOpen, Clock, User, Calendar } from 'lucide-react';
import VideoHero from '@/components/ui/VideoHero';
import { storyArchiveAPI, Story } from '@/services/story-archive-api';
import { LeapBanner, LeapButton, markSeen } from '@/components/home/ArchiveLeap';

interface StoryArchiveProps {
  initialSlug?: string;
}

const StoryArchive: React.FC<StoryArchiveProps> = ({ initialSlug }) => {
  const [stories, setStories] = useState<Story[]>([]);
  const [selectedStory, setSelectedStoryState] = useState<Story | null>(null);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalStories, setTotalStories] = useState(0);

  const storiesPerPage = 12;

  // Single setter that keeps the URL in sync. /stories/<slug> when a story
  // is open, /stories when back at the listing.
  const setSelectedStory = (story: Story | null) => {
    setSelectedStoryState(story);
    const nextPath = story?.slug ? `/stories/${story.slug}` : '/stories';
    if (window.location.pathname !== nextPath) {
      window.history.pushState({}, '', nextPath);
    }
  };

  useEffect(() => {
    loadStories();
  }, [searchQuery, currentPage]);

  // Every story as a plain link, grouped by year, under the paged grid: the grid is
  // paged by JS, so without this list crawlers (and readers) can't reach most of the archive.
  const [allStories, setAllStories] = useState<(Story & { source?: string })[]>([]);
  useEffect(() => {
    fetch('/api/stories?limit=500')
      .then((r) => r.json())
      .then((j) => setAllStories(j?.data?.stories || []))
      .catch(() => setAllStories([]));
  }, []);
  const storiesByYear = allStories
    .filter((st) => st.slug && st.publishedAt)
    .reduce<Record<string, (Story & { source?: string })[]>>((acc, st) => {
      const y = String(st.publishedAt).slice(0, 4);
      (acc[y] = acc[y] || []).push(st);
      return acc;
    }, {});

  // Deep-link load: /stories/<slug> opens that article directly on mount.
  useEffect(() => {
    if (!initialSlug) return;
    let cancelled = false;
    (async () => {
      const story = await storyArchiveAPI.getStoryBySlug(initialSlug);
      if (!cancelled && story) setSelectedStoryState(story);
    })();
    return () => { cancelled = true; };
  }, [initialSlug]);

  // Back/forward: if URL no longer carries a slug, close the open story.
  useEffect(() => {
    const handlePopState = () => {
      const m = window.location.pathname.match(/^\/stories\/(.+)$/);
      if (m) {
        storyArchiveAPI.getStoryBySlug(m[1]).then(s => s && setSelectedStoryState(s));
      } else {
        setSelectedStoryState(null);
      }
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const loadStories = async () => {
    setLoading(true);
    try {
      const result = await storyArchiveAPI.searchStories(
        searchQuery,
        'all',
        currentPage,
        storiesPerPage
      );

      setStories(result.stories);
      setTotalPages(result.totalPages);
      setTotalStories(result.total);
    } finally {
      setLoading(false);
    }
  };

  const loadFullStory = async (storyId: string) => {
    setLoading(true);
    const story = await storyArchiveAPI.getStory(storyId);
    if (story) {
      setSelectedStory(story);
    }
    setLoading(false);
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setCurrentPage(1);
    loadStories();
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  // Full story view
  useEffect(() => {
    if (selectedStory?.slug) markSeen(selectedStory.slug);
  }, [selectedStory?.slug]);

  if (selectedStory) {
    const arrivedByLeap = new URLSearchParams(window.location.search).get('leap') === '1';
    return (
      <div className="min-h-screen bg-liberation-black-power">
        {/* Story Header (hidden on a leap: the leap band carries the exits) */}
        {!arrivedByLeap && <header className="border-b border-liberation-sovereignty-gold/20 bg-black/50 backdrop-blur-sm sticky top-0 z-50">
          <div className="max-w-4xl mx-auto px-4 md:px-8 py-4">
            <button
              onClick={() => setSelectedStory(null)}
              className="flex items-center text-gray-400 hover:text-liberation-sovereignty-gold transition-colors"
            >
              <ArrowLeft className="h-5 w-5 mr-2" />
              Back to Archive
            </button>
          </div>
        </header>}

        {/* Story Content */}
        <article className="max-w-4xl mx-auto px-4 md:px-8 py-12">
          {/* Arrived by "Take me somewhere I've not been" (29 Nov 2026) */}
          {arrivedByLeap && selectedStory.slug ? (
            <LeapBanner slug={selectedStory.slug} publishedAt={selectedStory.publishedAt} />
          ) : null}
          {/* Story Meta */}
          <div className="mb-8">
            {selectedStory.category && (
              <span className="inline-block px-3 py-1 bg-liberation-pride-purple-deep/20 text-liberation-pride-purple-deep rounded-full text-sm font-semibold mb-4">
                {selectedStory.category}
              </span>
            )}

            <h1 className="text-3xl md:text-5xl font-black text-white mb-6 leading-tight">
              {selectedStory.title}
            </h1>

            <div className="flex flex-wrap items-center gap-4 text-sm text-gray-400 mb-6">
              {selectedStory.author && (
                <div className="flex items-center gap-2">
                  <User className="h-4 w-4" />
                  <span>{selectedStory.author}</span>
                </div>
              )}
              <div className="flex items-center gap-2">
                <Calendar className="h-4 w-4" />
                <span>{formatDate(selectedStory.publishedAt)}</span>
              </div>
              {selectedStory.readTime && (
                <div className="flex items-center gap-2">
                  <Clock className="h-4 w-4" />
                  <span>{selectedStory.readTime}</span>
                </div>
              )}
            </div>

            {/* Tags */}
            {selectedStory.tags && selectedStory.tags.length > 0 && (
              <div className="flex flex-wrap gap-2 mb-6">
                {selectedStory.tags.map((tag, index) => (
                  <span
                    key={index}
                    className="px-3 py-1 bg-gray-800 text-gray-300 rounded-lg text-sm"
                  >
                    #{tag}
                  </span>
                ))}
              </div>
            )}
          </div>

          {/* Featured Image */}
          {selectedStory.imageUrl && (
            <img
              src={selectedStory.imageUrl}
              alt={selectedStory.title}
              className="w-full h-auto rounded-2xl mb-8"
            />
          )}

          {/* Story Content — long-form typography, WordPress Gutenberg blocks */}
          <div
            className="story-content"
            dangerouslySetInnerHTML={{ __html: selectedStory.content }}
          />

          <style>{`
            /* Long-form reading typography. The archive body is migrated
               WordPress Gutenberg HTML, so styles need to cover the wp-block-*
               classes as well as plain <p>/<h2>/<blockquote>/<figure>. */
            .story-content {
              color: #e5e7eb;
              font-size: 1.125rem;       /* 18px */
              line-height: 1.7;
              font-family: ui-serif, Georgia, 'Iowan Old Style', serif;
            }
            .story-content p,
            .story-content ul,
            .story-content ol,
            .story-content figure,
            .story-content pre {
              margin: 0 0 1.4em;
            }
            .story-content h1,
            .story-content h2,
            .story-content h3,
            .story-content h4 {
              color: #ffffff;
              font-family: 'Inter', system-ui, -apple-system, sans-serif;
              font-weight: 800;
              line-height: 1.25;
              margin: 2em 0 0.6em;
            }
            .story-content h2 { font-size: 1.6rem; }
            .story-content h3 { font-size: 1.3rem; }
            .story-content h4 { font-size: 1.1rem; }
            .story-content a {
              color: #fbbf24;
              text-decoration: underline;
              text-underline-offset: 3px;
            }
            .story-content a:hover { color: #fde68a; }
            .story-content strong { color: #ffffff; font-weight: 700; }
            .story-content em { font-style: italic; }
            .story-content ul,
            .story-content ol {
              padding-left: 1.5em;
            }
            .story-content li { margin: 0.3em 0; }
            .story-content blockquote {
              margin: 1.6em 0;
              padding: 0.3em 1.2em;
              border-left: 3px solid #D4AF37;
              color: #d1d5db;
              font-style: italic;
            }
            .story-content blockquote p:last-child { margin-bottom: 0; }
            .story-content img,
            .story-content figure img {
              max-width: 100%;
              height: auto;
              border-radius: 0.5rem;
              display: block;
              margin: 1.2em auto;
            }
            .story-content figcaption {
              font-size: 0.875rem;
              color: #9ca3af;
              text-align: center;
              margin-top: 0.5em;
            }
            .story-content hr {
              border: 0;
              border-top: 1px solid rgba(212, 175, 55, 0.3);
              margin: 2em 0;
            }
            .story-content pre,
            .story-content code {
              font-family: ui-monospace, 'SF Mono', Menlo, monospace;
              font-size: 0.95em;
              background: rgba(255,255,255,0.05);
              padding: 0.1em 0.35em;
              border-radius: 4px;
            }
            .story-content pre {
              padding: 1em;
              overflow-x: auto;
            }
          `}</style>
        </article>
      </div>
    );
  }

  // Archive listing view
  return (
    <div className="min-h-screen bg-liberation-black-power">
      {/* Video Hero */}
      <VideoHero
        title="ARCHIVE"
        subtitle="Know your history"
        description="270+ BLKOUT articles 2016-2024"
        videos={[
          '/videos/hero/PLATFORM HERO 1.mp4',
          '/videos/hero/PLATFORM HERO 2.mp4',
          '/videos/hero/PLATFORM HERO 3.mp4'
        ]}
        height="md"
        textColor="light"
        overlayOpacity={0.7}
        className="mb-8"
        logoSrc="/Branding and logos/blkoutlogo_wht_transparent.png"
      />

      {/* Search and Filters */}
      <section className="max-w-6xl mx-auto px-4 md:px-8 py-8">
        <div className="al-listing">
          <span className="al-listing-k">Not sure where to start?</span>
          <LeapButton variant="outline" />
        </div>
        <div className="bg-black/50 backdrop-blur-sm rounded-sharp p-6 border border-liberation-pride-purple-deep/30">
          {/* Search Bar */}
          <form onSubmit={handleSearch} className="mb-6">
            <div className="relative">
              <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search stories..."
                className="w-full pl-12 pr-4 py-3 bg-gray-900 border border-gray-700 rounded-xl text-white placeholder-gray-400 focus:border-liberation-sovereignty-gold focus:outline-none"
              />
              <button
                type="submit"
                className="absolute right-2 top-1/2 transform -translate-y-1/2 px-4 py-1.5 bg-liberation-sovereignty-gold hover:bg-liberation-sovereignty-gold/90 text-black rounded-lg font-semibold transition-colors"
              >
                Search
              </button>
            </div>
          </form>

          {/* Results Count */}
          {!loading && (
            <div className="mt-4 text-sm text-gray-400">
              Found {totalStories} {totalStories === 1 ? 'story' : 'stories'}
              {searchQuery && ` for "${searchQuery}"`}
            </div>
          )}
        </div>
      </section>

      {/* Stories Grid */}
      <main className="max-w-6xl mx-auto px-4 md:px-8 py-8">
        {loading ? (
          <div className="flex items-center justify-center py-20">
            <div className="text-center">
              <div className="w-16 h-16 border-4 border-liberation-sovereignty-gold/30 border-t-liberation-sovereignty-gold rounded-full animate-spin mx-auto mb-4"></div>
              <div className="text-liberation-sovereignty-gold font-bold">Loading stories...</div>
            </div>
          </div>
        ) : stories.length === 0 ? (
          <div className="text-center py-20">
            <BookOpen className="h-16 w-16 text-gray-400 mx-auto mb-4" />
            <h2 className="text-2xl font-bold text-white mb-2">No stories found</h2>
            <p className="text-gray-400">Try adjusting your search or filters</p>
          </div>
        ) : (
          <>
            {/* Stories Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-12">
              {stories.map((story) => (
                <article
                  key={story.id}
                  className="bg-white/5 backdrop-blur-sm rounded-sharp overflow-hidden border border-liberation-pride-purple-deep/30 hover:border-liberation-pride-purple-deep transition-all duration-300 cursor-pointer group"
                  onClick={() => loadFullStory(story.id)}
                >
                  {story.imageUrl && (
                    <div className="aspect-video overflow-hidden">
                      <img
                        src={story.imageUrl}
                        alt={story.title}
                        className="w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-300"
                      />
                    </div>
                  )}

                  <div className="p-6">
                    {story.category && (
                      <span className="inline-block px-2 py-1 bg-liberation-pride-purple-deep/20 text-liberation-pride-purple-deep rounded text-xs font-semibold mb-3">
                        {story.category}
                      </span>
                    )}

                    <h3 className="text-xl font-bold text-white mb-3 line-clamp-2 group-hover:text-liberation-pride-purple-deep transition-colors">
                      {story.title}
                    </h3>

                    <p className="text-gray-400 text-sm mb-4 line-clamp-3">
                      {story.excerpt}
                    </p>

                    <div className="flex items-center justify-between text-xs text-gray-500">
                      <div className="flex items-center gap-4">
                        {story.author && (
                          <span className="flex items-center gap-1">
                            <User className="h-3 w-3" />
                            {story.author}
                          </span>
                        )}
                        <span className="flex items-center gap-1">
                          <Calendar className="h-3 w-3" />
                          {formatDate(story.publishedAt)}
                        </span>
                      </div>
                      {story.readTime && (
                        <span className="flex items-center gap-1">
                          <Clock className="h-3 w-3" />
                          {story.readTime}
                        </span>
                      )}
                    </div>
                  </div>
                </article>
              ))}
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="flex justify-center gap-2">
                <button
                  onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
                  disabled={currentPage === 1}
                  className="px-4 py-2 bg-gray-800 text-gray-300 rounded-lg hover:bg-gray-700 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Previous
                </button>

                <div className="flex items-center gap-2">
                  {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                    const page = currentPage - 2 + i;
                    if (page < 1 || page > totalPages) return null;
                    return (
                      <button
                        key={page}
                        onClick={() => setCurrentPage(page)}
                        className={`px-3 py-2 rounded-lg font-semibold transition-colors ${
                          page === currentPage
                            ? 'bg-liberation-sovereignty-gold text-black'
                            : 'bg-gray-800 text-gray-300 hover:bg-gray-700'
                        }`}
                      >
                        {page}
                      </button>
                    );
                  })}
                </div>

                <button
                  onClick={() => setCurrentPage(Math.min(totalPages, currentPage + 1))}
                  disabled={currentPage === totalPages}
                  className="px-4 py-2 bg-gray-800 text-gray-300 rounded-lg hover:bg-gray-700 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Next
                </button>
              </div>
            )}
          </>
        )}

        {!searchQuery && Object.keys(storiesByYear).length > 0 && (
          <section className="mt-20 border-t border-liberation-pride-purple-deep/30 pt-12">
            <h2 className="text-2xl font-bold text-white mb-8">Every story, by year</h2>
            {Object.keys(storiesByYear).sort((a, b) => b.localeCompare(a)).map((year) => (
              <div key={year} className="mb-10">
                <h3 className="text-liberation-sovereignty-gold font-bold text-lg mb-3">{year}</h3>
                <ul className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-2">
                  {storiesByYear[year].map((st) =>
                    st.source === 'voices' ? (
                      <li key={st.id}>
                        <a href={`https://voices.blkoutuk.com/articles/${st.slug}`} className="text-gray-300 hover:text-liberation-sovereignty-gold">{st.title}</a>
                      </li>
                    ) : (
                      <li key={st.id}>
                        <a
                          href={`/stories/${st.slug}`}
                          onClick={(e) => { e.preventDefault(); loadFullStory(st.id); window.scrollTo(0, 0); }}
                          className="text-gray-300 hover:text-liberation-sovereignty-gold"
                        >
                          {st.title}
                        </a>
                      </li>
                    )
                  )}
                </ul>
              </div>
            ))}
          </section>
        )}
      </main>
    </div>
  );
};

export default StoryArchive;