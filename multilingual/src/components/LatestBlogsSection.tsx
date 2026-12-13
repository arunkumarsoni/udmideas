import React from 'react';
import { ArrowRight, Calendar, Clock } from 'lucide-react';
import { BLOG_POSTS } from '../data/contentData';
import { BlogPost } from '../types';

interface LatestBlogsSectionProps {
  onOpenBlogReader: (blog: BlogPost) => void;
  onOpenBlogPage: () => void;
  onNavigate?: (path: string) => void;
}

export const LatestBlogsSection: React.FC<LatestBlogsSectionProps> = ({
  onOpenBlogReader,
  onOpenBlogPage,
  onNavigate
}) => {
  const latestBlogs = BLOG_POSTS.slice(0, 4);

  const handleBlogClick = (e: React.MouseEvent<HTMLAnchorElement>, blog: BlogPost) => {
    if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey && e.button === 0) {
      e.preventDefault();
      if (onNavigate) {
        onNavigate(blog.customUrl || `/blog/${blog.slug}/`);
      } else {
        onOpenBlogReader(blog);
      }
    }
  };

  const handleAllBlogsClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey && e.button === 0) {
      e.preventDefault();
      if (onNavigate) {
        onNavigate('/blog/');
      } else {
        onOpenBlogPage();
      }
    }
  };

  return (
    <section id="latest-blogs" className="py-20 lg:py-24 bg-[#F8FAFC] border-b border-[#E2E8F0]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header Row */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12 text-left">
          <div className="max-w-2xl">
            <div className="text-[12px] sm:text-[13px] font-semibold text-[#1D4ED8] uppercase tracking-[0.08em] mb-2">
              – ENGINEERING &amp; MARKETING INSIGHTS
            </div>
            <h2 className="text-[28px] sm:text-[34px] lg:text-[38px] font-bold text-[#0F172A] leading-[1.2] tracking-tight text-balance">
              Latest Articles from the UDMIDEAS Knowledge Base.
            </h2>
            <p className="mt-3 text-base text-[#475569] leading-[1.65]">
              Actionable guides on SEO vs. Google Ads ROI, website redesign migrations, AI search (AEO &amp; GEO), and custom multilingual engineering.
            </p>
          </div>

          <a
            href="/blog/"
            onClick={handleAllBlogsClick}
            className="group inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-white hover:bg-[#F8FAFC] border border-[#E2E8F0] hover:border-[#1D4ED8]/40 text-xs sm:text-sm font-semibold text-[#0F172A] shadow-xs transition-all self-start md:self-auto shrink-0"
          >
            <span>Browse All Articles</span>
            <ArrowRight className="w-4 h-4 text-[#1D4ED8] group-hover:translate-x-0.5 transition-transform" />
          </a>
        </div>

        {/* 4-Column Light Card Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {latestBlogs.map((blog) => {
            const href = blog.customUrl || `/blog/${blog.slug}/`;
            return (
              <article
                key={blog.id}
                className="bg-white rounded-xl border border-[#E2E8F0] p-6 flex flex-col justify-between transition-all duration-300 hover:-translate-y-1 hover:border-[#1D4ED8]/35 hover:shadow-lg text-left group"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 text-xs text-[#64748B] mb-3.5 pb-3 border-b border-[#E2E8F0]">
                    <span className="font-bold text-[#1D4ED8] text-[11px] truncate max-w-[130px]">
                      {blog.category}
                    </span>
                    <span className="font-mono text-[11px] inline-flex items-center gap-1 shrink-0">
                      <Clock className="w-3 h-3 text-[#64748B]" />
                      {blog.readTime}
                    </span>
                  </div>

                  <h3 className="text-base font-bold text-[#0F172A] group-hover:text-[#1D4ED8] transition-colors mb-2.5 line-clamp-3 leading-snug">
                    <a
                      href={href}
                      onClick={(e) => handleBlogClick(e, blog)}
                      className="focus-visible:outline-none focus-visible:underline"
                    >
                      {blog.title}
                    </a>
                  </h3>

                  <p className="text-sm text-[#475569] leading-relaxed line-clamp-3 mb-4">
                    {blog.excerpt}
                  </p>

                  <div className="text-[11px] text-[#64748B] mb-4 flex items-center justify-between gap-2">
                    <span className="truncate font-medium text-[#334155]">{blog.author}</span>
                    <span className="font-mono text-[10px] inline-flex items-center gap-1 shrink-0">
                      <Calendar className="w-3 h-3" />
                      {blog.date}
                    </span>
                  </div>
                </div>

                <div className="pt-3.5 border-t border-[#E2E8F0]">
                  <a
                    href={href}
                    onClick={(e) => handleBlogClick(e, blog)}
                    className="group/link w-full inline-flex items-center justify-between py-2.5 px-3.5 rounded-lg text-xs font-bold text-[#1D4ED8] bg-[#F8FAFC] hover:bg-[#1D4ED8] hover:text-white border border-[#E2E8F0] hover:border-[#1D4ED8] transition-all duration-200"
                  >
                    <span>Read Article</span>
                    <ArrowRight className="w-3.5 h-3.5 group-hover/link:translate-x-1 transition-transform duration-200" />
                  </a>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
};
