export interface BlogSection {
  heading: string;
  paragraphs: string[];
  bullets?: string[];
}

export interface BlogPost {
  slug: string;
  title: string;
  metaTitle: string;
  metaDescription: string;
  category: 'Marketplace Compliance' | 'Quick Commerce' | 'D2C Unit Economics' | 'Performance Marketing' | 'AI Product Studio';
  publishedAt: string;
  displayDate: string;
  readTime: string;
  excerpt: string;
  targetKeywords: string[];
  relatedToolPath: string;
  relatedToolLabel: string;
  sections: BlogSection[];
}

export const BLOG_POSTS: BlogPost[] = [
  {
    slug: 'amazon-india-main-image-guidelines-2026-rgb-255-rule',
    title: 'Amazon India Main Image Guidelines 2026: RGB (255, 255, 255) & 85% Rule Explained',
    metaTitle: 'Amazon India Main Image Guidelines 2026: RGB 255 & 85% Rule | ZeperAI Blog',
    metaDescription:
      'Avoid Amazon India ASIN image suppression in 2026. Learn exact RGB (255, 255, 255) white background specs, 85% frame fill rules, zoom minimums, and instant fixes.',
    category: 'Marketplace Compliance',
    publishedAt: '2026-12-18',
    displayDate: 'DEC 18, 2026',
    readTime: '6 MIN READ',
    excerpt:
      'Why Seller Central bots suppress off-white packshots—and how to hit exact Hex #FFFFFF perimeter pixels and 85% frame fill without hiring a retoucher.',
    targetKeywords: [
      'Amazon India image guidelines 2026',
      'Amazon RGB 255 255 255 white background',
      'Amazon main image 85 percent rule',
      'fix Amazon listing image suppression',
    ],
    relatedToolPath: '/tools/remove-background-for-amazon-india-products',
    relatedToolLabel: 'Open Free Amazon India White Background Maker',
    sections: [
      {
        heading: 'Why Amazon Suppresses "Almost White" Studio Photos',
        paragraphs: [
          'If you shoot products inside a tabletop LED light-box or on white chart paper, the raw JPEG almost never reaches true pure white. Camera auto-exposure meters white paper down to RGB (238, 238, 235) or RGB (250, 249, 246). To the human eye it looks clean; to Amazon India automated vision bots, the perimeter fails the pure-white check.',
          'When an ASIN main image triggers a background compliance alert, Sponsored Products ads stop serving on that SKU and organic search impressions drop overnight until you upload a compliant Hex #FFFFFF hero file.',
        ],
        bullets: [
          'Background Requirement: Pure RGB (255, 255, 255) across all four edges on the MAIN (Slot #1) image.',
          'Minimum Zoom Resolution: At least 1000 px on the longest side to enable hover-zoom; 2000 x 2000 px square is strongly recommended.',
          'Frame Occupancy: The physical product must fill at least 85% of the image canvas without cropping any corner.',
          'Zero Overlays: No discount badges, "100% Pure" stickers, arrows, or props not included in the box.',
        ],
      },
      {
        heading: 'How the 85% Frame Fill Rule Impacts Mobile Click-Through Rate',
        paragraphs: [
          'Over 75% of Amazon India shoppers browse on 6-inch mobile screens where search thumbnails render tiny. Leaving 25% empty white padding around a supplement bottle or sneaker makes your product look smaller than neighboring ASINs at the exact same price.',
          'Aim for a tight, balanced 7.5% margin on top, bottom, left, and right. For tall vertical products like water bottles or hair oil dispensers, scale vertically to ~88% height while keeping crisp center alignment.',
        ],
      },
      {
        heading: 'Step-by-Step Workflow: Smartphone Shot to Amazon-Compliant Packshot',
        paragraphs: [
          'You do not need Photoshop pen-tool paths to hit exact RGB (255, 255, 255). Shoot your SKU near a shaded window against a neutral mid-grey or wooden surface—never white paper, especially if the packaging itself is white.',
          'Drop the photo into ZeperAI’s browser-based Amazon India Background Remover, download the Pure White (RGB 255) export for Slot #1, and download a Transparent PNG copy to create high-converting secondary infographic slides.',
        ],
        bullets: [
          'Slot #1: Strictly Pure White RGB (255, 255, 255) front-angle hero.',
          'Slot #2–3: Ingredient callouts, dimensions, and "What’s in the Box" infographics.',
          'Slot #4–6: Contextual lifestyle scenes generated in ZeperAI Studio without physical set rental.',
        ],
      },
    ],
  },
  {
    slug: 'blinkit-zepto-swiggy-instamart-packshot-specs-and-margin-guide',
    title: 'Blinkit, Zepto & Swiggy Instamart: Product Image Specs & Dark-Store Margin Guide',
    metaTitle: 'Blinkit, Zepto & Instamart Image Specs + Margin Guide (2026) | ZeperAI',
    metaDescription:
      'Complete 2026 quick-commerce guide for FMCG & D2C brands: Blinkit/Zepto transparent PNG packshot standards plus real CM1 and CM2 margin math.',
    category: 'Quick Commerce',
    publishedAt: '2026-12-14',
    displayDate: 'DEC 14, 2026',
    readTime: '7 MIN READ',
    excerpt:
      'Why transparent PNG packshots lift quick-commerce tap-through rates—and how to audit dark-store commissions, trade margins, and ad burn before onboarding.',
    targetKeywords: [
      'Blinkit product image guidelines',
      'Zepto onboarding packshot size',
      'quick commerce margin calculator India',
      'Blinkit CM1 CM2 unit economics',
    ],
    relatedToolPath: '/tools/quick-commerce-margin-calculator',
    relatedToolLabel: 'Launch Free Quick-Commerce Margin Calculator',
    sections: [
      {
        heading: 'Why Quick-Commerce Visuals Follow Different Rules Than Amazon',
        paragraphs: [
          'Quick-commerce shoppers on Blinkit, Zepto, and Swiggy Instamart complete orders in under two minutes. Category pages show dense two-column cards where packshots sit over subtle grey, cream, or seasonal promotional backgrounds.',
          'If you upload a flat white JPEG with compressed margins, your snack pouch or serum bottle appears trapped inside a harsh white sticker box. Exporting a clean 1000 x 1000 px or 1200 x 1200 px transparent PNG ensures your product floats seamlessly on any dark-store theme.',
        ],
        bullets: [
          'Keep net weight (e.g., 250g, 500ml) and FSSAI veg/non-veg symbols legible at 90px mobile grid scale.',
          'Eliminate ceiling glare pools across glossy laminated snack pouches and cold cans.',
          'Use clean multi-unit side-by-side spacing for "Pack of 2" or "Combo Saver" listings.',
        ],
      },
      {
        heading: 'The Hidden Margin Layers in Dark-Store Vendor Agreements',
        paragraphs: [
          'Many first-time D2C founders evaluate Blinkit or Zepto solely on headline base commission (typically 18%–26%). In practice, four additional deductions determine whether a SKU makes money at dark-store velocity.',
          'First, check whether commission and trade margins (3%–6%) are calculated on MRP or discounted ASP—when you run a 15% app discount, MRP-based fees take a noticeably larger bite. Second, include dark-store pick-pack handling fees, 2%–4% expiry/damage allowances, and sponsored keyword ad burn (CM2).',
        ],
      },
      {
        heading: 'How Packshot CTR Directly Lowers Your Quick-Commerce Ad Burn',
        paragraphs: [
          'Sponsored top-of-search slots on quick-commerce apps charge steep CPCs for competitive FMCG keywords. Upgrading blurry supplier packshots to razor-sharp transparent PNG cutouts increases organic tap-through rate, letting you hold category rank with lower paid spend and positive CM2.',
        ],
      },
    ],
  },
  {
    slug: 'indian-d2c-break-even-roas-cod-rto-formula',
    title: 'How to Calculate True Break-Even ROAS with 65% COD & RTO Bleed in India',
    metaTitle: 'Indian D2C Break-Even ROAS Formula with COD & RTO Bleed | ZeperAI',
    metaDescription:
      'Stop trusting fake Shopify ROAS numbers. Learn the exact Indian D2C Break-Even ROAS formula accounting for COD share, RTO freight loss, packaging, and GST.',
    category: 'D2C Unit Economics',
    publishedAt: '2026-12-10',
    displayDate: 'DEC 10, 2026',
    readTime: '6 MIN READ',
    excerpt:
      'A 3.0x Meta Ads Manager ROAS can still lose cash when 65% of orders are Cash on Delivery and 25% bounce back as RTO. Here is the exact unit-economics formula.',
    targetKeywords: [
      'break even roas calculator india',
      'how to calculate rto loss d2c',
      'shopify cod rto profit formula',
      'indian ecommerce unit economics',
    ],
    relatedToolPath: '/tools/roas-rto-calculator',
    relatedToolLabel: 'Open Free Indian D2C ROAS & RTO Calculator',
    sections: [
      {
        heading: 'Why Dashboard ROAS Misleads Indian Shopify Founders',
        paragraphs: [
          'Meta Ads Manager and standard Shopify analytics calculate ROAS as Gross Order Value divided by Ad Spend. That works in 98%-prepaid Western markets, but breaks completely in India where 55% to 75% of D2C orders choose Cash on Delivery (COD).',
          'If 25% of your COD orders fail delivery and Return to Origin (RTO), you collect zero revenue on those shipments while paying forward courier freight, reverse courier freight, COD handling fees, and damaged outer boxes.',
        ],
      },
      {
        heading: 'The Weighted Expected Contribution Formula',
        paragraphs: [
          'To know the true maximum Customer Acquisition Cost (CAC) you can bid on Meta or Google, compute the weighted probability of Delivered vs. RTO orders:',
          'Expected Contribution per Order = (Delivered Net Margin x Delivery Rate) - (RTO Freight & Packaging Loss x RTO Rate). Dividing your Selling Price by Expected Contribution gives your true Break-Even ROAS.',
        ],
        bullets: [
          'Sub-₹999 AOV SKUs commonly face 2.8x–3.4x true break-even ROAS once two-way courier freight is included.',
          '₹1,800+ AOV or bundle SKUs spread fixed shipping over higher gross profit, dropping break-even ROAS toward 2.0x–2.4x.',
          'Always aim for an operating ROAS at least 0.8x above break-even before scaling daily budgets.',
        ],
      },
      {
        heading: 'Cutting COD RTO at the Ad Creative Level',
        paragraphs: [
          'Over-hyped, ambiguous clickbait ads pull curious Tier-2/Tier-3 COD impulse clicks that refuse packages at the doorstep. Replacing vague mockups with clear, realistic studio visuals showing real packaging size, texture, and usage sets accurate buyer expectations—reducing COD refusal and lifting prepaid checkout share.',
        ],
      },
    ],
  },
  {
    slug: 'meta-ad-creative-fatigue-playbook-d2c-brands',
    title: 'Meta Ad Creative Fatigue in 2026: How Many Ad Variants You Need to Keep CAC Low',
    metaTitle: 'Meta Ad Creative Fatigue Playbook for Indian D2C Brands (2026) | ZeperAI',
    metaDescription:
      'Learn why Meta CPMs spike after 7 days in Tier-1 Indian metros—and how modular AI creative velocity sustains low CAC without ₹30,000 monthly photoshoots.',
    category: 'Performance Marketing',
    publishedAt: '2026-12-05',
    displayDate: 'DEC 05, 2026',
    readTime: '5 MIN READ',
    excerpt:
      'At ₹1L+ monthly Meta spend, broad targeting burns through static creatives in 5–10 days. Here is how performance teams keep CTR high with modular visual refreshes.',
    targetKeywords: [
      'meta ad creative fatigue calculator',
      'how many ad creatives per month meta',
      'reduce facebook ad cpm india',
      'd2c ad creative testing velocity',
    ],
    relatedToolPath: '/tools/meta-creative-fatigue',
    relatedToolLabel: 'Simulate Your Ad Burn in the Creative Fatigue Tool',
    sections: [
      {
        heading: 'What Triggers the 7-Day CPM Spike on Meta Ads',
        paragraphs: [
          'Once a single ad creative crosses 2.2x to 3.0x 7-day frequency across metro audiences in Mumbai, Delhi NCR, and Bengaluru, users scroll past immediately. Meta’s auction detects rising negative scroll velocity and decaying outbound CTR, penalizing your ad set with 25%–40% higher CPMs.',
          'Duplicating the same fatigued JPEG into a fresh ad set rarely lasts beyond 48 hours because Meta hashes visual similarity across the account.',
        ],
      },
      {
        heading: 'The 1:10 Creative Velocity Rule for Scaling Spend',
        paragraphs: [
          'For every ₹1,00,000 in monthly Meta ad spend, winning D2C accounts test 6 to 10 genuinely distinct visual variations each month. Scaling past ₹5,00,000/month requires 30+ fresh visual hooks, lifestyle settings, and product-in-hand angles.',
        ],
        bullets: [
          'Podium & Shadow Studio Angles: 4–5 clean high-contrast hero layouts for cold prospecting.',
          'Human Hand & Lifestyle Context: 4–5 contextual scenes showing product scale and real environment.',
          'Comparison & Benefit Callouts: Before/after or ingredient-focused carousels for retargeting.',
        ],
      },
      {
        heading: 'Producing 20+ Ad Variations from One Clean Cutout',
        paragraphs: [
          'You do not need to ship inventory to a studio every week. Strip your base product shot once with the Free Background Remover, then generate marble, outdoor sunlit, festive, and AI-model scenes inside ZeperAI Studio in minutes.',
        ],
      },
    ],
  },
  {
    slug: 'flipkart-meesho-myntra-catalog-image-qc-rejection-fixes',
    title: 'Why Flipkart, Meesho & Myntra Reject Product Photos (And How to Fix It Fast)',
    metaTitle: 'Flipkart, Meesho & Myntra Image QC Rejection Fixes (2026) | ZeperAI',
    metaDescription:
      'Stop losing days to Flipkart, Meesho, and Myntra image QC rejections. Fix off-white floors, mannequin poles, wrong 3:4 crops, and blurry borders in seconds.',
    category: 'Marketplace Compliance',
    publishedAt: '2026-11-28',
    displayDate: 'NOV 28, 2026',
    readTime: '6 MIN READ',
    excerpt:
      'A practical checklist covering Flipkart QC failures, Meesho reseller photo compression, and Myntra/Ajio 3:4 studio background requirements.',
    targetKeywords: [
      'flipkart image qc rejection solution',
      'meesho catalog image guidelines',
      'myntra 3:4 portrait background rule',
      'clean mannequin pole from saree photo',
    ],
    relatedToolPath: '/tools/remove-background-for-flipkart-meesho-sellers',
    relatedToolLabel: 'Open Free Flipkart & Meesho Photo Cleaner',
    sections: [
      {
        heading: 'Top Reasons Flipkart & Meesho Catalogs Fail Automated QC',
        paragraphs: [
          'Flipkart and Meesho process millions of seller-uploaded smartphone photos weekly. Their automated QC pipelines reject listings for grey floor gradients, stray hanger hooks above collars, cluttered shop shelves in the background, and low-contrast edges.',
          'Even worse, poor cutouts that leave dark halos around footwear soles or chop off saree pallu tassels increase customer return rates due to "product looks different from photo" complaints.',
        ],
        bullets: [
          'Flipkart Hero Rule: Clean white background (#FFFFFF) with at least 80% product coverage and 1200 x 1200 px clarity.',
          'Myntra & Ajio Fashion Rule: Vertical 3:4 portrait ratio (1080 x 1440 px or 1440 x 1920 px) with soft neutral studio grey #F4F4F4 or pure white.',
          'Meesho Apparel Rule: Zero showroom racks, price tags, or watermarked WhatsApp text overlaid on the primary thumbnail.',
        ],
      },
      {
        heading: 'Handling Zari Embroidery, Sneakers & Transparent Packaging',
        paragraphs: [
          'Delicate zari embroidery, perforated sneaker straps, and curved tote handles require sub-pixel alpha matting so hollow loops clear completely without clipping edges. Always shoot bright white kurtis or white sneakers against a mid-grey cloth before running background removal so the boundary stays razor sharp.',
        ],
      },
    ],
  },
  {
    slug: 'ai-product-photography-vs-traditional-shoot-cost-india',
    title: 'AI Product Photography vs Traditional Studio Shoots: Real Cost Breakdown in India',
    metaTitle: 'AI Product Photography vs Traditional Shoot Cost in India (2026) | ZeperAI',
    metaDescription:
      'Compare traditional ₹25,000+ e-commerce studio shoots against AI product photography for Indian D2C brands—cost per SKU, turnaround time, and ROAS impact.',
    category: 'AI Product Studio',
    publishedAt: '2026-11-20',
    displayDate: 'NOV 20, 2026',
    readTime: '5 MIN READ',
    excerpt:
      'From courier delays and prop rentals to per-SKU retouching fees—see when physical shoots still make sense and where AI studios save 90% of budget.',
    targetKeywords: [
      'ai product photography cost india',
      'ecommerce product photoshoot price per image',
      'ai vs traditional product shoot d2c',
      'zeperai studio workflow',
    ],
    relatedToolPath: '/pricing',
    relatedToolLabel: 'Compare ZeperAI Studio Credits & Plans',
    sections: [
      {
        heading: 'The True Line-Item Cost of a Traditional D2C Shoot',
        paragraphs: [
          'A single lifestyle shoot for 10–15 SKUs in Mumbai, Delhi, or Bengaluru typically bundles photographer day rates (₹15,000–₹35,000), studio rental, surface/prop sourcing, model fees, courier shipping, and per-image retouching—easily crossing ₹30,000 to ₹60,000 with a 10–14 day turnaround.',
          'When you launch a new serum flavor, Diwali bundle, or colorway two weeks later, you have to book another shoot day from scratch.',
        ],
      },
      {
        heading: 'The Hybrid Workflow High-Growth Brands Use in 2026',
        paragraphs: [
          'Smart D2C teams no longer choose blindly between all-manual or all-AI. They capture one crisp, geometry-accurate smartphone or DSLR packshot in-house, clean it with ZeperAI’s Free Background Remover for Amazon/Flipkart Slot #1 compliance, and use AI Studio scenes for seasonal Meta ads, A+ banners, and A/B creative testing.',
        ],
        bullets: [
          'Keep 100% real label typography, logos, and physical bottle proportions locked.',
          'Test 10 visual backgrounds (travertine stone, botanical sunlight, festive brass) before investing in full physical production.',
          'Start free with 10 credits on signup—zero retainer or studio booking needed.',
        ],
      },
    ],
  },
];

export const BLOG_POSTS_BY_SLUG: Record<string, BlogPost> = Object.fromEntries(
  BLOG_POSTS.map((post) => [post.slug, post])
);
