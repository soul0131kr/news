import { useEffect, useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  RefreshCw,
  Search,
  ExternalLink,
  ChevronRight,
  TrendingUp,
  Globe,
  Database
} from 'lucide-react';
import { fetchNews, NewsArticle } from './services/newsService';

export default function App() {
  const [articles, setArticles] = useState<NewsArticle[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState('');

  const loadData = async () => {
    setLoading(true);
    try {
      const data = await fetchNews();
      setArticles(data);
    } catch (err) {
      console.error('Failed to load news');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const categories = ['All', 'Korea', 'World', 'Tech', 'Business', 'Entertainment', 'Sports'];

  const filteredArticles = useMemo(() => {
    return articles.filter(article => {
      const matchesFilter = filter === 'All' || article.category === filter;
      const matchesSearch = article.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
                            article.summary.toLowerCase().includes(searchQuery.toLowerCase());
      return matchesFilter && matchesSearch;
    });
  }, [articles, filter, searchQuery]);

  return (
    <div className="h-screen flex flex-col font-sans overflow-hidden">
      {/* Header */}
      <header className="h-20 border-b-2 border-ink flex items-center justify-between px-6 shrink-0 bg-bg">
        <div className="brand-text">NEWS:CENTRAL</div>
        
        <div className="ticker-text hidden md:flex">
          <div className="flex items-center gap-1.5 uppercase">
            LIVE FEED: <span className="text-accent font-bold">ACTIVE</span>
          </div>
          <div className="flex items-center gap-1.5 uppercase">
            ITEMS TRACKED: <span className="text-accent font-bold">{articles.length}</span>
          </div>
          <div className="flex items-center gap-1.5 uppercase">
            REGION: <span className="text-accent font-bold">GLOBAL + KOR</span>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-ink/40 w-3.5 h-3.5" />
            <input 
              type="text" 
              placeholder="QUICK SEARCH..." 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-9 pr-4 py-1.5 bg-transparent border border-ink/20 rounded-sm text-[11px] font-mono focus:outline-none focus:border-ink w-48 uppercase"
            />
          </div>
          <button 
            onClick={loadData}
            disabled={loading}
            className="p-1.5 hover:bg-ink hover:text-bg transition-colors disabled:opacity-50 border border-ink"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </header>

      <div className="layout-grid">
        {/* Sidebar */}
        <aside className="sidebar-border bg-bg">
          <div className="nav-group">
            <h3 className="nav-label">Categories</h3>
            <div className="flex flex-col">
              {categories.map((cat) => (
                <div 
                  key={cat}
                  onClick={() => setFilter(cat)}
                  className={`nav-link ${filter === cat ? 'nav-link-active' : ''}`}
                >
                  {cat === 'All' ? 'All Trending' : cat}
                  <span className="text-[10px] opacity-60 font-mono">
                    ({articles.filter(a => cat === 'All' || a.category === cat).length})
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="nav-group">
            <h3 className="nav-label">Minimum Threshold</h3>
            <div className="nav-link">
              100K+ Views <span className="text-accent">●</span>
            </div>
          </div>

          <div className="mt-auto space-y-4">
             <div className="p-4 border border-ink/20 rounded-sm bg-ink/5">
                <p className="text-[10px] font-mono uppercase tracking-widest mb-2 opacity-60">Status Ops</p>
                <div className="flex flex-col gap-2">
                   <div className="flex items-center justify-between">
                      <span className="font-mono text-[11px]">LATENCY</span>
                      <span className="text-accent font-bold">0.12ms</span>
                   </div>
                   <div className="flex items-center justify-between">
                      <span className="font-mono text-[11px]">GEMINI 3.0</span>
                      <span className="text-accent font-bold">ACTIVE</span>
                   </div>
                </div>
             </div>
          </div>
        </aside>

        {/* Main Content Area */}
        <main className="flex flex-col overflow-hidden bg-bg">
          <div className="data-table-header shrink-0">
            <div>RANK</div>
            <div>STORY HEADLINE</div>
            <div>REGION</div>
            <div className="text-right">VIEWS (EST)</div>
            <div className="text-right">TIME</div>
          </div>

          <div className="flex-1 overflow-y-auto custom-scrollbar">
            {loading ? (
              <div className="h-full flex flex-col items-center justify-center gap-3">
                <RefreshCw className="w-8 h-8 animate-spin opacity-20" />
                <p className="font-mono text-[11px] uppercase tracking-widest animate-pulse">Analyzing Global Streams...</p>
              </div>
            ) : (
              <AnimatePresence>
                {filteredArticles.map((article, idx) => (
                  <motion.div
                    key={`${article.url}-${idx}`}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: idx * 0.01, duration: 0.2 }}
                    onClick={() => window.open(article.url, '_blank')}
                    className="data-row-layout group"
                  >
                    <div className="font-mono opacity-50">{(idx + 1).toString().padStart(3, '0')}</div>
                    <div className="pr-10">
                      <div className="font-bold flex items-center gap-2 truncate">
                        {article.title}
                        <ChevronRight className="w-3 h-3 opacity-0 group-hover:opacity-100 transition-opacity" />
                      </div>
                      <div className="text-[11px] opacity-60 truncate font-mono">
                        {article.summary}
                      </div>
                    </div>
                    <div className="region-box">
                      {article.category === 'Korea' ? 'KOREA' : 'GLOBAL'}
                    </div>
                    <div className="accent-metric">
                      {article.viewCount}
                    </div>
                    <div className="mono-metric uppercase">
                      {article.publishedAt}
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>
            )}
            
            {!loading && filteredArticles.length === 0 && (
              <div className="p-10 text-center opacity-40 font-mono text-[11px] uppercase tracking-widest">
                NO DATA MATCHED SEARCH PARAMETERS
              </div>
            )}
          </div>
        </main>
      </div>

      {/* Footer */}
      <footer className="footer-bar shrink-0">
        <div>SHOWING {filteredArticles.length} OF {articles.length} HIGH-TRAFFIC ARTICLES</div>
        <div className="hidden md:block">REFRESHING EVERY 05:00</div>
        <div className="uppercase">SYSTEM STATUS: <span className="text-green-400">OPTIMAL</span> // {new Date().toLocaleDateString('ko-KR')}</div>
      </footer>
    </div>
  );
}
