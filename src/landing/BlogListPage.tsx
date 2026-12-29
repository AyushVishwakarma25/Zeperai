import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, BookOpen, Sparkles } from 'lucide-react';
import { LandingHeader } from './LandingHeader.js';
import { Footer } from './Footer.js';
import { SEO } from '../../components/SEO.js';
import { BLOG_POSTS, BlogPost } from '../data/blogPosts.js';

const CATEGORIES: Array<'All' | BlogPost['category']> = [
  'All',
  'Marketplace Compliance',
  'Quick Commerce',
  'D2C Unit Economics',
  'Performance Marketing',
  'AI Product Studio',
];

export const BlogListPage: React.FC = () => {
  const [selectedCategory, setSelectedCategory] = useState<'All' | BlogPost['category']>('All');

  const filteredPosts =
    selectedCategory === 'All'
      ? BLOG_POSTS
      : BLOG_POSTS.filter((p) => p.category === selectedCategory);

  const blogSchema = {
    '@context': 'https://schema.org',
    '@type': 'Blog',
    name: 'ZeperAI D2C & E-Commerce Growth Blog',
    description:
      'Playbooks on Amazon India & Flipkart image compliance, Blinkit/Zepto quick-commerce margins, Meta creative velocity, and AI product photography.',
    url: 'https://www.zeperai.in/blog',
    blogPost: BLOG_POSTS.map((post) => ({
      '@type': 'BlogPosting',
      headline: post.title,
      description: post.metaDescription,
      datePublished: post.publishedAt,
      url: `https://www.zeperai.in/blog/${post.slug}`,
    })),
  };

  return (
    <div className="min-h-screen bg-white text-zinc-900 font-manrope flex flex-col">
      <SEO
        title="ZeperAI Blog | Indian D2C Growth, Marketplace Image Guides & ROAS Playbooks"
        description="Actionable guides on Amazon India RGB 255 image rules, Blinkit/Zepto margins, COD & RTO break-even ROAS math, and AI product photography."
        canonicalUrl="/blog"
        schema={blogSchema}
      />

      <LandingHeader />

      <main className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-24 pb-20">
        <div className="text-center max-w-3xl mx-auto mb-12">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-stone-100 text-zinc-900 border border-stone-200 text-xs font-bold uppercase tracking-wider mb-4">
            <BookOpen className="w-3.5 h-3.5 text-[#4452FB]" />
            <span>ZeperAI Playbooks &amp; Guides</span>
          </div>
          <h1 className="font-lora text-4xl sm:text-5xl font-bold text-zinc-950 tracking-tight leading-tight mb-4">
            D2C Growth, Marketplace QC &amp; AI Creative Playbooks
          </h1>
          <p className="text-base sm:text-lg text-stone-600 leading-relaxed">
            Field-tested guides for Indian e-commerce founders, catalog managers, and performance media buyers.
          </p>
        </div>

        {/* Category Filters */}
        <div className="flex flex-wrap items-center justify-center gap-2 mb-12">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-4 py-2 rounded-full text-xs font-bold transition-all cursor-pointer border ${
                selectedCategory === cat
                  ? 'bg-zinc-950 text-white border-zinc-950'
                  : 'bg-stone-50 text-stone-700 border-stone-200 hover:border-zinc-400'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Articles Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-16">
          {filteredPosts.map((post) => (
            <article
              key={post.slug}
              className="group rounded-2xl border border-stone-200 bg-white p-6 flex flex-col justify-between hover:border-zinc-900 hover:shadow-md transition-all"
            >
              <div>
                <div className="flex items-center justify-between gap-2 text-[11px] font-bold uppercase tracking-wider text-stone-500 mb-3">
                  <span className="text-[#4452FB]">{post.category}</span>
                  <span>{post.readTime}</span>
                </div>
                <h2 className="font-lora text-xl font-bold text-zinc-950 group-hover:text-[#4452FB] transition-colors leading-snug mb-3">
                  <Link to={`/blog/${post.slug}`}>{post.title}</Link>
                </h2>
                <p className="text-sm text-stone-600 leading-relaxed mb-5">
                  {post.excerpt}
                </p>
              </div>

              <div className="pt-4 border-t border-stone-100 flex items-center justify-between">
                <span className="text-[11px] font-semibold text-stone-400">{post.displayDate}</span>
                <Link
                  to={`/blog/${post.slug}`}
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-zinc-900 group-hover:text-[#4452FB]"
                >
                  <span>Read Guide</span>
                  <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                </Link>
              </div>
            </article>
          ))}
        </div>

        {/* Free Tools Banner */}
        <section className="rounded-3xl bg-zinc-950 text-white p-8 sm:p-10 flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-emerald-400 mb-2">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Free Seller Utilities</span>
            </div>
            <h2 className="font-lora text-2xl sm:text-3xl font-bold mb-2">
              Apply these playbooks with ZeperAI’s Free Tools
            </h2>
            <p className="text-sm text-zinc-400">
              Clean Amazon &amp; Blinkit packshots in 2 seconds or model your exact COD/RTO break-even ROAS—no signup required.
            </p>
          </div>
          <Link
            to="/tools"
            className="shrink-0 bg-[#4452FB] hover:bg-[#3641C9] text-white px-6 py-3.5 rounded-xl font-bold text-sm transition-all inline-flex items-center gap-2"
          >
            <span>Explore Free Tools</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </section>
      </main>

      <Footer />
    </div>
  );
};

export default BlogListPage;
