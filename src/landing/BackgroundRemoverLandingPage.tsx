import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams, Link } from 'react-router-dom';
import { LandingHeader } from './LandingHeader.js';
import { Footer } from './Footer.js';
import { SEO } from '../../components/SEO.js';
import { BackgroundRemoverProductSchema } from '../../components/StructuredData.js';
import BackgroundRemoverPro from '../../components/tools/BackgroundRemoverPro.js';
import BackgroundRemover from '../../components/tools/BackgroundRemover.js';
import { BACKGROUND_REMOVER_NICHES } from '../data/backgroundRemoverNiches.js';

interface Props {
  user: any;
  onDeductCredits?: (cost: number) => boolean;
  onRefundCredits?: (cost: number) => void;
}

export const BackgroundRemoverLandingPage: React.FC<Props> = ({ user, onDeductCredits, onRefundCredits }) => {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const initialTab = searchParams.get('tab') === 'pro' ? 'pro' : 'free';
  const [activeTab, setActiveTab] = useState<'free' | 'pro'>(initialTab);

  useEffect(() => {
    if (searchParams.get('tab') === 'pro') {
      setActiveTab('pro');
    } else {
      setActiveTab('free');
    }
  }, [searchParams]);

  const handleTabClick = (tab: 'free' | 'pro') => {
    if (tab === 'pro' && !user) {
      navigate('/login?returnTo=%2Ftools%2Fbackground-remover%3Ftab%3Dpro');
      return;
    }
    setActiveTab(tab);
    setSearchParams(tab === 'pro' ? { tab: 'pro' } : {});
  };

  const handleDeductCredits = (cost: number) => {
    if (!user) {
      navigate('/login?returnTo=%2Ftools%2Fbackground-remover%3Ftab%3Dpro');
      return false;
    }
    if (onDeductCredits) {
      return onDeductCredits(cost);
    }
    return false;
  };

  const handleRefundCredits = (cost: number) => {
    if (user && onRefundCredits) {
      onRefundCredits(cost);
    }
  };

  const scrollToTool = () => {
    const el = document.getElementById('remover-tool');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const allNiches = Object.values(BACKGROUND_REMOVER_NICHES);

  const hubFaqs = [
    {
      q: 'Is ZeperAI Free Background Remover really unlimited with no watermarks?',
      a: 'Yes. The Free Tier runs WebAssembly neural segmentation directly inside your browser, meaning zero server upload queues, zero watermarks, and unlimited transparent PNG or pure RGB (255, 255, 255) white JPEG downloads.',
    },
    {
      q: 'What is the difference between Free Browser Tier and Pro HD Tier?',
      a: 'The Free Tier runs locally on your device and handles standard e-commerce products, apparel flat-lays, and packaging in ~2 seconds. Pro Tier uses cloud-accelerated matting for ultra-dense jewellery chains, glass refractions, flying hair, and 4K commercial exports.',
    },
    {
      q: 'Does it guarantee pure RGB (255, 255, 255) white for Amazon India and Flipkart?',
      a: 'Yes. Amazon and Flipkart bots flag off-white backgrounds like RGB (252, 252, 250). Selecting the Pure White background export fills every perimeter pixel with exact Hex #FFFFFF / RGB (255, 255, 255).',
    },
    {
      q: 'How do Blinkit, Zepto, and Swiggy Instamart use transparent PNG packshots?',
      a: 'Quick-commerce dark-store apps dynamically overlay SKU cards on pastel banners and category tiles. Uploading a transparent PNG avoids ugly white rectangular boxes around pouches, cans, and bottles.',
    },
    {
      q: 'What happens to delicate edges like diamond rings, glass serums, or saree zari?',
      a: 'Sub-pixel alpha matting separates semi-transparent rims and fine metallic threads without cutting into the subject. For white or glass products, photographing against a contrasting mid-grey surface yields the sharpest rim.',
    },
    {
      q: 'How can I turn my clean cutout into a lifestyle ad creative?',
      a: 'After exporting your transparent PNG, open ZeperAI Studio with 10 free signup credits to place your product onto marble pedestals, festive sets, or AI model hands in seconds.',
    },
  ];

  const faqSchema = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: hubFaqs.map((item) => ({
      '@type': 'Question',
      name: item.q,
      acceptedAnswer: {
        '@type': 'Answer',
        text: item.a,
      },
    })),
  };

  return (
    <div className="min-h-screen bg-white text-slate-900 font-sans selection:bg-[#C8CEFE] flex flex-col">
      <SEO 
        title="Free AI Background Remover for Product Photos (RGB 255 & PNG) | ZeperAI"
        description="Remove backgrounds from e-commerce product photos in seconds inside your browser. Export transparent PNGs and Amazon/Flipkart/Blinkit compliant RGB (255, 255, 255) white packshots free."
        canonicalUrl="/tools/background-remover"
        schema={faqSchema}
      />
      <BackgroundRemoverProductSchema />
      <LandingHeader />

      {/* Hero Section with Tool */}
      <section id="remover-tool" className="relative pt-28 pb-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto w-full">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-[#4452FB]/5 blur-[120px] rounded-full pointer-events-none" />

        <div className="relative z-10 text-center max-w-4xl mx-auto">
          <h1 className="text-4xl sm:text-5xl md:text-6xl font-black text-slate-900 tracking-tight leading-[1.12] mb-5">
            Products in.<br />
            <span className="bg-gradient-to-r from-[#3641C9] to-[#4452FB] bg-clip-text text-transparent">
              Backgrounds gone.
            </span>
          </h1>
          <p className="text-lg sm:text-xl text-slate-600 max-w-2xl mx-auto font-light leading-relaxed mb-10">
            Drop a product photo and get a clean, transparent cutout in seconds.
          </p>

          <div className="bg-white rounded-2xl p-6 sm:p-8 border border-slate-200/90 shadow-xl shadow-slate-200/60 max-w-4xl mx-auto text-left">
            <div className="flex items-center justify-center space-x-2 bg-slate-100 p-1.5 rounded-xl border border-slate-200/80 w-fit mx-auto mb-8">
              <button
                onClick={() => handleTabClick('free')}
                className={`px-6 py-2.5 rounded-lg text-sm font-semibold transition-all duration-200 ${
                  activeTab === 'free'
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/50'
                }`}
              >
                Free Tier
              </button>
              <button
                onClick={() => handleTabClick('pro')}
                className={`px-6 py-2.5 rounded-lg text-sm font-semibold transition-all duration-200 flex items-center gap-2 ${
                  activeTab === 'pro'
                    ? 'bg-[#4452FB] text-white shadow-sm'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/50'
                }`}
              >
                Pro Tier
                <span
                  className={`px-1.5 py-0.5 rounded text-[10px] uppercase font-bold ${
                    activeTab === 'pro' ? 'bg-white/20 text-white' : 'bg-[#4452FB]/10 text-[#4452FB]'
                  }`}
                >
                  HD
                </span>
              </button>
            </div>

            {activeTab === 'free' ? (
              <BackgroundRemover />
            ) : (
              <BackgroundRemoverPro
                onDeductCredits={handleDeductCredits}
                onRefundCredits={handleRefundCredits}
              />
            )}
          </div>
        </div>
      </section>

      {/* Metrics Section */}
      <section className="border-y border-slate-200/80 bg-slate-50/80 py-14 px-4 sm:px-6">
        <div className="max-w-5xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-8 md:gap-6 text-center">

          {[
            { value: '<2s', label: 'Average processing time' },
            { value: '99.2%', label: 'Edge accuracy on hair & fur' },
            { value: 'HD', label: 'Full resolution export' },
            { value: '0', label: 'Signups needed for free tier' },
          ].map((stat) => (
            <div key={stat.label}>
              <div className="text-3xl md:text-4xl font-extrabold text-slate-900 mb-1">
                {stat.value}
              </div>
              <div className="text-sm text-slate-600 font-medium">{stat.label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* Process Steps Section */}
      <section className="py-20 px-4 sm:px-6 bg-white">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-14">
            <span className="text-[#3641C9] text-xs font-bold uppercase tracking-wider mb-2 block">
              Simple Workflow
            </span>
            <h2 className="text-3xl md:text-4xl font-black text-slate-900 tracking-tight">
              From photo to cutout in three steps
            </h2>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {[
              {
                step: '01',
                title: 'Drop your photo',
                desc: 'Upload any JPEG, PNG, or WEBP image — product shots, packaging, or lifestyle photos.',
              },
              {
                step: '02',
                title: 'Automatic edge detection',
                desc: 'The model isolates your subject pixel by pixel, preserving fine details like fabric textures and hair.',
              },
              {
                step: '03',
                title: 'Download transparent PNG',
                desc: 'Get an instant high-resolution transparent image ready for your website or ad campaign.',
              },
            ].map((s) => (
              <div
                key={s.step}
                className="bg-slate-50/80 border border-slate-200/90 rounded-2xl p-6 sm:p-8 hover:shadow-lg transition-all hover:-translate-y-0.5"
              >
                <div className="text-xs font-bold text-[#4452FB] bg-[#4452FB]/10 px-2.5 py-1 rounded-md w-fit mb-4">
                  {s.step}
                </div>
                <h3 className="text-lg font-bold text-slate-900 mb-2">{s.title}</h3>
                <p className="text-sm text-slate-600 leading-relaxed font-light">{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Dedicated Indian E-Commerce Marketplace Hubs */}
      <section className="py-16 px-4 sm:px-6 bg-slate-50 border-t border-slate-200/80">
        <div className="max-w-6xl mx-auto">
          <div className="text-center max-w-2xl mx-auto mb-10">
            <span className="text-xs font-bold uppercase tracking-wider text-[#4452FB] bg-[#4452FB]/10 px-3 py-1 rounded-full">
              Programmatic Hubs
            </span>
            <h2 className="text-2xl sm:text-3xl font-black text-slate-900 mt-2 mb-2">
              Indian E-Commerce Compliance Tools
            </h2>
            <p className="text-sm text-slate-600">
              Get 100% compliant pure RGB (255, 255, 255) white backgrounds and 85% frame occupancies customized for your marketplace.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              {
                title: 'Amazon India Products',
                desc: 'Strict RGB (255, 255, 255) pure white with 85% zoom frame filling.',
                slug: 'amazon-india-products',
                tag: 'Amazon Seller',
              },
              {
                title: 'Blinkit & Zepto Packshots',
                desc: 'Instant transparent PNGs for quick commerce FMCG dark stores.',
                slug: 'blinkit-zepto-products',
                tag: 'Quick Commerce',
              },
              {
                title: 'Flipkart & Meesho Sellers',
                desc: 'Pass automated image QC without shadow spill rejections.',
                slug: 'flipkart-meesho-sellers',
                tag: 'Flipkart QC',
              },
              {
                title: 'Jewellery & Watches',
                desc: 'Sub-pixel micro edge matting for chains, gold, and diamonds.',
                slug: 'jewellery-and-diamonds',
                tag: 'High Precision',
              },
              {
                title: 'Sarees & Ethnic Wear',
                desc: 'Retain delicate zari embroidery, borders, and silk sheen.',
                slug: 'sarees-and-ethnic-wear',
                tag: 'Apparel',
              },
              {
                title: 'Cosmetics & Skincare',
                desc: 'Preserve glass refractions, dropper pipettes, and label contrast.',
                slug: 'cosmetics-and-skincare',
                tag: 'Nykaa Ready',
              },
              {
                title: 'Footwear & Sneakers',
                desc: 'Clean rubber soles, tread lugs, and loose laces cleanly.',
                slug: 'footwear-and-sneakers',
                tag: 'Footwear',
              },
              {
                title: 'Handicrafts & Decor',
                desc: 'Amazon Karigar ready cutouts for brass diyas and wood carvings.',
                slug: 'home-decor-and-handicrafts',
                tag: 'Karigar',
              },
            ].map((n) => (
              <Link
                key={n.slug}
                to={`/tools/remove-background-for-${n.slug}`}
                className="group bg-white p-5 rounded-2xl border border-slate-200/90 hover:border-[#4452FB] shadow-xs hover:shadow-md transition-all flex flex-col justify-between"
              >
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 bg-slate-100 px-2 py-0.5 rounded-md">
                    {n.tag}
                  </span>
                  <h3 className="text-base font-bold text-slate-900 group-hover:text-[#4452FB] transition-colors mt-2 mb-1">
                    {n.title}
                  </h3>
                  <p className="text-xs text-slate-500 leading-relaxed">
                    {n.desc}
                  </p>
                </div>
                <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs font-semibold text-[#4452FB]">
                  <span>Open Tool</span>
                  <span>→</span>
                </div>
              </Link>
            ))}
          </div>

          {/* Complete 51-Category Canonical Directory */}
          <div className="mt-12 bg-white rounded-2xl border border-slate-200 p-6 sm:p-8">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-5 pb-4 border-b border-slate-100">
              <div>
                <h3 className="text-lg font-bold text-slate-900">
                  All {allNiches.length} Category-Specific Background Removers
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Explore dedicated marketplace compliance checklists and cutout presets for every Indian e-commerce SKU type.
                </p>
              </div>
              <Link to="/tools" className="text-xs font-bold text-[#4452FB] hover:underline shrink-0">
                Browse All Calculators &amp; Tools →
              </Link>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-2.5">
              {allNiches.map((item) => (
                <Link
                  key={item.slug}
                  to={`/tools/remove-background-for-${item.slug}`}
                  className="text-xs font-medium text-slate-700 hover:text-[#4452FB] hover:bg-slate-50 px-3 py-2 rounded-lg border border-slate-100 transition-colors truncate"
                >
                  {item.shortTitle}
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 2026 Marketplace Spec Comparison Table & Seller Guide */}
      <section className="py-16 px-4 sm:px-6 bg-white border-t border-slate-200/80">
        <div className="max-w-6xl mx-auto space-y-12">
          <div className="text-center max-w-2xl mx-auto">
            <span className="text-[#3641C9] text-xs font-bold uppercase tracking-wider mb-2 block">
              2026 Compliance Reference
            </span>
            <h2 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
              Indian Marketplace Main-Image Specifications
            </h2>
            <p className="text-sm text-slate-600 mt-2">
              Use the right background standard, pixel resolution, and aspect ratio before uploading to Seller Central or dark-store portals.
            </p>
          </div>

          <div className="overflow-x-auto rounded-2xl border border-slate-200">
            <table className="w-full text-left border-collapse text-xs sm:text-sm">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-slate-700">
                  <th className="py-3.5 px-4 font-bold">Marketplace</th>
                  <th className="py-3.5 px-4 font-bold">Recommended Size</th>
                  <th className="py-3.5 px-4 font-bold">Aspect Ratio</th>
                  <th className="py-3.5 px-4 font-bold">Background Rule</th>
                  <th className="py-3.5 px-4 font-bold">Frame Fill</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-600">
                <tr>
                  <td className="py-3.5 px-4 font-bold text-slate-900">Amazon India</td>
                  <td className="py-3.5 px-4">2000 x 2000 px (min 1000 px)</td>
                  <td className="py-3.5 px-4">1:1 Square</td>
                  <td className="py-3.5 px-4">Pure White RGB (255, 255, 255)</td>
                  <td className="py-3.5 px-4">85%+</td>
                </tr>
                <tr>
                  <td className="py-3.5 px-4 font-bold text-slate-900">Blinkit / Zepto / Instamart</td>
                  <td className="py-3.5 px-4">1000 x 1000 px – 1200 x 1200 px</td>
                  <td className="py-3.5 px-4">1:1 Square</td>
                  <td className="py-3.5 px-4">Transparent PNG or RGB (255, 255, 255)</td>
                  <td className="py-3.5 px-4">80% – 90%</td>
                </tr>
                <tr>
                  <td className="py-3.5 px-4 font-bold text-slate-900">Flipkart &amp; Meesho</td>
                  <td className="py-3.5 px-4">1200 x 1200 px (min 500 px)</td>
                  <td className="py-3.5 px-4">1:1 (3:4 for Apparel)</td>
                  <td className="py-3.5 px-4">Pure White #FFFFFF Hero</td>
                  <td className="py-3.5 px-4">80%+</td>
                </tr>
                <tr>
                  <td className="py-3.5 px-4 font-bold text-slate-900">Myntra &amp; Ajio</td>
                  <td className="py-3.5 px-4">1080 x 1440 px / 1440 x 1920 px</td>
                  <td className="py-3.5 px-4">3:4 Portrait</td>
                  <td className="py-3.5 px-4">Light Studio Grey #F4F4F4 or White</td>
                  <td className="py-3.5 px-4">85% height</td>
                </tr>
                <tr>
                  <td className="py-3.5 px-4 font-bold text-slate-900">Shopify D2C &amp; Meta Ads</td>
                  <td className="py-3.5 px-4">1080 x 1350 px / 2000 x 2000 px</td>
                  <td className="py-3.5 px-4">4:5 or 1:1</td>
                  <td className="py-3.5 px-4">Transparent PNG for studio staging</td>
                  <td className="py-3.5 px-4">Contextual</td>
                </tr>
              </tbody>
            </table>
          </div>

          <div className="grid md:grid-cols-2 gap-6">
            <div className="p-6 rounded-2xl bg-slate-50 border border-slate-200">
              <h3 className="text-lg font-bold text-slate-900 mb-2">Free In-Browser WebAssembly Tier</h3>
              <p className="text-sm text-slate-600 leading-relaxed mb-3">
                Runs privately on your own device without uploading proprietary prototype or unreleased SKU images to external queues. Ideal for daily catalog cleaning, FMCG pouches, boxes, footwear, and smartphone shots.
              </p>
              <ul className="text-xs text-slate-700 space-y-1.5 font-medium">
                <li>• Zero signup, zero credits, zero watermarks</li>
                <li>• Instant Transparent PNG &amp; Pure White RGB (255, 255, 255)</li>
                <li>• Works offline once cached in browser</li>
              </ul>
            </div>
            <div className="p-6 rounded-2xl bg-indigo-50/60 border border-indigo-200">
              <h3 className="text-lg font-bold text-slate-900 mb-2">Pro HD Tier &amp; AI Studio Staging</h3>
              <p className="text-sm text-slate-600 leading-relaxed mb-3">
                Built for tough translucent glass serum bottles, diamond pavé jewellery chains, wispy model hair, and converting clean cutouts into lifestyle Meta &amp; A+ campaign visuals.
              </p>
              <ul className="text-xs text-slate-700 space-y-1.5 font-medium">
                <li>• Cloud-accelerated sub-pixel matting for glass &amp; micro-chains</li>
                <li>• 1-Click AI lifestyle backgrounds, podiums &amp; model hands</li>
                <li>• Read our <Link to="/blog/amazon-india-main-image-guidelines-2026-rgb-255-rule" className="text-[#4452FB] underline font-bold">2026 Amazon Image Compliance Guide</Link></li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ Accordion */}
      <section className="py-16 px-4 sm:px-6 bg-slate-50 border-t border-slate-200/80">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-10">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500">FAQ</span>
            <h2 className="text-2xl sm:text-3xl font-black text-slate-900 mt-1">
              Background Remover Questions &amp; Marketplace Tips
            </h2>
          </div>
          <div className="space-y-3">
            {hubFaqs.map((faq, idx) => (
              <div key={faq.q} className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
                <button
                  onClick={() => setOpenFaq(openFaq === idx ? null : idx)}
                  className="w-full px-5 py-4 text-left flex items-center justify-between gap-4 font-bold text-sm sm:text-base text-slate-900 cursor-pointer"
                >
                  <span>{faq.q}</span>
                  <span className="text-slate-400 text-lg shrink-0">{openFaq === idx ? '−' : '+'}</span>
                </button>
                {openFaq === idx && (
                  <div className="px-5 pb-4 text-xs sm:text-sm text-slate-600 leading-relaxed border-t border-slate-100 pt-3">
                    {faq.a}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Call To Action Banner */}
      <section className="px-4 sm:px-6 pb-20 bg-white">
        <div className="max-w-5xl mx-auto rounded-3xl bg-gradient-to-r from-[#1E293B] to-[#0F172A] text-white p-10 sm:p-14 text-center relative overflow-hidden shadow-2xl">
          <div className="relative z-10">
            <h2 className="text-3xl md:text-4xl font-black mb-4 tracking-tight">
              Get your first cutout in seconds
            </h2>
            <p className="text-slate-300 mb-8 max-w-lg mx-auto text-base sm:text-lg font-light leading-relaxed">
              No credit card needed for the free tier. Drop an image above to get a clean transparent background right now.
            </p>
            <button
              onClick={scrollToTool}
              className="bg-[#4452FB] hover:bg-[#3641C9] text-white font-bold px-8 py-3.5 rounded-xl transition-all shadow-lg shadow-[#4452FB]/30 text-base"
            >
              Remove background now
            </button>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default BackgroundRemoverLandingPage;


