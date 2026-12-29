import React from 'react';
import { useParams, Link, Navigate } from 'react-router-dom';
import { ArrowLeft, ArrowRight, CheckCircle2, Sparkles } from 'lucide-react';
import { LandingHeader } from './LandingHeader.js';
import { Footer } from './Footer.js';
import { SEO } from '../../components/SEO.js';
import { BLOG_POSTS, BLOG_POSTS_BY_SLUG } from '../data/blogPosts.js';

interface Props {
  forcedSlug?: string;
}

export const BlogPostPage: React.FC<Props> = ({ forcedSlug }) => {
  const params = useParams<{ slug: string }>();
  const slug = forcedSlug || params.slug || '';
  const post = BLOG_POSTS_BY_SLUG[slug];

  if (!post) {
    return <Navigate to="/blog" replace />;
  }

  const canonicalUrl = `https://www.zeperai.in/blog/${post.slug}`;
  const relatedPosts = BLOG_POSTS.filter((p) => p.slug !== post.slug).slice(0, 3);

  const articleSchema = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: post.title,
    description: post.metaDescription,
    datePublished: post.publishedAt,
    dateModified: '2026-12-29',
    mainEntityOfPage: {
      '@type': 'WebPage',
      '@id': canonicalUrl,
    },
    author: {
      '@type': 'Organization',
      name: 'ZeperAI Editorial Team',
      url: 'https://www.zeperai.in',
    },
    publisher: {
      '@type': 'Organization',
      name: 'ZeperAI Studio',
      logo: {
        '@type': 'ImageObject',
        url: 'https://www.zeperai.in/og-image.jpg',
      },
    },
    image: 'https://www.zeperai.in/og-image.jpg',
    keywords: post.targetKeywords.join(', '),
  };

  return (
    <div className="min-h-screen bg-white text-zinc-900 font-manrope flex flex-col">
      <SEO
        title={post.metaTitle}
        description={post.metaDescription}
        canonicalUrl={canonicalUrl}
        schema={articleSchema}
      />

      <LandingHeader />

      <main className="flex-1 w-full max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 pt-24 pb-20">
        <div className="mb-8">
          <Link
            to="/blog"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-stone-500 hover:text-zinc-900 transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to All Playbooks</span>
          </Link>
        </div>

        <article>
          <header className="mb-10 pb-8 border-b border-stone-200">
            <div className="flex flex-wrap items-center gap-3 text-xs font-bold uppercase tracking-wider text-stone-500 mb-4">
              <span className="px-2.5 py-1 rounded-full bg-indigo-50 text-[#4452FB] border border-indigo-100">
                {post.category}
              </span>
              <span>{post.displayDate}</span>
              <span>•</span>
              <span>{post.readTime}</span>
            </div>

            <h1 className="font-lora text-3xl sm:text-5xl font-bold text-zinc-950 tracking-tight leading-[1.15] mb-4">
              {post.title}
            </h1>

            <p className="text-base sm:text-xl text-stone-600 leading-relaxed font-normal">
              {post.excerpt}
            </p>
          </header>

          <div className="space-y-10 text-stone-700 leading-relaxed text-base">
            {post.sections.map((section) => (
              <section key={section.heading} className="space-y-4">
                <h2 className="font-lora text-2xl sm:text-3xl font-bold text-zinc-950 tracking-tight">
                  {section.heading}
                </h2>
                {section.paragraphs.map((para, pIdx) => (
                  <p key={pIdx} className="text-sm sm:text-base leading-relaxed text-stone-700">
                    {para}
                  </p>
                ))}
                {section.bullets && section.bullets.length > 0 && (
                  <ul className="space-y-2.5 pt-2 bg-stone-50 border border-stone-200 rounded-2xl p-5">
                    {section.bullets.map((bullet, bIdx) => (
                      <li key={bIdx} className="flex items-start gap-2.5 text-sm text-zinc-800">
                        <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-1" />
                        <span>{bullet}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </section>
            ))}
          </div>

          {/* Contextual Tool CTA */}
          <div className="mt-12 rounded-2xl bg-zinc-950 text-white p-7 sm:p-9 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
            <div>
              <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-emerald-400 mb-2">
                <Sparkles className="w-3.5 h-3.5" />
                <span>Recommended Free Tool</span>
              </div>
              <h3 className="font-lora text-xl sm:text-2xl font-bold mb-1">
                Ready to put this guide into action?
              </h3>
              <p className="text-xs sm:text-sm text-zinc-400">
                Test your product images or unit economics directly in your browser—100% free.
              </p>
            </div>
            <Link
              to={post.relatedToolPath}
              className="shrink-0 bg-[#4452FB] hover:bg-[#3641C9] text-white px-5 py-3 rounded-xl font-bold text-xs sm:text-sm inline-flex items-center gap-2 transition-all"
            >
              <span>{post.relatedToolLabel}</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </article>

        {/* Related Guides */}
        <section className="mt-16 pt-12 border-t border-stone-200">
          <h2 className="font-lora text-2xl font-bold text-zinc-950 mb-6">
            More D2C &amp; Marketplace Playbooks
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {relatedPosts.map((rp) => (
              <Link
                key={rp.slug}
                to={`/blog/${rp.slug}`}
                className="group rounded-2xl border border-stone-200 p-5 hover:border-zinc-900 transition-all flex flex-col justify-between"
              >
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-[#4452FB]">
                    {rp.category}
                  </span>
                  <h3 className="font-bold text-sm text-zinc-950 group-hover:text-[#4452FB] mt-1.5 mb-2 line-clamp-2">
                    {rp.title}
                  </h3>
                </div>
                <span className="text-xs font-bold text-zinc-700 mt-3 inline-flex items-center gap-1">
                  Read Guide <ArrowRight className="w-3 h-3" />
                </span>
              </Link>
            ))}
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
};

export default BlogPostPage;
