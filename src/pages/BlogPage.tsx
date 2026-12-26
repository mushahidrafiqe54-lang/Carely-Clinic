import { useState } from 'react';
import { ArrowRight, CheckCircle2, Clock, X } from 'lucide-react';
import { useClinicData } from '../context/ClinicDataContext';
import { SafeImage } from '../components/SafeImage';
import type { BlogArticle, PageId } from '../types';

interface BlogPageProps {
  onNavigate: (page: PageId, options?: { doctorId?: string; serviceId?: string }) => void;
}

const BLOG_CATEGORIES: ('All' | BlogArticle['category'])[] = [
  'All',
  'Health Tips',
  'Common Diseases',
  'Health Awareness',
  'Medical Articles',
];

export function BlogPage({ onNavigate }: BlogPageProps) {
  const { blogArticles } = useClinicData();
  const BLOG_ARTICLES = blogArticles.filter((a) => !a.hidden);
  const [category, setCategory] = useState<'All' | BlogArticle['category']>('All');
  const [activeArticle, setActiveArticle] = useState<BlogArticle | null>(null);

  const filtered =
    category === 'All'
      ? BLOG_ARTICLES
      : BLOG_ARTICLES.filter((a) => a.category === category);

  return (
    <div className="py-12 lg:py-16">
      <div className="max-w-[1320px] mx-auto px-4 sm:px-8">
        {/* Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 sm:gap-8 mb-10 sm:mb-12">
          <div className="max-w-2xl">
            <p className="text-[13px] font-semibold text-[#6F8877] mb-2.5">
              Health Blog
            </p>
            <h1 className="text-[clamp(2rem,4vw,3.4rem)] font-bold leading-[1.06] tracking-[-0.035em] text-[#0F1813] text-balance mb-4">
              Clear medical guidance for <span className="text-[#8FA897]">everyday</span> life
            </h1>
            <p className="text-[15.5px] sm:text-[16px] leading-[1.65] text-[#526158]">
              Practical health tips, disease awareness, and physician-written articles to help your family make informed choices.
            </p>
          </div>

          <div
            className="flex flex-wrap items-center gap-1.5 p-1.5 rounded-2xl bg-[#E8EFE9] w-full lg:w-auto self-start lg:self-auto"
            role="tablist"
            aria-label="Filter blog categories"
          >
            {BLOG_CATEGORIES.map((cat) => {
              const active = cat === category;
              return (
                <button
                  key={cat}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setCategory(cat)}
                  className={`px-3 sm:px-3.5 py-2 rounded-xl text-[12.5px] sm:text-[13px] font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#1D3729] text-white'
                      : 'text-[#4C5C52] hover:text-[#1D3729]'
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>
        </div>

        {/* Articles Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-7">
          {filtered.map((article) => (
            <article
              key={article.id}
              onClick={() => setActiveArticle(article)}
              className="group flex flex-col bg-white rounded-[30px] border border-[#E2E8E3] overflow-hidden cursor-pointer transition-all duration-200 hover:-translate-y-1 hover:shadow-[0_22px_48px_-24px_rgba(21,39,29,0.16)]"
            >
              <div className="aspect-[16/9] bg-[#E3ECE5] overflow-hidden">
                <SafeImage
                  src={article.image}
                  alt={article.title}
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                  fallbackTitle={article.category}
                />
              </div>

              <div className="p-5 sm:p-7 flex flex-col flex-1">
                <div className="flex flex-wrap items-center gap-2 text-[12.5px] text-[#6F7D74] mb-3">
                  <span className="font-semibold text-[#1D3729]">{article.category}</span>
                  <span aria-hidden="true">·</span>
                  <span>{article.date}</span>
                  <span aria-hidden="true">·</span>
                  <span className="inline-flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5" />
                    {article.readTime}
                  </span>
                </div>

                <h2 className="text-[20px] sm:text-[22px] font-bold leading-[1.24] tracking-[-0.02em] text-[#0F1813] group-hover:text-[#1D3729] transition-colors mb-3">
                  {article.title}
                </h2>
                <p className="text-[14.5px] leading-[1.65] text-[#526158] flex-1 mb-6">
                  {article.excerpt}
                </p>

                <div className="flex items-center justify-between gap-2 pt-4 border-t border-[#EDF1EE]">
                  <div className="min-w-0">
                    <p className="text-[13.5px] font-bold text-[#0F1813] truncate">{article.author}</p>
                    <p className="text-[12px] text-[#6F7D74] truncate">{article.authorRole}</p>
                  </div>
                  <span className="inline-flex items-center gap-1.5 text-[13.5px] font-semibold text-[#1D3729] shrink-0">
                    Read Article
                    <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
                  </span>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>

      {/* Article Reader Modal */}
      {activeArticle && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0F1813]/70 backdrop-blur-sm p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="article-modal-title"
          onClick={() => setActiveArticle(null)}
        >
          <div
            className="bg-[#FBFDF9] rounded-[30px] max-w-3xl w-full max-h-[90vh] overflow-y-auto shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="relative aspect-[16/8.5] bg-[#E3ECE5]">
              <SafeImage
                src={activeArticle.image}
                alt={activeArticle.title}
                className="w-full h-full object-cover"
              />
              <button
                type="button"
                onClick={() => setActiveArticle(null)}
                className="absolute top-4 right-4 w-10 h-10 rounded-full bg-white/95 text-[#1D3729] flex items-center justify-center shadow-md cursor-pointer"
                aria-label="Close article"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-5 sm:p-10">
              <div className="flex flex-wrap items-center gap-2 text-[13px] text-[#6F7D74] mb-3">
                <span className="font-semibold text-[#1D3729]">{activeArticle.category}</span>
                <span aria-hidden="true">·</span>
                <span>{activeArticle.date}</span>
                <span aria-hidden="true">·</span>
                <span>{activeArticle.readTime}</span>
              </div>

              <h2
                id="article-modal-title"
                className="text-[clamp(1.45rem,2.8vw,2.2rem)] font-bold leading-[1.18] tracking-[-0.025em] text-[#0F1813] mb-3"
              >
                {activeArticle.title}
              </h2>
              <p className="text-[14px] text-[#526158] pb-5 sm:pb-6 border-b border-[#DCE3DD] mb-5 sm:mb-6">
                Written by <span className="font-semibold text-[#0F1813]">{activeArticle.author}</span> · {activeArticle.authorRole}
              </p>

              <div className="space-y-4 text-[15px] sm:text-[15.5px] leading-[1.75] text-[#35443B] mb-7 sm:mb-8">
                {activeArticle.content.map((para, i) => (
                  <p key={i}>{para}</p>
                ))}
              </div>

              <div className="rounded-[22px] bg-[#E3ECE5] p-5 sm:p-6 mb-7 sm:mb-8">
                <h3 className="text-[15px] font-bold text-[#1D3729] mb-3">
                  Key Takeaways
                </h3>
                <ul className="space-y-2.5">
                  {activeArticle.takeaways.map((tip) => (
                    <li
                      key={tip}
                      className="flex items-start gap-2.5 text-[14px] text-[#283B2F]"
                    >
                      <CheckCircle2 className="w-4 h-4 text-[#1D3729] shrink-0 mt-0.5" />
                      <span>{tip}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-3 border-t border-[#DCE3DD]">
                <p className="text-[13.5px] text-[#526158]">
                  Have questions about this topic? Speak directly with Dr. Saleem Tabani’s team.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setActiveArticle(null);
                    onNavigate('appointments');
                  }}
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full bg-[#1D3729] text-white text-[13.5px] font-semibold cursor-pointer whitespace-nowrap"
                >
                  <span>Book Consultation</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
