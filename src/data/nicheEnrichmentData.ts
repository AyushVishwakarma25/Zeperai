import type {
  NicheFAQ,
  NicheGuideSection,
  NicheMarketplaceSpec,
} from './backgroundRemoverNiches.js';

export interface NicheEnrichment {
  specs?: Partial<NicheMarketplaceSpec>;
  guideOverview: string;
  guideSections: NicheGuideSection[];
  rejectionChecklist: string[];
  faqs: NicheFAQ[];
  relatedSlugs: string[];
}

export const NICHE_ENRICHMENT: Record<string, NicheEnrichment> = {
  'gold-and-silver-ornaments': {
    specs: {
      recommendedResolution: '2000 x 2000 px',
      aspectRatio: '1:1 Square',
      backgroundRule: 'Pure White (RGB 255, 255, 255) or Transparent PNG for festive catalogs',
      frameOccupancy: '80% to 88% necklace & bangle spread',
      allowedFormats: 'PNG (24-bit Alpha) / sRGB JPEG',
      maxFileSize: '12 MB',
    },
    guideOverview:
      'Traditional Indian 22K gold bangles, temple chokers, silver payals, and bridal kundan sets feature dense jaali filigree, hanging ghungroos, and meenakari enamelwork. Generic background removers clip pearl drops and turn warm gold dull grey. Sub-pixel alpha separation isolates every tassel cleanly.',
    guideSections: [
      {
        heading: '1. Protecting 22K Gold Warmth & Meenakari Enamel Contrast',
        content:
          'Gold reflects ambient warm lights from shop showcases, which makes edges blend into cream velvet pads. Our matting pass separates warm specular metal edges from beige or maroon velvet without desaturating ruby, emerald, or polki stones.',
        bulletPoints: [
          'Keeps micro-pearls, kundan foil borders, and hanging jhumka drops intact.',
          'Removes acrylic C-rings, velvet busts, and transparent fishing wire.',
          'Preserves authentic 22K yellow gold and oxidized 925 sterling silver tones.',
        ],
      },
      {
        heading: '2. Silver Payal, Toe-Ring & Chain Link Separation',
        content:
          'Fine silver anklets and mangalsutra black-bead chains contain dozens of hollow gaps between links. Leaving velvet inside those enclosed loops fails marketplace QC; browser alpha matting clears negative space inside every link cleanly.',
      },
    ],
    rejectionChecklist: [
      'Velvet bust or C-stand clips left visible behind bangles',
      'Hanging pearl drops or ghungroo bells clipped by harsh masking',
      'Gold tone shifted toward pale brass due to poor color profile export',
      'Enclosed negative spaces inside chain links still showing dark cloth',
    ],
    faqs: [
      {
        question: 'Can this remove maroon or black velvet jewellery pads behind gold necklaces?',
        answer:
          'Yes. High-contrast velvet trays, display busts, and foam inserts are stripped cleanly while keeping fine gold chains and hanging pearls intact.',
      },
      {
        question: 'Does it work for oxidized silver jhumkas and German silver sets?',
        answer:
          'Yes. Even dark oxidized silver carvings retain crisp shadow depth inside engraved motifs without blending into the removed background.',
      },
      {
        question: 'Should jewellers export transparent PNG or pure white JPEG?',
        answer:
          'Use Transparent PNG for WhatsApp catalog PDFs, Instagram festive reels, and ZeperAI Studio marble scenes; use Pure White RGB (255, 255, 255) for Amazon and Flipkart listings.',
      },
    ],
    relatedSlugs: [
      'jewellery-and-diamonds',
      'sarees-and-ethnic-wear',
      'watches-and-smartwatches',
      'copper-utensils-and-jugs',
    ],
  },

  'sarees-and-ethnic-wear': {
    specs: {
      recommendedResolution: '1800 x 2400 px (3:4 Fashion Portrait)',
      aspectRatio: '3:4 Vertical Portrait (or 1:1 for folded flat-lays)',
      backgroundRule: 'Pure White (RGB 255, 255, 255) or Soft Studio Light Grey #F5F5F5',
      frameOccupancy: '85% to 92% full pallu or model height',
      allowedFormats: 'sRGB JPEG / Transparent PNG',
      maxFileSize: '10 MB',
    },
    guideOverview:
      'Banarasi brocade, Kanjeevaram silk, organza, and lucknowi chikankari sarees lose buyer trust if background removal erodes zari borders, pallu tassels, or sheer dupatta hems. Fashion marketplaces also enforce vertical 3:4 framing so shoppers can inspect drape and border width.',
    guideSections: [
      {
        heading: '1. Preserving Zari Threads, Pallu Tassels & Sheer Organza',
        content:
          'Gold and silver zari threads catch studio flash and often confuse crude thresholding tools into treating bright borders as white wall. Alpha matting retains woven metallic threads, gota patti, and delicate silk tassels along the edge.',
        bulletPoints: [
          'Separates sheer chiffon and net dupattas without harsh cookie-cutter borders.',
          'Removes showroom hangers, floor tiles, and mannequin neck poles.',
          'Maintains true saree dye tones—especially crimson, mustard, and emerald silk.',
        ],
      },
      {
        heading: '2. Ghost Mannequin & Folded Flat-Lay Workflows',
        content:
          'For Meesho, Flipkart, and WhatsApp wholesale catalogs, folded saree flat-lays paired with an open blouse piece convert strongly when centered on clean RGB (255, 255, 255) white without cluttered wooden tables or bedsheets.',
      },
    ],
    rejectionChecklist: [
      'Pallu fringe tassels or gota borders sliced off during cutout',
      'Mannequin stand rod or wooden hanger hook left visible above collar',
      'Sheer net or organza sleeves turned opaque grey',
      'Incorrect square crop cutting off lehenga flare on Myntra/Ajio',
    ],
    faqs: [
      {
        question: 'Can I clean saree photos shot on a boutique mannequin or boutique floor?',
        answer:
          'Yes. Drop the showroom or boutique floor photo and the model isolates the draped saree and mannequin cleanly from mirrors, tiles, and racks.',
      },
      {
        question: 'Does it preserve delicate chikankari and lace borders?',
        answer:
          'Yes. Sub-pixel alpha detection retains scalloped embroidery borders and fine lace edges cleanly.',
      },
      {
        question: 'How do I showcase my ethnic wear in luxury palace or festive backdrops?',
        answer:
          'Export the transparent PNG cutout and launch ZeperAI Studio to place your garment or model in photorealistic haveli, studio, or Diwali sets.',
      },
    ],
    relatedSlugs: [
      'myntra-fashion-catalog',
      'ajio-footwear-apparel',
      'handcrafts-and-ethnic-apparel',
      'gold-and-silver-ornaments',
    ],
  },

  'myntra-fashion-catalog': {
    specs: {
      recommendedResolution: '1080 x 1440 px or 2160 x 2880 px',
      aspectRatio: '3:4 Vertical Portrait Mandatory',
      backgroundRule: 'Neutral Studio Grey (#F4F4F4) or Pure White RGB (255, 255, 255)',
      frameOccupancy: '85% vertical model coverage with headroom',
      allowedFormats: 'JPEG (sRGB) / PNG',
      maxFileSize: '8 MB',
    },
    guideOverview:
      'Myntra maintains India’s strictest fashion catalog visual standards. Unedited warehouse walls, wrinkled cyclorama floors, uneven shadow gradients, or stray hair halos trigger batch QC rejection during brand onboarding.',
    guideSections: [
      {
        heading: '1. Flyaway Hair & Textile Texture Matting for 3:4 Model Shots',
        content:
          'In vertical 3:4 fashion portraits, harsh jagged cutouts around curly hair, denim frays, or knit sweaters immediately fail human and automated QA review. Sub-pixel alpha matting keeps individual hair strands and loose knit textures soft and natural.',
        bulletPoints: [
          'Keeps natural hair flyaways without dark studio backdrop halos.',
          'Removes scuffed studio floor tape, softbox stands, and wall seams.',
          'Supports transparent PNG export so you can composite onto Myntra’s #F4F4F4 grey.',
        ],
      },
      {
        heading: '2. Apparel Color Accuracy & Lighting Consistency',
        content:
          'Myntra rejects listings where post-processing shifts garment color compared to the physical SKU. Cleaning only the background leaves the original sRGB garment exposure completely untouched, reducing size/color-mismatch customer returns.',
      },
    ],
    rejectionChecklist: [
      'Harsh halo ring around model hair or shoulders',
      'Dirty studio floor shadow or tape marks visible near shoes',
      'Cropped feet or missing headroom breaking 3:4 grid rules',
      'Hanger or ghost-mannequin pole visible inside neckline',
    ],
    faqs: [
      {
        question: 'Does Myntra prefer pure white or light grey backgrounds?',
        answer:
          'Most Myntra fashion categories prefer soft neutral studio grey (#F4F4F4) or clean white (#FFFFFF). Export a transparent PNG here to place your model over any brand-approved hex background.',
      },
      {
        question: 'Can it handle sheer chiffon tops and distressed denim?',
        answer:
          'Yes. Alpha-aware segmentation preserves semi-transparent sleeves and raw denim threads cleanly.',
      },
      {
        question: 'Will it shrink my 1080x1440 high-res portrait photos?',
        answer:
          'No. Free browser processing preserves crisp edges ready for high-zoom fashion detail inspection.',
      },
    ],
    relatedSlugs: [
      'ajio-footwear-apparel',
      'sarees-and-ethnic-wear',
      'footwear-and-sneakers',
      'handbags-and-leather-goods',
    ],
  },

  'footwear-and-sneakers': {
    specs: {
      recommendedResolution: '2000 x 2000 px',
      aspectRatio: '1:1 Square (Amazon/Flipkart) or 3:4 (Myntra/Ajio)',
      backgroundRule: 'Pure White RGB (255, 255, 255) for Hero Left-Facing Profile',
      frameOccupancy: '80% to 88% horizontal shoe width',
      allowedFormats: 'JPEG / Transparent PNG',
      maxFileSize: '10 MB',
    },
    guideOverview:
      'Sneakers, running shoes, Kolhapuri chappals, and stilettos have intricate sole lugs, mesh uppers, and dangling laces that trap dust and glossy floor reflections. Clean separation keeps every tread tooth and buckle crisp.',
    guideSections: [
      {
        heading: '1. Stripping Glossy Floor Reflections & Shoe-Box Props',
        content:
          'Smartphone footwear shots on tiles or polished wood create mirror-like sole reflections that basic magic-wand tools leave behind as muddy grey smudges. Neural segmentation separates true rubber outsoles from floor bounce.',
        bulletPoints: [
          'Keeps breathable mesh pores, suede nap, and stitched welts sharp.',
          'Separates translucent air-bubble midsoles and clear gel heels cleanly.',
          'Leaves hollow space cleanly empty between crossed straps and sandal buckles.',
        ],
      },
      {
        heading: '2. Left-Facing Hero Angle & Pair Alignment Rules',
        content:
          'Amazon and Flipkart footwear guidelines specify a single left-facing shoe angled at 45° for the main slot, followed by top-down and heel-tread shots. Clean transparent cutouts let your designer align both angles uniformly across every SKU.',
      },
    ],
    rejectionChecklist: [
      'Glossy floor reflection attached under rubber outsole',
      'Empty space inside sandal straps or sneaker lace loops not cleared',
      'Outsole lug edges chewed away on white-soled sneakers',
      'Dirty dust specks or cardboard box corners visible in frame',
    ],
    faqs: [
      {
        question: 'Can it cleanly isolate white sneakers on a white or cream floor?',
        answer:
          'Yes, though shooting against a contrasting mid-tone mat gives the cleanest edge contrast for all-white Air-Force-style sneakers.',
      },
      {
        question: 'Does it clear the background inside open sandal straps and stiletto heels?',
        answer:
          'Yes. Negative space beneath arch bridges, toe straps, and lace loops is automatically cleared.',
      },
      {
        question: 'Can I place my clean shoe cutout onto floating 3D podiums for Meta ads?',
        answer:
          'Yes—download the transparent PNG and drop it into ZeperAI Studio to generate concrete, neon, or outdoor trail ad visuals.',
      },
    ],
    relatedSlugs: [
      'ajio-footwear-apparel',
      'myntra-fashion-catalog',
      'handbags-and-leather-goods',
      'sports-gear-and-fitness-equipment',
    ],
  },

  'cosmetics-and-skincare': {
    specs: {
      recommendedResolution: '2000 x 2000 px',
      aspectRatio: '1:1 Square',
      backgroundRule: 'Pure White (RGB 255, 255, 255) or Transparent PNG for swatch/editorial layouts',
      frameOccupancy: '80% vertical bottle or jar height',
      allowedFormats: 'PNG (Alpha) / sRGB JPEG',
      maxFileSize: '10 MB',
    },
    guideOverview:
      'D2C skincare relies on frosted serum droppers, translucent Vitamin C glass bottles, chrome pump dispensers, and matte lipsticks. Cheap cutouts turn glass borders opaque grey or erase clear acrylic caps completely.',
    guideSections: [
      {
        heading: '1. Transparent Acrylic Caps & Frosted Glass Pipettes',
        content:
          'Clear perfume/serum caps and glass dropper tubes refract whatever backdrop sat behind them during photography. Our alpha-matting pass retains glossy bottle highlights and glass shoulders without deleting translucent rim edges.',
        bulletPoints: [
          'Keeps INCI ingredient back-labels and ml/g net volume readable.',
          'Separates chrome mist nozzles and gold pump collars without halo fringes.',
          'Preserves creamy texture swatches and open jar balm surfaces cleanly.',
        ],
      },
      {
        heading: '2. Combo Kit & Gift Box Grouping for D2C Bundles',
        content:
          'Skincare routine bundles (Cleanser + Serum + Sunscreen) convert best when all three bottles sit crisp and shadow-free side by side. Export transparent PNGs to compose consistent multi-SKU bundle graphics.',
      },
    ],
    rejectionChecklist: [
      'Clear acrylic cap or glass pipette edge accidentally erased',
      'Harsh studio softbox glare turning metallic foil text illegible',
      'Cream jar shadow bleeding into perimeter white pixels',
      'Skewed bottle tilt or uneven cropping across shade variants',
    ],
    faqs: [
      {
        question: 'Will it accidentally erase transparent glass caps on serum bottles?',
        answer:
          'No—alpha edge matting preserves the outer specular rim of clear caps while stripping the background behind them.',
      },
      {
        question: 'Can I remove backgrounds from open cream jars and lipstick bullet swatches?',
        answer:
          'Yes. Both closed packaging and open texture shots isolate cleanly without dulling vibrant pigment hues.',
      },
      {
        question: 'How do I create bathroom marble or water-splash ads from my cutout?',
        answer:
          'Download the transparent PNG and upload it to ZeperAI Studio to generate botanical, travertine stone, or sunlight-shadow beauty shoots.',
      },
    ],
    relatedSlugs: [
      'nykaa-purplle-cosmetics',
      'hair-care-and-shampoos',
      'perfumes-and-fragrances',
      'eyelashes-and-nail-art',
    ],
  },

  'nykaa-purplle-cosmetics': {
    specs: {
      recommendedResolution: '1500 x 1500 px (Min 1000 x 1000 px)',
      aspectRatio: '1:1 Square',
      backgroundRule: 'Pure White RGB (255, 255, 255) for Hero SKU Slot',
      frameOccupancy: '85% bottle/carton occupancy',
      allowedFormats: 'JPEG / PNG',
      maxFileSize: '5 MB',
    },
    guideOverview:
      'Nykaa, Purplle, and Tira catalog QA teams strictly audit beauty hero packshots for uniform brightness, legible shade names, and zero clutter around mono-cartons and bottles.',
    guideSections: [
      {
        heading: '1. Mono-Carton + Bottle Pairing Compliance',
        content:
          'Beauty marketplaces frequently require the outer carton box paired cleanly beside the inner bottle on pure white. Our tool isolates sharp carton corners and cylindrical bottles together in one pass.',
        bulletPoints: [
          'Maintains razor-sharp typography on shade numbers and SPF ratings.',
          'Removes table reflections under glossy metallic outer cartons.',
          'Ensures perimeter pixels hit true Hex #FFFFFF to pass automated ingestion.',
        ],
      },
      {
        heading: '2. Foil Stamp & Holographic Box Protection',
        content:
          'Rose-gold foil stamping and holographic borders on Nykaa beauty boxes often reflect white light. Neural segmentation keeps foil edges intact instead of biting chunks out of carton corners.',
      },
    ],
    rejectionChecklist: [
      'Outer carton corner clipped or rounded by aggressive masking',
      'Grey gradient table reflection left beneath tube or bottle',
      'Shade label or net ml text blurred by low-resolution export',
      'Off-white cream backdrop failing pure #FFFFFF hero check',
    ],
    faqs: [
      {
        question: 'Does it keep both the box and bottle sharp when photographed together?',
        answer:
          'Yes. Multi-object silhouettes such as a mono-carton beside a serum bottle are segmented together seamlessly.',
      },
      {
        question: 'Are exported images under Nykaa’s 5 MB size limit?',
        answer:
          'Yes, pure white JPEG exports compress cleanly well under 5 MB while maintaining 1500px+ crispness.',
      },
      {
        question: 'Can I clean lip gloss wands and mascara brushes too?',
        answer:
          'Yes—fine mascara wand bristles and applicator tips are preserved with sub-pixel alpha accuracy.',
      },
    ],
    relatedSlugs: [
      'cosmetics-and-skincare',
      'eyelashes-and-nail-art',
      'perfumes-and-fragrances',
      'mens-grooming-and-beard-oils',
    ],
  },

  'swiggy-instamart-groceries': {
    specs: {
      recommendedResolution: '1000 x 1000 px or 1200 x 1200 px',
      aspectRatio: '1:1 Square',
      backgroundRule: 'Transparent PNG (preferred for dark-theme/promo cards) or Pure White',
      frameOccupancy: '82% to 90% front-facing pack',
      allowedFormats: 'PNG (Alpha) / JPEG',
      maxFileSize: '5 MB',
    },
    guideOverview:
      'On Swiggy Instamart, shoppers scan 6 to 8 grocery tiles per thumb scroll. Wrinkled foil snack bags, cold-drink cans with condensation, and dairy cartons need high-contrast transparent cutouts to stay legible at tiny thumbnail scale.',
    guideSections: [
      {
        heading: '1. Stand-Up Pouch & Tetra-Pak Straightening Clarity',
        content:
          'Stand-up zip pouches for snacks, atta, and frozen foods cast heavy side shadows on tabletops. Removing the tabletop lets the front nutrition claim, FSSAI logo, and net weight pop cleanly on Instamart category grids.',
        bulletPoints: [
          'Transparent PNG blends seamlessly onto Swiggy’s tinted promo cards.',
          'Removes harsh glare pools from foil-laminated snack packets.',
          'Keeps sharp die-cut corners on dairy cartons and ice-cream tubs.',
        ],
      },
      {
        heading: '2. Combo & Multipack Margin Readability',
        content:
          'For "Pack of 3" or "Family Saver" grocery listings, crisp background removal prevents cluttered kitchen counters from stealing attention away from bundle count badges.',
      },
    ],
    rejectionChecklist: [
      'Dark tabletop shadow sticking to bottom gusset of stand-up pouch',
      'FSSAI veg/non-veg dot or net weight clipped near edge',
      'Opaque white box around image clashing with Instamart card background',
      'Blurry low-res crop under 800px failing catalog upload',
    ],
    faqs: [
      {
        question: 'Why does Swiggy Instamart recommend transparent PNGs?',
        answer:
          'Swiggy frequently places SKU cutouts over pastel category tiles and festive banners; transparent PNGs avoid ugly white rectangular boxes.',
      },
      {
        question: 'Can it clean shiny potato chip bags and cold beverage cans?',
        answer:
          'Yes. Specular highlights on aluminum cans and foil pouches stay intact while surrounding studio surfaces are removed.',
      },
      {
        question: 'Can I batch clean 20+ grocery SKUs without signing up?',
        answer:
          'Yes, browser WebAssembly processing runs locally with zero upload queues or credit limits on the free tier.',
      },
    ],
    relatedSlugs: [
      'blinkit-zepto-products',
      'jiomart-kirana-products',
      'packaged-spices-and-masala',
      'dry-fruits-and-nuts',
    ],
  },

  'packaged-spices-and-masala': {
    specs: {
      recommendedResolution: '1500 x 1500 px (Min 1000 x 1000 px)',
      aspectRatio: '1:1 Square',
      backgroundRule: 'Pure White RGB (255, 255, 255) / Transparent PNG',
      frameOccupancy: '85% upright carton or pouch height',
      allowedFormats: 'JPEG / PNG',
      maxFileSize: '8 MB',
    },
    guideOverview:
      'Spice cartons, turmeric/chilli pouches, and glass masala grinders feature vibrant reds, yellows, and metallized tear notches. Cluttered warehouse backgrounds make spice packaging look amateur and reduce repeat grocery trust.',
    guideSections: [
      {
        heading: '1. Clean Carton Corners & Metallized Stand-Up Pouches',
        content:
          'Boxed masala packs (garam masala, chaat masala, whole spice jars) need razor-straight vertical edges. Our segmentation keeps sharp box creases and zip-lock pouch seams cleanly separated from table clutter.',
        bulletPoints: [
          'Protects rich crimson chilli and golden turmeric packaging hues.',
          'Removes cellophane glare halos around transparent spice jars.',
          'Keeps FSSAI mark, veg symbol, and weight badge crisp at mobile size.',
        ],
      },
      {
        heading: '2. Whole-Spice Bowl & Packaging Dual-Composition',
        content:
          'Many D2C spice brands shoot the box alongside a small brass katori of cardamom or saffron. Isolate both elements together cleanly before upgrading to kitchen marble backdrops in ZeperAI Studio.',
      },
    ],
    rejectionChecklist: [
      'White paper table surface bleeding into white spice carton borders',
      'Jagged edges along zip-pouch bottom gusset',
      'Spice jar glass lid or cap lost during background masking',
      'Promo text overlapping pure white perimeter zones',
    ],
    faqs: [
      {
        question: 'What if my spice box is white—will the tool erase the box itself?',
        answer:
          'Shoot white cartons against a neutral grey or warm wood surface for best separation; our neural edge detector cleanly keeps the box edges intact.',
      },
      {
        question: 'Can it clean glass spice jars showing visible peppercorns or saffron?',
        answer:
          'Yes, glass jars with colorful contents isolate cleanly without hollowing out the spices inside.',
      },
      {
        question: 'How do I create festive recipe lifestyle scenes for secondary images?',
        answer:
          'Download the transparent PNG and drop it into ZeperAI Studio to place your masala pack on rustic kitchen counters.',
      },
    ],
    relatedSlugs: [
      'tea-and-coffee-packaging',
      'dry-fruits-and-nuts',
      'blinkit-zepto-products',
      'swiggy-instamart-groceries',
    ],
  },

  'tea-and-coffee-packaging': {
    specs: {
      recommendedResolution: '2000 x 2000 px',
      aspectRatio: '1:1 Square',
      backgroundRule: 'Pure White RGB (255, 255, 255) / Transparent PNG',
      frameOccupancy: '82% tin or kraft pouch coverage',
      allowedFormats: 'PNG / JPEG',
      maxFileSize: '10 MB',
    },
    guideOverview:
      'Specialty coffee roasters and Darjeeling/Assam tea brands use matte kraft pouches, embossed tin caddies, and glass cold-brew bottles. Clean cutouts elevate craft beverage branding on Amazon, Blinkit, and Shopify.',
    guideSections: [
      {
        heading: '1. Matte Kraft Pouches & Embossed Tea Caddies',
        content:
          'Matte paper coffee bags and metallic tea tins absorb light unevenly. Browser WebAssembly segmentation traces crisp bag crimps, degassing valves, and gold tin rims without muddy edge fringes.',
        bulletPoints: [
          'Keeps roast profile badges, origin notes, and weight seals razor sharp.',
          'Separates shiny metallic gold/copper tea caddies from tabletop bounce.',
          'Ideal for building subscription bundle graphics and A+ comparison charts.',
        ],
      },
      {
        heading: '2. Glass Instant-Coffee Jars & Pour-Over Kits',
        content:
          'Dark-roast granules inside transparent glass jars stay rich and high-contrast while removing kitchen counter backgrounds in under two seconds.',
      },
    ],
    rejectionChecklist: [
      'Kraft pouch bottom gusset merged into beige table shadow',
      'Metallic tin lid reflection clipped unevenly',
      'Roast strength or grind-type text blurred on mobile zoom',
      'Off-white perimeter failing Amazon main image check',
    ],
    faqs: [
      {
        question: 'Does it work on dark matte-black specialty coffee bags?',
        answer:
          'Yes—matte black pouches have strong edge contrast and produce ultra-crisp transparent cutouts.',
      },
      {
        question: 'Can I place my tea tin cutout onto a misty garden or cafe table scene?',
        answer:
          'Yes. Export your transparent PNG and generate luxury cafe or Darjeeling estate scenes inside ZeperAI Studio.',
      },
      {
        question: 'Are 2000x2000px exports supported for Amazon zoom?',
        answer:
          'Yes, full-resolution exports retain pixel sharpness for Amazon and Shopify hover-zoom.',
      },
    ],
    relatedSlugs: [
      'packaged-spices-and-masala',
      'dry-fruits-and-nuts',
      'blinkit-zepto-products',
      'water-bottles-and-flasks',
    ],
  },

  'ayurvedic-supplements': {
    specs: {
      recommendedResolution: '2000 x 2000 px',
      aspectRatio: '1:1 Square',
      backgroundRule: 'Pure White RGB (255, 255, 255)',
      frameOccupancy: '85% bottle/jar vertical coverage',
      allowedFormats: 'JPEG / PNG',
      maxFileSize: '10 MB',
    },
    guideOverview:
      'Ayurvedic churnas, ashwagandha capsules, chyawanprash jars, and protein tubs compete in a high-trust wellness market. Crisp, clinical-grade packshots signal authenticity and keep AYUSH/FSSAI compliance labels legible.',
    guideSections: [
      {
        heading: '1. Amber Glass, Matte Supplement Tubs & Herbal Dropper Bottles',
        content:
          'Herbal tonics and shilajit resin jars use dark amber glass or matte black HDPE tubs. Sub-pixel segmentation separates glossy shrink-wrap neck seals and wooden jar lids cleanly without losing dark bottle contours.',
        bulletPoints: [
          'Keeps capsule count, mg dosage, and herbal ingredient tables crystal clear.',
          'Removes harsh ring-light glare from curved HDPE supplement tubs.',
          'Produces uniform white packshots for Amazon Health, Tata 1mg, and 1-page D2C funnels.',
        ],
      },
      {
        heading: '2. Clean Cutouts for Trust-Building A+ Infographic Modules',
        content:
          'Health shoppers inspect ingredient callouts before buying. Exporting transparent PNG cutouts lets you build clean "100% Natural / Lab Tested" secondary graphics in seconds.',
      },
    ],
    rejectionChecklist: [
      'Shrink-wrap neck seal or cap silhouette distorted',
      'Ingredient and dosage typography illegible after compression',
      'Amber glass jar shadow bleeding into background perimeter',
      'Floating promotional stickers baked onto hero image',
    ],
    faqs: [
      {
        question: 'Can it isolate dark amber glass Ayurvedic oil bottles?',
        answer:
          'Yes. Amber glass edges and wooden or dropper caps are preserved cleanly without halo artifacts.',
      },
      {
        question: 'Is this compliant with Amazon Health & Personal Care and Tata 1mg?',
        answer:
          'Yes—the Pure White RGB (255, 255, 255) export satisfies automated marketplace background checks.',
      },
      {
        question: 'Can I generate natural botanical/stone scenes for Meta ads?',
        answer:
          'Yes! Take your transparent PNG into ZeperAI Studio to add fresh herbs, wooden spoons, and warm sunlight.',
      },
    ],
    relatedSlugs: [
      'tata-1mg-pharma-products',
      'hair-care-and-shampoos',
      'cosmetics-and-skincare',
      'amazon-india-products',
    ],
  },

  'handbags-and-leather-goods': {
    specs: {
      recommendedResolution: '2000 x 2000 px',
      aspectRatio: '1:1 Square (or 3:4 for crossbody model shots)',
      backgroundRule: 'Pure White RGB (255, 255, 255) / Transparent PNG',
      frameOccupancy: '80% to 85% including top handle',
      allowedFormats: 'JPEG / PNG',
      maxFileSize: '10 MB',
    },
    guideOverview:
      'Leather totes, laptop backpacks, wallets, and slings feature curved top handles, brass D-rings, and dangling shoulder straps. Generic cutout tools forget to clear the empty loop inside arched bag handles.',
    guideSections: [
      {
        heading: '1. Clearing Enclosed Loops Inside Bag Handles & Buckles',
        content:
          'When photographing a tote bag upright, the space beneath the arched handle shows the studio wall. Neural segmentation detects and clears enclosed handle loops and chain-strap gaps automatically.',
        bulletPoints: [
          'Keeps pebbled leather grain, contrast stitching, and zipper pulls sharp.',
          'Separates gold/gunmetal chains and leather tassels cleanly.',
          'Eliminates stuffing clips, clear fishing line, and table reflections.',
        ],
      },
      {
        heading: '2. Backpack Straps & Multi-Angle Catalog Consistency',
        content:
          'Marketplace buyers expect front, 45-degree, and open-compartment shots on consistent pure white. Clean PNGs let your brand standardize alignment across every SKU colorway.',
      },
    ],
    rejectionChecklist: [
      'Background wall left intact inside arched tote handle loop',
      'Brass chain links or zipper pulls blurred out',
      'Handle top cropped too close to upper frame border',
      'Table reflection darkening bottom leather piping',
    ],
    faqs: [
      {
        question: 'Does it automatically remove the background inside curved handbag handles?',
        answer:
          'Yes—enclosed negative space inside handles, metal rings, and backpack straps is cleared automatically.',
      },
      {
        question: 'Can it handle glossy patent leather and metallic chain straps?',
        answer:
          'Yes. Specular highlights on patent finishes and brass chains remain intact while stripping room reflections.',
      },
      {
        question: 'Can I turn my handbag cutout into a cafe or street-style shoot?',
        answer:
          'Yes, export a transparent PNG and composite it into luxury editorial scenes using ZeperAI Studio.',
      },
    ],
    relatedSlugs: [
      'luggage-and-travel-bags',
      'footwear-and-sneakers',
      'myntra-fashion-catalog',
      'ajio-footwear-apparel',
    ],
  },

  'watches-and-smartwatches': {
    specs: {
      recommendedResolution: '2400 x 2400 px',
      aspectRatio: '1:1 Square',
      backgroundRule: 'Pure White RGB (255, 255, 255) or Deep Charcoal #111111 for D2C banners',
      frameOccupancy: '80% vertical strap-to-strap height',
      allowedFormats: 'PNG (Alpha) / JPEG',
      maxFileSize: '12 MB',
    },
    guideOverview:
      'Analog chronographs and AMOLED smartwatches combine sapphire glass dials, brushed steel bezels, tiny crown pushers, and perforated silicone or Milanese mesh straps. Precision edge separation keeps dial indices and strap lugs crisp.',
    guideSections: [
      {
        heading: '1. Bezel Reflections, Crown Pushers & Perforated Straps',
        content:
          'Polished steel watch cases mirror studio surroundings, making bezels blend into bright walls. Sub-pixel matting preserves crisp lug geometry, knurled crowns, and clean strap perforations without erasing thin metal hands.',
        bulletPoints: [
          'Clears transparent C-clip watch stands cleanly from behind the strap.',
          'Preserves tiny dial numerals, sub-dials, and silicone strap holes.',
          'Produces razor-sharp transparent cutouts for dark-mode smartwatch ads.',
        ],
      },
      {
        heading: '2. Smartwatch Screen Glare & Multi-Color Band Variants',
        content:
          'Shoot one clean watch body with multiple strap colors and swap backgrounds effortlessly in PNG format for Amazon, Flipkart, and Meta catalog carousels.',
      },
    ],
    rejectionChecklist: [
      'Acrylic watch stand base visible behind leather or steel strap',
      'Crown buttons or side lugs nibbled away by coarse masking',
      'Buckle pin holes filled with grey studio backdrop',
      'Bezel chrome highlights turned flat white',
    ],
    faqs: [
      {
        question: 'Does it remove clear plastic C-stands used to hold watches upright?',
        answer:
          'Yes, transparent acrylic watch risers and putty beneath the clasp are cleanly separated from the watch body.',
      },
      {
        question: 'Can it clean Milanese steel mesh straps without blurring the weave?',
        answer:
          'Yes, high-resolution edge matting keeps fine metal mesh textures and buckle clasps sharp.',
      },
      {
        question: 'Can I place my smartwatch on a dark slate or splash backdrop?',
        answer:
          'Yes—download the transparent PNG and drop it into ZeperAI Studio for dramatic commercial watch lighting.',
      },
    ],
    relatedSlugs: [
      'jewellery-and-diamonds',
      'gold-and-silver-ornaments',
      'gaming-accessories-and-headsets',
      'electronics-and-cables',
    ],
  },

  'electronics-and-cables': {
    specs: {
      recommendedResolution: '2000 x 2000 px',
      aspectRatio: '1:1 Square',
      backgroundRule: 'Pure White RGB (255, 255, 255)',
      frameOccupancy: '80% to 85%',
      allowedFormats: 'JPEG / PNG',
      maxFileSize: '10 MB',
    },
    guideOverview:
      'TWS earbuds, braided USB-C cables, GaN chargers, and power banks have thin looped cords, matte white plastics, and tiny LED indicators. Standard tools accidentally slice coiled cables or leave murky shadow loops inside wire coils.',
    guideSections: [
      {
        heading: '1. Thin Braided Cables & Coiled Wire Loop Separation',
        content:
          'Charging cables photographed in neat coils create dozens of small enclosed white/grey pockets between loops. Neural matting clears the gaps inside coiled wires while keeping gold-plated USB-C connectors and strain-relief collars crisp.',
        bulletPoints: [
          'Keeps matte-white charger bricks distinct from pure RGB (255, 255, 255) canvas.',
          'Clears enclosed loops inside coiled cables and neckband earphones.',
          'Maintains sharp port silhouettes (USB-A, Type-C, HDMI, 3.5mm jacks).',
        ],
      },
      {
        heading: '2. Port Callouts & Wattage Spec Graphics',
        content:
          'Tech shoppers buy on specs (65W PD, ANC, Bluetooth 5.4). Start with a clean transparent PNG cutout so your secondary listing images can layer clean port callouts and charging speed diagrams.',
      },
    ],
    rejectionChecklist: [
      'Background left inside coiled cable loops',
      'White charger body edges washed out into pure white canvas',
      'Metallic USB connector pins clipped unevenly',
      'Soft shadow beneath earbuds violating main hero policy',
    ],
    faqs: [
      {
        question: 'How do I get clean edges on all-white TWS earbuds or chargers?',
        answer:
          'Photograph white gadgets on a soft grey or blue tabletop so the AI sees clear rim contrast, then export onto Pure White RGB (255, 255, 255).',
      },
      {
        question: 'Does it clear the background inside coiled charging cords?',
        answer:
          'Yes, inner loops inside coiled cords and wired earphones are detected and removed cleanly.',
      },
      {
        question: 'Can I use this for Amazon Electronics and Croma catalog uploads?',
        answer:
          'Yes, exported pure white JPEGs meet Amazon India, Flipkart Electronics, and Croma main-image specs.',
      },
    ],
    relatedSlugs: [
      'gaming-accessories-and-headsets',
      'mobile-cases-and-covers',
      'watches-and-smartwatches',
      'lighting-and-chandeliers',
    ],
  },

  'mobile-cases-and-covers': {
    specs: {
      recommendedResolution: '1500 x 1500 px or 2000 x 2000 px',
      aspectRatio: '1:1 Square',
      backgroundRule: 'Pure White RGB (255, 255, 255) / Transparent PNG',
      frameOccupancy: '85% case height',
      allowedFormats: 'PNG / JPEG',
      maxFileSize: '8 MB',
    },
    guideOverview:
      'Phone covers, MagSafe clear cases, tempered glass protectors, and camera lens rings pose a unique challenge: open camera cutouts and transparent TPU backs must show empty background through the camera window without turning cloudy.',
    guideSections: [
      {
        heading: '1. Camera Bump Cutouts & Clear MagSafe Case Borders',
        content:
          'When a phone case is photographed off the device, the camera island cutout and charging port openings expose the backdrop underneath. Our segmentation clears those interior camera cutouts cleanly while preserving raised MagSafe magnet rings.',
        bulletPoints: [
          'Clears camera-module cutouts and speaker holes inside empty cases.',
          'Preserves translucent smoked TPU bumpers and MagSafe white rings.',
          'Maintains vibrant printed artwork and matte silicone textures.',
        ],
      },
      {
        heading: '2. Rapid Multi-SKU Colorway Catalog Production',
        content:
          'Case sellers manage 50+ device models × 10 colors. Clean transparent cutouts in-browser let you batch-prepare crisp Amazon, Flipkart, and Meesho listings without hiring a retoucher per SKU.',
      },
    ],
    rejectionChecklist: [
      'Tabletop color still visible inside camera cutout window',
      'Clear TPU bumper edge missing or turned jagged',
      'MagSafe ring alignment distorted',
      'Drop shadow around silicone corners failing QC',
    ],
    faqs: [
      {
        question: 'Does it clear the background visible through the camera cutout hole?',
        answer:
          'Yes! Open camera islands and finger-ring cutouts are cleared cleanly so the case sits naturally on any background.',
      },
      {
        question: 'Can it handle transparent clear silicone covers?',
        answer:
          'Yes—shooting clear cases over a soft mid-grey cloth allows the model to preserve frosted edges and MagSafe rings cleanly.',
      },
      {
        question: 'Can I batch clean different iPhone and Samsung case colors fast?',
        answer:
          'Yes, client-side WebAssembly processes each colorway in ~2 seconds with zero upload queue.',
      },
    ],
    relatedSlugs: [
      'electronics-and-cables',
      'gaming-accessories-and-headsets',
      'watches-and-smartwatches',
      'flipkart-meesho-sellers',
    ],
  },

  'home-decor-and-handicrafts': {
    specs: {
      recommendedResolution: '2000 x 2000 px',
      aspectRatio: '1:1 Square',
      backgroundRule: 'Pure White RGB (255, 255, 255) for Hero / Warm Editorial for Secondary',
      frameOccupancy: '80% to 85%',
      allowedFormats: 'JPEG / PNG',
      maxFileSize: '10 MB',
    },
    guideOverview:
      'Brass urulis, carved wooden sculptures, macrame wall hangings, and Jaipur blue pottery have intricate negative spaces, hanging fringes, and hand-painted glazes. Clean cutouts bring artisanal Amazon Karigar and Pepperfry listings up to gallery grade.',
    guideSections: [
      {
        heading: '1. Brass Patina, Wood Carvings & Macrame Fringes',
        content:
          'Handicrafts are rarely simple boxes—carved jali screens, dancing Nataraja silhouettes, and knotted macrame tassels have complex hollow apertures. Sub-pixel matting separates wall clutter through carved cutouts without chipping delicate silhouettes.',
        bulletPoints: [
          'Keeps hand-hammered brass sheen and antique bronze patina accurate.',
          'Separates woven cane, bamboo baskets, and macrame cotton fringes.',
          'Standardizes artisanal workshop photos onto clean RGB (255, 255, 255) white.',
        ],
      },
      {
        heading: '2. Staging Artisanal Cutouts in Warm Living Rooms',
        content:
          'Decor converts 3x better when buyers can visualize scale on a console table. Pair your transparent PNG cutout with ZeperAI Studio to generate Indian living-room and festive courtyard scenes.',
      },
    ],
    rejectionChecklist: [
      'Carved wooden jali apertures still filled with workshop wall',
      'Macrame cotton tassels blurred or chopped off',
      'Uneven warm tungsten lighting spilling onto background white',
      'Missing brass base shadow or clipped edges',
    ],
    faqs: [
      {
        question: 'Can it clean intricate brass idols and hollow carved lanterns?',
        answer:
          'Yes. Negative spaces inside carved metal lanterns, halos, and wooden latticework are detected and cleared cleanly.',
      },
      {
        question: 'Will it work on photos clicked inside my workshop or craft exhibition?',
        answer:
          'Yes—busy workshop shelves, cloth drapes, and brick walls are stripped cleanly around the piece.',
      },
      {
        question: 'Is it compliant with Amazon Karigar, Pepperfry, and Etsy?',
        answer:
          'Yes, both pure white RGB 255 JPEGs and high-res transparent PNGs export ready for marketplace upload.',
      },
    ],
    relatedSlugs: [
      'pooja-items-and-incense',
      'ceramic-pottery-and-planters',
      'copper-utensils-and-jugs',
      'clocks-and-wall-art',
    ],
  },

  'kitchenware-and-cookware': {
    specs: {
      recommendedResolution: '2000 x 2000 px',
      aspectRatio: '1:1 Square',
      backgroundRule: 'Pure White RGB (255, 255, 255)',
      frameOccupancy: '80% to 88%',
      allowedFormats: 'JPEG / PNG',
      maxFileSize: '10 MB',
    },
    guideOverview:
      'Tri-ply stainless steel kadhais, cast-iron skillets, glass storage containers, and mixer-grinders create mirror reflections on curved steel surfaces and transparent tempered-glass lids. Precision masking isolates cookware cleanly without turning chrome dull.',
    guideSections: [
      {
        heading: '1. Brushed Stainless Steel, Tempered Glass Lids & Handle Loops',
        content:
          'Mirror-finish steel pans reflect kitchen ceilings and studio lights, tricking basic tools into erasing shiny rims. Neural segmentation preserves steel rims, Bakelite handle rivets, and clear glass lids while clearing handle hanging loops.',
        bulletPoints: [
          'Keeps transparent glass lids and borosilicate casserole bowls crisp.',
          'Separates non-stick granite coatings and matte cast-iron textures.',
          'Clears empty space inside dual side-handles and slotted spatulas.',
        ],
      },
      {
        heading: '2. Combo Set Arrangement for Amazon & Flipkart Home',
        content:
          '3-piece cookware sets and dinnerware bundles require crisp transparent layering so stacked bowls, plates, and spoons align cleanly on pure white.',
      },
    ],
    rejectionChecklist: [
      'Mirror steel rim partially eaten away by bright-white thresholding',
      'Tempered glass lid rendered opaque or jagged',
      'Hanging loop inside pan handle left filled with grey backdrop',
      'Countertop reflection visible along bottom base',
    ],
    faqs: [
      {
        question: 'Does it preserve transparent glass lids on kadhais and casseroles?',
        answer:
          'Yes, alpha edge preservation keeps stainless steel lid rims and steam-vent knobs intact while clearing the backdrop.',
      },
      {
        question: 'Can it separate reflective stainless steel flasks and pressure cookers?',
        answer:
          'Yes. Specular steel curvature stays realistic while removing kitchen or studio clutter.',
      },
      {
        question: 'Can I place my cookware cutout on a warm modular kitchen countertop?',
        answer:
          'Yes—export transparent PNG and render lifestyle cooking scenes inside ZeperAI Studio.',
      },
    ],
    relatedSlugs: [
      'copper-utensils-and-jugs',
      'water-bottles-and-flasks',
      'cleaning-supplies-and-mops',
      'amazon-india-products',
    ],
  },

  'toys-and-baby-products': {
    specs: {
      recommendedResolution: '2000 x 2000 px',
      aspectRatio: '1:1 Square',
      backgroundRule: 'Pure White RGB (255, 255, 255)',
      frameOccupancy: '82% to 88%',
      allowedFormats: 'JPEG / PNG',
      maxFileSize: '10 MB',
    },
    guideOverview:
      'Plush soft toys, wooden Montessori puzzles, silicone baby feeders, and strollers require clean, bright cutouts—especially around fuzzy plush fur and thin stroller wheels—to pass FirstCry, Amazon, and Flipkart Toy QC checks.',
    guideSections: [
      {
        heading: '1. Fluffy Plush Fur & Montessori Wooden Blocks',
        content:
          'Soft teddy fur and felt busy-boards have fuzzy edges that turn blocky with manual lasso tools. Alpha matting keeps soft plush outlines natural while keeping bright BPA-free silicone and pastel wood colors vibrant.',
        bulletPoints: [
          'Maintains soft fur outlines on stuffed animals and baby blankets.',
          'Clears gaps between stroller spokes, wooden wheel axles, and crib bars.',
          'Meets FirstCry and Amazon Toys strict pure-white hero standards.',
        ],
      },
      {
        heading: '2. Multi-Piece Educational Play Set Layouts',
        content:
          'Building block kits and STEM toy sets need clean cutout isolation for each piece so parents immediately see every included item in the main image.',
      },
    ],
    rejectionChecklist: [
      'Plush fur silhouette cut harshly like plastic',
      'Spaces between stroller frame bars or wheel spokes not cleared',
      'Pastel baby colors oversaturated or washed out',
      'Floor playmat border left under toy base',
    ],
    faqs: [
      {
        question: 'Does it preserve soft fluffy edges on teddy bears and plush cushions?',
        answer:
          'Yes! Sub-pixel alpha matting keeps soft fur transitions smooth instead of jagged.',
      },
      {
        question: 'Are exported photos ready for FirstCry and Amazon Toys?',
        answer:
          'Yes, Pure White RGB (255, 255, 255) exports meet FirstCry, Amazon, and Flipkart catalog guidelines.',
      },
      {
        question: 'Can it clean baby strollers and high chairs?',
        answer:
          'Yes, open frame spaces between stroller legs and safety bars are cleared automatically.',
      },
    ],
    relatedSlugs: [
      'baby-clothing-and-rompers',
      'books-and-educational-kits',
      'flipkart-meesho-sellers',
      'amazon-india-products',
    ],
  },

  'amazon-fba-hero-images': {
    specs: {
      recommendedResolution: '2000 x 2000 px (3000 x 3000 px supported)',
      aspectRatio: '1:1 Square',
      backgroundRule: 'Pure RGB (255, 255, 255) / Hex #FFFFFF Mandatory',
      frameOccupancy: '85% minimum diagonal/longest-edge fill',
      allowedFormats: 'sRGB JPEG (.jpg) / PNG (.png)',
      maxFileSize: '10 MB',
    },
    guideOverview:
      'Amazon FBA Private Label sellers across Amazon.in, Amazon.com, and Amazon.co.uk lose thousands in PPC impressions when automated bots suppress main images for off-white corners, text badges, or low resolution under 1000px.',
    guideSections: [
      {
        heading: '1. Passing Amazon Automated Bot Checks Across Global Marketplaces',
        content:
          'Amazon’s listing suppression crawler samples corner and perimeter pixels for true RGB (255, 255, 255). Even a subtle #FEFEFC studio sweep triggers "Main Image Quality Alert" in Seller Central. Our Pure White export locks every perimeter pixel to exact #FFFFFF.',
        bulletPoints: [
          'Zero corner vignetting, light-box seams, or compression halos.',
          'Maintains 2000px+ scale so Amazon hover-zoom activates automatically.',
          'Ideal for wholesale FBA private-label brands launching 10–100 ASINs.',
        ],
      },
      {
        heading: '2. Main Hero vs. 7-Slot Secondary Infographic Workflow',
        content:
          'Keep slot #1 100% compliant pure white, then use your transparent PNG cutout to build high-CTR secondary infographics, lifestyle scenes, and A+ Brand Story banners inside ZeperAI Studio.',
      },
    ],
    rejectionChecklist: [
      'Studio light-box seam creating RGB (252, 252, 252) off-white corners',
      'Product occupying under 80% of square canvas',
      'Any text, badge, or packaging callout added onto Slot #1 outside packaging',
      'Low resolution preventing Amazon 3x zoom magnification',
    ],
    faqs: [
      {
        question: 'Does the Pure White export guarantee RGB (255, 255, 255) on all four corners?',
        answer:
          'Yes. The white background canvas is composited mathematically at exact Hex #FFFFFF / RGB (255, 255, 255).',
      },
      {
        question: 'Can I use this for Amazon US, UK, UAE, and India FBA listings?',
        answer:
          'Yes—Amazon’s pure white main-image policy and 85% frame rule apply identically across all global Seller Central regions.',
      },
      {
        question: 'How do I create lifestyle secondary photos after exporting my hero shot?',
        answer:
          'Download the Transparent PNG version and upload it to ZeperAI Studio to generate studio and home-use secondary gallery images.',
      },
    ],
    relatedSlugs: [
      'amazon-india-products',
      'flipkart-meesho-sellers',
      'blinkit-zepto-products',
      'electronics-and-cables',
    ],
  },

  'jiomart-kirana-products': {
    specs: {
      recommendedResolution: '1000 x 1000 px or 1200 x 1200 px',
      aspectRatio: '1:1 Square',
      backgroundRule: 'Pure White RGB (255, 255, 255)',
      frameOccupancy: '85% front pack visibility',
      allowedFormats: 'JPEG / PNG',
      maxFileSize: '5 MB',
    },
    guideOverview:
      'JioMart and hyperlocal kirana catalogs rely on clear, front-facing staple packs—atta bags, cooking oil jerrycans, pulse pouches, and detergent boxes—where MRP, net weight, and brand name must read instantly on budget Android screens.',
    guideSections: [
      {
        heading: '1. Heavy Staples, Oil Bottles & Translucent Plastic Jerrycans',
        content:
          '5L cooking oil cans and 5kg/10kg atta bags are often shot on warehouse pallets or kirana shelves. Browser segmentation clears cluttered storeroom backdrops cleanly while keeping oil levels and handle cutouts sharp.',
        bulletPoints: [
          'Clears enclosed carry-handle slots on 5L edible oil jerrycans.',
          'Removes warehouse floor dust and shelf price stickers behind packs.',
          'Delivers fast-loading square images optimized for JioMart mobile grids.',
        ],
      },
      {
        heading: '2. Brand-Consistent Kirana & Regional FMCG Onboarding',
        content:
          'Regional papad, pickle, and namkeen brands onboarding to JioMart can convert smartphone photos into uniform white-background catalog images without studio fees.',
      },
    ],
    rejectionChecklist: [
      'Kirana shelf edges or warehouse tiles visible behind bag',
      'Carry-handle cutout on oil jerrycan left un-cleared',
      'Net weight (1kg/5L) clipped or unreadable',
      'Yellowish indoor bulb tint on background surface',
    ],
    faqs: [
      {
        question: 'Can it clean 5L edible oil cans with hollow side handles?',
        answer:
          'Yes, the enclosed space inside molded plastic jerrycan handles is automatically separated and cleared.',
      },
      {
        question: 'Does it fix yellow indoor bulb backgrounds from warehouse photos?',
        answer:
          'Yes—the warm background is completely replaced with pure RGB (255, 255, 255) white.',
      },
      {
        question: 'Is there any watermark on the free tier?',
        answer:
          'Zero watermarks. Both transparent PNG and pure white exports are completely unbranded.',
      },
    ],
    relatedSlugs: [
      'swiggy-instamart-groceries',
      'blinkit-zepto-products',
      'packaged-spices-and-masala',
      'cleaning-supplies-and-mops',
    ],
  },

  'tata-1mg-pharma-products': {
    specs: {
      recommendedResolution: '1500 x 1500 px',
      aspectRatio: '1:1 Square',
      backgroundRule: 'Pure White RGB (255, 255, 255)',
      frameOccupancy: '85% strip or carton coverage',
      allowedFormats: 'JPEG / PNG',
      maxFileSize: '8 MB',
    },
    guideOverview:
      'Tata 1mg, Apollo 24/7, and PharmEasy enforce strict clinical clarity on OTC medicine cartons, aluminum blister strips, medical glucometers, and syrup bottles so pharmacists and patients can verify composition and dosage effortlessly.',
    guideSections: [
      {
        heading: '1. Metallic Aluminum Blister Strips & Translucent PVC Pockets',
        content:
          'Blister strips reflect overhead lights across shiny silver foil and clear PVC tablet domes. Neural matting isolates curved strip corners cleanly without eating into silver foil edges or translucent gel capsules.',
        bulletPoints: [
          'Keeps composition mg strengths, Rx symbols, and manufacturer logos sharp.',
          'Separates clear plastic measuring cups sitting atop cough syrup caps.',
          'Removes pharmacy counter shadows under BP monitors and nebulizers.',
        ],
      },
      {
        heading: '2. Multi-Angle Packshots for Healthcare Trust',
        content:
          'Online pharmacy buyers check front, back composition, and strip-back views. Clean white cutouts keep every medical angle consistent and legible.',
      },
    ],
    rejectionChecklist: [
      'Silver blister foil highlights confused with white background',
      'Dosage or generic salt composition text degraded',
      'Clear measuring cap missing from syrup bottle top',
      'Pharmacy counter or acrylic stand visible behind box',
    ],
    faqs: [
      {
        question: 'Does it preserve transparent plastic measuring cups on syrup bottles?',
        answer:
          'Yes—translucent dosing cups and bottle necks retain clean specular outlines without getting erased.',
      },
      {
        question: 'Can it clean shiny silver tablet blister strips?',
        answer:
          'Yes, shooting blister strips over a matte dark-grey mat lets the tool trace crisp foil edges cleanly.',
      },
      {
        question: 'Are exported images compliant with Tata 1mg and Apollo 24/7?',
        answer:
          'Yes, Pure White RGB (255, 255, 255) square exports meet clinical catalog ingestion requirements.',
      },
    ],
    relatedSlugs: [
      'ayurvedic-supplements',
      'cosmetics-and-skincare',
      'amazon-india-products',
      'hair-care-and-shampoos',
    ],
  },

  'ajio-footwear-apparel': {
    specs: {
      recommendedResolution: '1440 x 1920 px (3:4 Fashion) or 2000 x 2000 px',
      aspectRatio: '3:4 Vertical Portrait',
      backgroundRule: 'Pure White RGB (255, 255, 255) or Soft Studio Off-White #F8F8F8',
      frameOccupancy: '85% vertical model or garment coverage',
      allowedFormats: 'JPEG / PNG',
      maxFileSize: '10 MB',
    },
    guideOverview:
      'Reliance Ajio curates urban streetwear, footwear, and contemporary ethnic collections with tight visual consistency across brand tiles. Uncleaned studio seams, visible floor scuffs, or mismatched backdrop tints delay catalog go-live.',
    guideSections: [
      {
        heading: '1. Denim Frays, Streetwear Hoodies & Knitwear Contours',
        content:
          'Oversized tees, distressed denim, and woven sweaters lose credibility if background removers clip frayed hems or soften fabric drape. Alpha segmentation keeps raw textures crisp while clearing seamless studio walls.',
        bulletPoints: [
          'Maintains natural hair curls and cap visors on 3:4 model shots.',
          'Removes studio floor marks around chunky sneakers and boots.',
          'Supports transparent PNG export to match Ajio’s exact brand-partner backdrop hex.',
        ],
      },
      {
        heading: '2. Flat-Lay & Ghost Mannequin Speed for Emerging Labels',
        content:
          'Independent Ajio sellers shooting flat-lays on foam boards can strip room shadows cleanly and standardize every SKU before catalog upload.',
      },
    ],
    rejectionChecklist: [
      'Visible backdrop paper roll seam or floor scuff marks',
      'Distressed denim hems or sweater cuffs clipped harshly',
      'Color temperature mismatch across different model shoots',
      'Stray hanger or clamp edges visible around waist/collar',
    ],
    faqs: [
      {
        question: 'Can it clean both full-body model shots and flat-lay apparel?',
        answer:
          'Yes—both on-model 3:4 portraits and flat-lay garment shots isolate cleanly.',
      },
      {
        question: 'Does it preserve sneaker sole edges on model shots?',
        answer:
          'Yes, it separates shoe soles cleanly from dirty studio floors without cutting into white midsoles.',
      },
      {
        question: 'Can I turn flat garment cutouts into AI model shoots?',
        answer:
          'Yes! Use your transparent cutout inside ZeperAI Studio to generate editorial fashion scenes.',
      },
    ],
    relatedSlugs: [
      'myntra-fashion-catalog',
      'footwear-and-sneakers',
      'sarees-and-ethnic-wear',
      'handbags-and-leather-goods',
    ],
  },

  'sunglasses-and-eyewear': {
    specs: {
      recommendedResolution: '2000 x 2000 px',
      aspectRatio: '1:1 Square (or 4:3 Eyewear Catalog Ratio)',
      backgroundRule: 'Pure White RGB (255, 255, 255) / Transparent PNG',
      frameOccupancy: '85% horizontal frame-to-frame width',
      allowedFormats: 'PNG (Alpha) / JPEG',
      maxFileSize: '10 MB',
    },
    guideOverview:
      'Sunglasses, titanium eyeglasses, and blue-cut frames combine paper-thin wire temples, transparent nose pads, and semi-tinted gradient lenses. Aggressive background tools punch holes straight through tinted lenses or snap ultra-thin gold temples.',
    guideSections: [
      {
        heading: '1. Preserving Semi-Tinted Gradient Lenses & Polarized Sheen',
        content:
          'Gradient amber, smoke, and mirrored lenses transmit part of the background behind them. Neural alpha matting preserves realistic lens tint and subtle sky/softbox reflections while clearing the space around frames and between folded temples.',
        bulletPoints: [
          'Keeps ultra-thin 1mm titanium rims and wire temples continuous.',
          'Preserves translucent silicone nose pads and acetate tortoise patterns.',
          'Clears empty space beneath arched temple arms cleanly.',
        ],
      },
      {
        heading: '2. Zero-Prop Floating Front & 45° Side Angle Shots',
        content:
          'Eyewear marketplaces like Lenskart and Amazon expect front-facing and 45-degree open-temple shots with zero acrylic risers or wax props visible under the bridge.',
      },
    ],
    rejectionChecklist: [
      'Tinted sunglass lenses accidentally turned transparent or patchy',
      'Thin gold/titanium wire temples broken or partially erased',
      'Studio wax or clear acrylic bridge stand left under frame',
      'Uneven shadow behind unfolded side arm',
    ],
    faqs: [
      {
        question: 'Will it erase clear prescription lenses or keep the frame intact?',
        answer:
          'It keeps the full frame, nose pads, and semi-tinted sunglass gradients intact while stripping the outer backdrop cleanly.',
      },
      {
        question: 'Can it handle ultra-thin rimless and gold aviator frames?',
        answer:
          'Yes—shoot thin wire frames against a soft mid-grey backdrop for crisp temple continuity.',
      },
      {
        question: 'How do I showcase eyewear on lifestyle models without a photoshoot?',
        answer:
          'Export the transparent PNG and use ZeperAI Studio to create beach, poolside, or luxury editorial eyewear visuals.',
      },
    ],
    relatedSlugs: [
      'watches-and-smartwatches',
      'jewellery-and-diamonds',
      'myntra-fashion-catalog',
      'handbags-and-leather-goods',
    ],
  },

  'dry-fruits-and-nuts': {
    specs: {
      recommendedResolution: '1500 x 1500 px',
      aspectRatio: '1:1 Square',
      backgroundRule: 'Pure White RGB (255, 255, 255) / Transparent PNG',
      frameOccupancy: '85% pouch or jar coverage',
      allowedFormats: 'PNG / JPEG',
      maxFileSize: '8 MB',
    },
    guideOverview:
      'Almond pouches, cashew vacuum packs, pistachio tins, and transparent window bags rely on appetizing nut visibility. Poor cutouts flatten transparent cellophane windows or chew off bumpy nut silhouettes in loose-pile secondary shots.',
    guideSections: [
      {
        heading: '1. Transparent Window Pouches & Vacuum-Sealed Packs',
        content:
          'Dry-fruit pouches frequently feature a clear cellophane window revealing roasted cashews or California almonds inside. Our segmentation keeps the entire pouch outline and window contents intact without mistaking clear plastic seams for background.',
        bulletPoints: [
          'Keeps zip-lock headers, gold kraft rims, and nut window clarity sharp.',
          'Separates clear PET jars filled with walnuts, dates, or raisins cleanly.',
          'Preserves loose-nut bowl edges for secondary nutritional infographic images.',
        ],
      },
      {
        heading: '2. Festive Dry-Fruit Gift Hampers for Diwali & Corporate Gifting',
        content:
          'Multi-jar gift boxes sell heavily during Q4 Indian festivals. Clean pure-white cutouts keep gold ribbon accents and clear jar lids crisp across Blinkit, Zepto, and Amazon.',
      },
    ],
    rejectionChecklist: [
      'Clear plastic pouch window clipped or turned opaque grey',
      'Table shadow clinging to kraft stand-up pouch bottom',
      'Golden Diwali gift box corners chewed by coarse masking',
      'Weight (250g/500g) or FSSAI mark illegible',
    ],
    faqs: [
      {
        question: 'Does it keep clear plastic window pouches showing almonds and cashews sharp?',
        answer:
          'Yes—the outer kraft or laminated pouch border is traced cleanly while keeping the nuts inside the clear window sharp.',
      },
      {
        question: 'Can I clean open bowls of saffron, pistachios, or dates for secondary photos?',
        answer:
          'Yes, wooden or brass bowls filled with nuts isolate cleanly for lifestyle and infographic banners.',
      },
      {
        question: 'Is this compliant with Blinkit, Zepto, and Amazon Fresh grocery specs?',
        answer:
          'Yes, both transparent PNG and Pure White RGB (255, 255, 255) exports pass quick-commerce and Amazon Fresh checks.',
      },
    ],
    relatedSlugs: [
      'indian-sweets-and-mithai',
      'blinkit-zepto-products',
      'packaged-spices-and-masala',
      'tea-and-coffee-packaging',
    ],
  },

  'pooja-items-and-incense': {
    specs: {
      recommendedResolution: '2000 x 2000 px',
      aspectRatio: '1:1 Square',
      backgroundRule: 'Pure White RGB (255, 255, 255)',
      frameOccupancy: '82% to 88%',
      allowedFormats: 'JPEG / PNG',
      maxFileSize: '10 MB',
    },
    guideOverview:
      'Brass aarti diyas, agarbatti sleeves, dhoop cones, camphor jars, and panchdhatu idols feature intricate lotus engravings, long incense boxes, and golden metallic reflections that frequently get clipped by basic editors.',
    guideSections: [
      {
        heading: '1. Brass Diyas, Bell Handles & Agarbatti Box Proportions',
        content:
          'Tall slim agarbatti boxes and ornate brass aarti stands need balanced square centering with crisp edges. Our model preserves engraved lotus petals, bell chains, and glossy temple metal shine while removing velvet or wooden altar backgrounds.',
        bulletPoints: [
          'Separates brass puja thalis, kalash pots, and kapoor dani handles cleanly.',
          'Keeps long agarbatti cartons sharp without blurring fragrance text.',
          'Clears hollow space inside bell rings and shankh curves.',
        ],
      },
      {
        heading: '2. Festive Puja Samagri Kit Compositions',
        content:
          'Multi-item Navratri and Diwali puja kits convert best when every diya, roli container, and incense pack sits neatly on clean pure white.',
      },
    ],
    rejectionChecklist: [
      'Engraved brass diya rim eroded by shiny highlight reflection',
      'Velvet cloth background stuck inside kalash or bell handle',
      'Tall agarbatti box cropped too tightly at top/bottom',
      'Warm marigold/incense smoke shadows tinting white margins',
    ],
    faqs: [
      {
        question: 'Can it separate shiny brass diyas and pooja bells cleanly?',
        answer:
          'Yes—warm brass highlights and engraved details remain intact while altar cloths or tabletops are stripped.',
      },
      {
        question: 'Can I clean long slim agarbatti and dhoop stick cartons?',
        answer:
          'Yes, long rectangular incense packaging isolates cleanly ready for 1:1 Amazon or Flipkart centering.',
      },
      {
        question: 'How do I stage pooja items in festive Diwali scenes?',
        answer:
          'Export the transparent PNG and drop it into ZeperAI Studio to add warm diya glow, marigold petals, and marble mandir backdrops.',
      },
    ],
    relatedSlugs: [
      'home-decor-and-handicrafts',
      'copper-utensils-and-jugs',
      'indian-sweets-and-mithai',
      'amazon-india-products',
    ],
  },

  'ceramic-pottery-and-planters': {
    specs: {
      recommendedResolution: '2000 x 2000 px',
      aspectRatio: '1:1 Square',
      backgroundRule: 'Pure White RGB (255, 255, 255) / Transparent PNG',
      frameOccupancy: '80% to 85% including foliage or stand',
      allowedFormats: 'PNG / JPEG',
      maxFileSize: '10 MB',
    },
    guideOverview:
      'Glazed ceramic planters, terracotta pots, hand-thrown coffee mugs, and indoor plant + pot combos are often photographed on sunny balconies or nursery shelves—leaving complex foliage leaves and metal plant-stand legs hard to separate manually.',
    guideSections: [
      {
        heading: '1. Glazed Ceramic Rims & Indoor Plant Leaf Matting',
        content:
          'When selling planters styled with snake plants, pothos, or succulents, green foliage overlaps brick walls and garden netting. Neural alpha matting isolates individual leaves and curved stoneware rims cleanly.',
        bulletPoints: [
          'Separates matte terracotta, speckled stoneware, and high-gloss glazes.',
          'Clears empty spaces between thin black metal planter-stand legs.',
          'Preserves mug handle loops and drainage saucer profiles cleanly.',
        ],
      },
      {
        heading: '2. Nursery Balcony-to-Catalog Studio Upgrade',
        content:
          'Remove messy garden tiles in two seconds, export pure white for Ugaoo/Amazon/Pepperfry hero compliance, and use transparent PNGs for bright sunlit living-room corner shots.',
      },
    ],
    rejectionChecklist: [
      'Plant leaves chopped off or fringed with green garden-wall halo',
      'Empty loop inside ceramic mug handle or metal stand left un-cleared',
      'Soil crumbs or wet balcony tiles visible around pot base',
      'Glossy ceramic rim reflection merging into white background',
    ],
    faqs: [
      {
        question: 'Does it work if a live green plant is potted inside the ceramic planter?',
        answer:
          'Yes! Both the glazed ceramic pot and individual plant leaves above the rim are cleanly separated from balcony or nursery backgrounds.',
      },
      {
        question: 'Can it clear the space inside coffee mug handles and wrought-iron stands?',
        answer:
          'Yes, enclosed negative spaces inside mug handles and geometric metal stands are cleared automatically.',
      },
      {
        question: 'Are exports compliant with Pepperfry and Amazon Home & Garden?',
        answer:
          'Yes, Pure White RGB (255, 255, 255) exports meet home-decor marketplace main-image rules.',
      },
    ],
    relatedSlugs: [
      'home-decor-and-handicrafts',
      'kitchenware-and-cookware',
      'clocks-and-wall-art',
      'copper-utensils-and-jugs',
    ],
  },

  'stationery-and-office-supplies': {
    specs: {
      recommendedResolution: '1500 x 1500 px or 2000 x 2000 px',
      aspectRatio: '1:1 Square',
      backgroundRule: 'Pure White RGB (255, 255, 255)',
      frameOccupancy: '82% to 88%',
      allowedFormats: 'JPEG / PNG',
      maxFileSize: '8 MB',
    },
    guideOverview:
      'Spiral notebooks, fountain pens, acrylic desk organizers, and pastel highlighter sets have tiny wire-o binding coils, metallic pen clips, and transparent acrylic trays that standard background tools smudge or break.',
    guideSections: [
      {
        heading: '1. Wire-O Spiral Binding & Metallic Pen Clip Separation',
        content:
          'Spiral-bound planners and sketchbooks feature dozens of tiny metal coil loops along the spine. Alpha matting clears the gaps inside wire spirals cleanly while preserving crisp cover embossing and elastic closure bands.',
        bulletPoints: [
          'Keeps metal wire-o spirals and bookmark ribbons intact.',
          'Separates clear acrylic pen stands and blister-packed marker sets.',
          'Maintains vibrant pastel cover hues and matte paper textures.',
        ],
      },
      {
        heading: '2. Back-to-School & Corporate Desk Bundle Kits',
        content:
          'Pen + diary combo packs sell strongly on Amazon Business and Blinkit. Clean transparent cutouts help you arrange multi-item flat-lays without desk clutter.',
      },
    ],
    rejectionChecklist: [
      'Desk background left inside wire-o spiral notebook loops',
      'Thin silver fountain pen nib or clip chewed away',
      'Clear plastic marker pack edges lost against white backdrop',
      'Yellowish desk lamp shadow degrading white notebook pages',
    ],
    faqs: [
      {
        question: 'Does it clear the gaps inside spiral-bound notebook coils?',
        answer:
          'Yes—high-precision edge matting isolates metal binding wires and clears the small background gaps cleanly.',
      },
      {
        question: 'Can it handle slim pens, brushes, and rulers cleanly?',
        answer:
          'Yes, thin cylindrical items keep sharp nibs, clips, and measurement markings.',
      },
      {
        question: 'Can I place my planner cutout on an aesthetic study desk for ads?',
        answer:
          'Yes, export a transparent PNG and compose minimalist workspace scenes inside ZeperAI Studio.',
      },
    ],
    relatedSlugs: [
      'books-and-educational-kits',
      'toys-and-baby-products',
      'blinkit-zepto-products',
      'amazon-india-products',
    ],
  },

  'bedding-and-curtains': {
    specs: {
      recommendedResolution: '2000 x 2000 px',
      aspectRatio: '1:1 Square',
      backgroundRule: 'Pure White RGB (255, 255, 255) for Packshots / Styled Room for Secondary',
      frameOccupancy: '85% folded pack or cushion spread',
      allowedFormats: 'JPEG / PNG',
      maxFileSize: '10 MB',
    },
    guideOverview:
      'Cotton bedsheets, blackout eyelet curtains, quilted dohars, and embroidered cushion covers are sold either in clear PVC zip bags or styled flat-lays. Clean cutouts preserve piped borders, tassels, and eyelet rings cleanly.',
    guideSections: [
      {
        heading: '1. PVC Zip-Pack Glare & Embroidered Cushion Tassels',
        content:
          'Retail bedsheet packs come in clear PVC zip bags that catch studio ceiling glare, while decorative cushions have corner pom-poms and piping. Our model isolates crisp bag edges and soft textile trims cleanly.',
        bulletPoints: [
          'Keeps tufted cotton, block-print, and jacquard weave sharpness intact.',
          'Preserves cushion corner tassels, fringes, and eyelet curtain rings.',
          'Removes showroom rack edges and floor shadows behind folded sets.',
        ],
      },
      {
        heading: '2. Clean Cutouts for Room Visualization & Swatch Cards',
        content:
          'Export transparent PNGs of your pillow covers and folded quilts to create crisp color-variant thumbnails and clean lifestyle mockups.',
      },
    ],
    rejectionChecklist: [
      'Corner tassels or cushion piping trimmed off by harsh masking',
      'PVC packaging seam blurred into messy grey halo',
      'Bedroom wall shadow left behind hanging curtain panel',
      'Thread count or size label sticker illegible',
    ],
    faqs: [
      {
        question: 'Can it clean bedsheets inside clear plastic retail zip-bags?',
        answer:
          'Yes, it traces the outer PVC bag cleanly while keeping the folded print pattern and insert card sharp.',
      },
      {
        question: 'Does it preserve tassels and pom-poms on boho cushion covers?',
        answer:
          'Yes, soft cotton fringes and pom-poms retain natural edges without blocky cutouts.',
      },
      {
        question: 'Is it compatible with Flipkart, Amazon Home, and Meesho?',
        answer:
          'Yes—Pure White RGB (255, 255, 255) exports satisfy home-furnishing main-image QC rules.',
      },
    ],
    relatedSlugs: [
      'carpets-and-rugs',
      'home-decor-and-handicrafts',
      'flipkart-meesho-sellers',
      'sarees-and-ethnic-wear',
    ],
  },

  'sports-gear-and-fitness-equipment': {
    specs: {
      recommendedResolution: '2000 x 2000 px',
      aspectRatio: '1:1 Square',
      backgroundRule: 'Pure White RGB (255, 255, 255)',
      frameOccupancy: '80% to 88%',
      allowedFormats: 'JPEG / PNG',
      maxFileSize: '10 MB',
    },
    guideOverview:
      'Hex dumbbells, rolled yoga mats, English willow cricket bats, badminton racquets, and resistance bands involve dark matte rubber, thin racquet string meshes, and elongated handles that often get mangled by generic auto-croppers.',
    guideSections: [
      {
        heading: '1. Racquet String Meshes, Kettlebell Loops & Rubber Dumbbells',
        content:
          'Badminton and tennis racquets require clearing background behind fine crossed strings without snapping the string grid, while kettlebells and push-up bars have enclosed handle cutouts.',
        bulletPoints: [
          'Clears enclosed spaces inside kettlebell handles and gym-grip loops.',
          'Separates matte black hex dumbbells from dark gym rubber flooring.',
          'Preserves cork/TPE yoga mat rolls, carrying straps, and bat grain stickers.',
        ],
      },
      {
        heading: '2. Full-Length Bat & Barbell Framing Without Edge Clipping',
        content:
          'Long cricket bats and skipping ropes stay crisp end-to-end when isolated as transparent PNGs before centering onto a 2000x2000 pure white square.',
      },
    ],
    rejectionChecklist: [
      'Gym rubber floor blending into black cast-iron kettlebell base',
      'Kettlebell or resistance-band handle loop left un-cleared',
      'Racquet frame edges chipped around string grommets',
      'Cricket bat toe or handle grip cropped near border',
    ],
    faqs: [
      {
        question: 'How do I separate black dumbbells shot on dark gym rubber mats?',
        answer:
          'Place black fitness gear on a light grey or concrete floor before shooting for sharp separation onto pure white.',
      },
      {
        question: 'Does it clear the empty loop inside kettlebell handles and resistance bands?',
        answer:
          'Yes, enclosed inner handle loops and band circles are detected and removed automatically.',
      },
      {
        question: 'Can I turn my fitness gear cutout into high-energy gym ad banners?',
        answer:
          'Yes—export the transparent PNG and stage it in dramatic gym lighting using ZeperAI Studio.',
      },
    ],
    relatedSlugs: [
      'footwear-and-sneakers',
      'water-bottles-and-flasks',
      'automotive-accessories-and-helmets',
      'amazon-india-products',
    ],
  },

  'pet-food-and-accessories': {
    specs: {
      recommendedResolution: '1500 x 1500 px or 2000 x 2000 px',
      aspectRatio: '1:1 Square',
      backgroundRule: 'Pure White RGB (255, 255, 255) / Transparent PNG',
      frameOccupancy: '85% kibble bag or accessory coverage',
      allowedFormats: 'JPEG / PNG',
      maxFileSize: '8 MB',
    },
    guideOverview:
      'Pet food kibble bags, dog harnesses, braided rope chew toys, cat scratchers, and grooming brushes combine heavy stand-up sacks, metal leash clasps, and sisal rope textures that need crisp cutouts for Supertails, Heads Up For Tails, and Amazon Pets.',
    guideSections: [
      {
        heading: '1. Kibble Sacks, Harness Webbing & Sisal Rope Toys',
        content:
          '3kg–10kg dog food bags slump slightly at the base, while nylon harnesses and braided rope toys have complex straps and frayed rope tassels. Alpha matting preserves every frayed rope end and metal snap-hook cleanly.',
        bulletPoints: [
          'Clears enclosed loops inside dog harnesses, collars, and steel bowls.',
          'Keeps kibble bag nutritional charts and breed badges sharp.',
          'Preserves rubber grooming brush bristles and sisal rope fibers.',
        ],
      },
      {
        heading: '2. Clean Cutouts for Pet Bundle & Subscription Ads',
        content:
          'Combine treats, shampoos, and toys into cohesive puppy-starter kit graphics using transparent PNG exports.',
      },
    ],
    rejectionChecklist: [
      'Empty space inside dog harness straps or collar loops not cleared',
      'Fuzzy sisal rope chew-toy ends turned jagged',
      'Heavy kibble bag shadow darkening bottom white perimeter',
      'Weight (kg) and life-stage text blurry on thumbnail',
    ],
    faqs: [
      {
        question: 'Does it clear the background inside pet collars and step-in harnesses?',
        answer:
          'Yes—interior loops inside harnesses, leashes, and steel feeding bowls are cleared automatically.',
      },
      {
        question: 'Can it handle fuzzy cat trees and frayed cotton rope toys?',
        answer:
          'Yes, fine plush fabric and rope fibers retain natural texture along the border.',
      },
      {
        question: 'Are exports compliant with Supertails, HUFT, and Amazon Pet Supplies?',
        answer:
          'Yes, Pure White RGB (255, 255, 255) and Transparent PNG exports match major Indian pet marketplace standards.',
      },
    ],
    relatedSlugs: [
      'blinkit-zepto-products',
      'toys-and-baby-products',
      'cleaning-supplies-and-mops',
      'amazon-india-products',
    ],
  },

  'indian-sweets-and-mithai': {
    specs: {
      recommendedResolution: '1500 x 1500 px',
      aspectRatio: '1:1 Square',
      backgroundRule: 'Pure White RGB (255, 255, 255) or Transparent PNG for Swiggy/Zomato/Blinkit',
      frameOccupancy: '85% open or closed mithai box',
      allowedFormats: 'PNG (Alpha) / JPEG',
      maxFileSize: '8 MB',
    },
    guideOverview:
      'Kaju katli silver varq, saffron motichoor ladoos, baklava tins, and festive Diwali gift hampers rely on mouth-watering gold foil textures and open-lid box displays. Muddy shadows or dull color shifts kill appetite appeal.',
    guideSections: [
      {
        heading: '1. Preserving Silver Varq, Pistachio Garnish & Gold Foil Boxes',
        content:
          'Festive mithai boxes feature embossed gold-foil lids and glistening ghee-rich sweets inside open trays. Neural matting protects delicate silver leaf highlights and pistachio toppings without washing out warm saffron hues.',
        bulletPoints: [
          'Separates open-lid rigid gift boxes and partitioned sweet trays cleanly.',
          'Removes sweet-shop glass counter glare and warm tungsten tint.',
          'Exports transparent PNGs ideal for Blinkit, Zepto, and Swiggy festive banners.',
        ],
      },
      {
        heading: '2. Corporate Diwali Hamper & Assorted Box Scaling',
        content:
          'Clean cutouts let regional mithai brands launch 20+ festival gift box SKUs rapidly on quick-commerce platforms without expensive seasonal reshoots.',
      },
    ],
    rejectionChecklist: [
      'Silver varq on kaju katli mistaken for grey background noise',
      'Gold ribbon bow on hamper clipped unevenly',
      'Display tray glare or shop-glass reflection remaining',
      'Warm yellow shop-light cast turning background off-white',
    ],
    faqs: [
      {
        question: 'Can it clean open-lid sweet boxes photographed at a 45-degree angle?',
        answer:
          'Yes—both angled open-lid mithai boxes and top-down tray flat-lays separate cleanly.',
      },
      {
        question: 'Does it dull the golden colour of motichoor ladoo or jalebi?',
        answer:
          'No. Only background pixels are removed; food saturation and warm appetizing highlights stay untouched.',
      },
      {
        question: 'How do I create festive Diwali table scenes for Instagram ads?',
        answer:
          'Export a transparent PNG and drop it into ZeperAI Studio to add warm diyas, brass trays, and festive bokeh.',
      },
    ],
    relatedSlugs: [
      'dry-fruits-and-nuts',
      'blinkit-zepto-products',
      'swiggy-instamart-groceries',
      'pooja-items-and-incense',
    ],
  },

  'lighting-and-chandeliers': {
    specs: {
      recommendedResolution: '2000 x 2000 px',
      aspectRatio: '1:1 Square',
      backgroundRule: 'Pure White RGB (255, 255, 255) / Transparent PNG',
      frameOccupancy: '80% to 85%',
      allowedFormats: 'PNG (Alpha) / JPEG',
      maxFileSize: '10 MB',
    },
    guideOverview:
      'Crystal chandeliers, glass pendant lamps, warm-white LED bulbs, and floor lamps feature suspended chains, clear glass globes, and glowing filaments. Poor masking wipes out clear bulb glass or leaves dark ceiling walls trapped behind crystal drops.',
    guideSections: [
      {
        heading: '1. Clear Glass Globes, Crystal Drops & Hanging Chains',
        content:
          'Lighting fixtures photographed switched off or dimly lit show complex wire arms and crystal prisms against room walls. Alpha matting clears negative space between chandelier arms while preserving translucent glass shades.',
        bulletPoints: [
          'Keeps clear borosilicate glass shades and brass lamp stems intact.',
          'Clears gaps inside tripod floor-lamp legs and hanging chain links.',
          'Isolates LED bulb boxes and smart RGB strip reels cleanly.',
        ],
      },
      {
        heading: '2. Clean Cutouts for Interior Lighting Moodboards',
        content:
          'Transparent PNG cutouts let lighting brands showcase how pendant lamps look over dining tables or minimalist bedrooms via ZeperAI Studio.',
      },
    ],
    rejectionChecklist: [
      'Room wall left trapped between chandelier arms or tripod legs',
      'Clear glass globe shade accidentally deleted',
      'Warm bulb glow halo bleeding into white perimeter',
      'Ceiling canopy or suspension cord clipped unevenly',
    ],
    faqs: [
      {
        question: 'Does it clear the background between chandelier arms and hanging chains?',
        answer:
          'Yes—spaces between curved metal arms, hanging rods, and tripod legs are automatically cleared.',
      },
      {
        question: 'Should I photograph glass pendant lamps switched on or off?',
        answer:
          'Softly lit or unlit against a neutral grey wall yields the sharpest glass edge retention.',
      },
      {
        question: 'Can it clean retail LED bulb packaging boxes too?',
        answer:
          'Yes, both cardboard bulb cartons and physical fixtures separate cleanly onto Pure White RGB (255, 255, 255).',
      },
    ],
    relatedSlugs: [
      'home-decor-and-handicrafts',
      'clocks-and-wall-art',
      'electronics-and-cables',
      'ceramic-pottery-and-planters',
    ],
  },

  'luggage-and-travel-bags': {
    specs: {
      recommendedResolution: '2000 x 2000 px',
      aspectRatio: '1:1 Square',
      backgroundRule: 'Pure White RGB (255, 255, 255)',
      frameOccupancy: '85% vertical trolley height',
      allowedFormats: 'JPEG / PNG',
      maxFileSize: '10 MB',
    },
    guideOverview:
      'Polycarbonate cabin trolleys, duffel bags, and trekking rucksacks feature glossy hardshell reflections, extended telescopic twin-rod handles, and 360-degree spinner wheels where floor gaps and handle slots must be cleanly separated.',
    guideSections: [
      {
        heading: '1. Telescopic Handle Gaps & 360° Spinner Wheel Clearances',
        content:
          'When luggage is photographed with its telescopic handle extended, the large open gap between the two aluminum rods must be cleared cleanly. Similarly, the space between paired spinner wheels must show pure white—never dark studio floor.',
        bulletPoints: [
          'Clears gaps between twin telescopic handle rods and carry grips.',
          'Separates dark rubber spinner wheels cleanly without chopping wheel treads.',
          'Tames harsh studio bounce on glossy polycarbonate and ABS shells.',
        ],
      },
      {
        heading: '2. 3-Piece Cabin/Check-In Combo Set Composition',
        content:
          'Staggered 20"/24"/28" luggage sets convert best when every suitcase overlaps cleanly on a uniform horizon line without mismatched floor shadows.',
      },
    ],
    rejectionChecklist: [
      'Background left un-cleared between telescopic handle tubes',
      'Black spinner wheels merged into dark floor shadow',
      'Glossy polycarbonate rim washed out into white backdrop',
      'Cropped handle top or bottom wheel edge',
    ],
    faqs: [
      {
        question: 'Does it clear the open space between extended telescopic handle rods?',
        answer:
          'Yes—both side carry-handle loops and extended telescopic handle gaps are cleared automatically.',
      },
      {
        question: 'Can it handle dark black hardshell suitcases with black wheels?',
        answer:
          'Yes, shooting against a light grey backdrop gives crisp contrast for black polycarbonate shells and rubber caster wheels.',
      },
      {
        question: 'Can I stage my travel bag in airport lounge or mountain scenes?',
        answer:
          'Yes! Export a transparent PNG and composite travel lifestyle ads in seconds inside ZeperAI Studio.',
      },
    ],
    relatedSlugs: [
      'handbags-and-leather-goods',
      'footwear-and-sneakers',
      'amazon-india-products',
      'flipkart-meesho-sellers',
    ],
  },

  'water-bottles-and-flasks': {
    specs: {
      recommendedResolution: '2000 x 2000 px',
      aspectRatio: '1:1 Square',
      backgroundRule: 'Pure White RGB (255, 255, 255) / Transparent PNG',
      frameOccupancy: '85% vertical bottle height',
      allowedFormats: 'PNG / JPEG',
      maxFileSize: '10 MB',
    },
    guideOverview:
      'Vacuum-insulated stainless steel flasks, pastel powder-coated tumblers, protein shakers, and transparent hydration trackers present cylindrical vertical edges, carry-loop lids, and bright metallic rim highlights that often bow or fray with basic tools.',
    guideSections: [
      {
        heading: '1. Straight Vertical Cylinders, Straw Lids & Carry Loops',
        content:
          'Even tiny wavy edge artifacts on tall straight bottle silhouettes look glaring on mobile screens. Sub-pixel segmentation preserves crisp vertical edges, flip-straw caps, and open carry-loop handles without biting into brushed steel.',
        bulletPoints: [
          'Keeps matte powder-coat gradients and laser-engraved logos crisp.',
          'Clears enclosed carry-handle loops on trekking flasks and sippers.',
          'Preserves translucent Tritan bottle bodies showing ml measurement ticks.',
        ],
      },
      {
        heading: '2. Clean Cutouts for Color-Variant Carousel Grids',
        content:
          'Hydration brands often launch 8–12 pastel shades per bottle model. Clean PNG cutouts let you build side-by-side color-picker galleries effortlessly.',
      },
    ],
    rejectionChecklist: [
      'Carry-loop gap in bottle cap left filled with grey background',
      'Brushed steel vertical edge wavy or nibbled',
      'Clear Tritan plastic body turned murky grey',
      'Cap strap or silicone sleeve seam jagged',
    ],
    faqs: [
      {
        question: 'Does it preserve transparent Tritan sipper bottles with ml markings?',
        answer:
          'Yes, alpha-edge matting keeps clear plastic edges and printed volume scales sharp while removing the tabletop behind.',
      },
      {
        question: 'Can it clear the loop inside carabiner or carry-handle flask caps?',
        answer:
          'Yes, open loop caps and hinged handles are cleared automatically.',
      },
      {
        question: 'Can I generate outdoor hiking or office desk scenes for my bottle?',
        answer:
          'Yes—download the transparent PNG and drop it into ZeperAI Studio for instant lifestyle scenes.',
      },
    ],
    relatedSlugs: [
      'copper-utensils-and-jugs',
      'kitchenware-and-cookware',
      'sports-gear-and-fitness-equipment',
      'blinkit-zepto-products',
    ],
  },

  'perfumes-and-fragrances': {
    specs: {
      recommendedResolution: '2400 x 2400 px',
      aspectRatio: '1:1 Square',
      backgroundRule: 'Transparent PNG or Pure White RGB (255, 255, 255)',
      frameOccupancy: '80% flacon vertical height',
      allowedFormats: 'PNG (24-bit Alpha) / JPEG',
      maxFileSize: '12 MB',
    },
    guideOverview:
      'Luxury Eau de Parfum flacons, cut-crystal attar bottles, and minimalist apothecary mists feature thick beveled glass bases, golden atomizers, and tinted perfume liquid. Coarse masking turns crystal bases muddy and destroys luxury shelf appeal.',
    guideSections: [
      {
        heading: '1. Beveled Crystal Glass & Metallic Atomizer Sprayers',
        content:
          'Clear glass perfume bottles refract dark or light surfaces along thick bottom glass bases. Sub-pixel alpha matting keeps glass edges jewel-sharp and metallic gold/silver collars gleaming without stripping liquid warmth.',
        bulletPoints: [
          'Maintains beveled glass refraction and clear acrylic cap silhouettes.',
          'Separates delicate hanging tassels on traditional attar decanters.',
          'Keeps fine embossed serif bottle typography 100% readable.',
        ],
      },
      {
        heading: '2. Turning White-Box Bottles into Luxury Editorial Campaigns',
        content:
          'Perfumes sell on emotion and mood. Pair your transparent PNG cutout with ZeperAI Studio to generate wet black slate, sunset travertine, or floral botanical visuals without hiring a prop stylist.',
      },
    ],
    rejectionChecklist: [
      'Thick clear glass bottle base erased or chipped at bottom corners',
      'Metallic gold cap merged into bright studio reflection',
      'Rigid gift box shadow bleeding into white border',
      'Bottle label contrast degraded by harsh threshold cut',
    ],
    faqs: [
      {
        question: 'Will clear glass perfume bottles look natural on white or dark backdrops?',
        answer:
          'Yes—shooting clear flacons against a clean mid-grey card produces crisp glass edges that composite cleanly onto white or dark luxury sets.',
      },
      {
        question: 'Does it preserve decorative ribbons and gold medallions on attar bottles?',
        answer:
          'Yes, ribbons, chains, and fine metal medallions stay intact without blurry edges.',
      },
      {
        question: 'Can I place my perfume cutout into moody luxury scenes?',
        answer:
          'Yes—export transparent PNG and launch ZeperAI Studio to render high-converting fragrance campaign visuals.',
      },
    ],
    relatedSlugs: [
      'cosmetics-and-skincare',
      'nykaa-purplle-cosmetics',
      'mens-grooming-and-beard-oils',
      'jewellery-and-diamonds',
    ],
  },

  'mens-grooming-and-beard-oils': {
    specs: {
      recommendedResolution: '2000 x 2000 px',
      aspectRatio: '1:1 Square',
      backgroundRule: 'Pure White RGB (255, 255, 255) / Transparent PNG',
      frameOccupancy: '82% to 88%',
      allowedFormats: 'JPEG / PNG',
      maxFileSize: '10 MB',
    },
    guideOverview:
      'Men’s beard oils, charcoal face wash tubes, matte hair waxes, and safety razors rely heavily on bold matte-black packaging, dark amber dropper bottles, and polished chrome blades. Clean contrast makes D2C grooming kits stand out immediately.',
    guideSections: [
      {
        heading: '1. Matte Black Tubes, Amber Droppers & Chrome Razor Blades',
        content:
          'Matte charcoal packaging and chrome safety razors sit at opposite extremes of reflectivity. Our neural model preserves sharp tube crimps, rubberized trimmer grips, and thin razor guard combs without grey edge halos.',
        bulletPoints: [
          'Keeps matte black cartons crisp against pure RGB (255, 255, 255) white.',
          'Separates boar-bristle wooden beard brushes without clipping bristle tips.',
          'Isolates multi-piece grooming gift kits cleanly for Amazon & Nykaa Man.',
        ],
      },
      {
        heading: '2. High-Contrast Social Ads for Men’s D2C Kits',
        content:
          'Men’s grooming Meta ads perform strongly on dark slate, concrete, or cedarwood scenes. Start with one clean transparent PNG cutout to spin up dozens of ad variations.',
      },
    ],
    rejectionChecklist: [
      'Boar bristle beard brush edges cut choppy',
      'Amber glass bottle shoulder haloed with studio light glare',
      'Tube top crimp uneven or blurred',
      'Dark background residue stuck between trimmer comb teeth',
    ],
    faqs: [
      {
        question: 'Does it preserve individual bristle tips on wooden beard brushes and combs?',
        answer:
          'Yes, sub-pixel alpha detection keeps brush bristles and fine-tooth wooden combs crisp.',
      },
      {
        question: 'Can it clean shiny chrome safety razors and metal trimmers?',
        answer:
          'Yes, chrome handles and trimmer blades separate cleanly without erasing bright specular edges.',
      },
      {
        question: 'Are exports compliant with Amazon, Nykaa Man, and Blinkit?',
        answer:
          'Yes—Pure White RGB (255, 255, 255) exports meet every Indian marketplace grooming standard.',
      },
    ],
    relatedSlugs: [
      'hair-care-and-shampoos',
      'perfumes-and-fragrances',
      'cosmetics-and-skincare',
      'nykaa-purplle-cosmetics',
    ],
  },

  'baby-clothing-and-rompers': {
    specs: {
      recommendedResolution: '1500 x 2000 px (3:4) or 2000 x 2000 px (1:1)',
      aspectRatio: '3:4 Vertical or 1:1 Square',
      backgroundRule: 'Pure White RGB (255, 255, 255)',
      frameOccupancy: '85% garment coverage',
      allowedFormats: 'JPEG / PNG',
      maxFileSize: '8 MB',
    },
    guideOverview:
      'Organic muslin jablas, snap-button rompers, knit booties, and swaddle wraps feature ultra-soft pastel whites, pale pinks, and cream cotton prints that easily blend into light studio sweeps if background segmentation lacks fine tonal sensitivity.',
    guideSections: [
      {
        heading: '1. Pastel Muslin Cottons & Soft Lace Trims',
        content:
          'Babywear palettes favor soft ivory, mint, and butter-yellow—colors dangerously close to white backdrops. Shooting flat-lays on a pale slate or kraft mat lets our model preserve delicate cotton piping and lace collars cleanly.',
        bulletPoints: [
          'Maintains soft ribbed cuffs, snap-button plackets, and tiny hood ears.',
          'Removes crib sheets, wooden hangers, and flat-lay table surfaces.',
          'Meets FirstCry, Hopscotch, and Myntra Kids apparel standards.',
        ],
      },
      {
        heading: '2. Multi-Pack Onesie & Gift Hamper Layout Speed',
        content:
          'Newborn 5-piece hospital kits sell on clean flat-lay arrangement. Isolate each romper cleanly as a transparent PNG for tidy gift-set layouts.',
      },
    ],
    rejectionChecklist: [
      'Ivory or cream cotton sleeve washed out into white canvas',
      'Lace collar trim or knitted bootie fuzz clipped harshly',
      'Plastic retail hanger hook left sticking out of neckline',
      'Flat-lay bedsheet wrinkles visible around garment border',
    ],
    faqs: [
      {
        question: 'How do I get clean cutouts for ivory or white baby rompers?',
        answer:
          'Lay white or pastel garments flat on a medium-tone grey or blue cotton sheet before snapping your photo; the tool separates the edges cleanly onto pure white.',
      },
      {
        question: 'Can it clean hanging rompers by removing the background around the hanger?',
        answer:
          'Yes, it strips bedroom or showroom walls cleanly while keeping delicate collars sharp.',
      },
      {
        question: 'Is this suitable for FirstCry and Amazon Baby apparel specs?',
        answer:
          'Yes—both 1:1 pure white JPEGs and transparent PNGs export ready for FirstCry and Amazon.',
      },
    ],
    relatedSlugs: [
      'toys-and-baby-products',
      'sarees-and-ethnic-wear',
      'myntra-fashion-catalog',
      'bedding-and-curtains',
    ],
  },

  'clocks-and-wall-art': {
    specs: {
      recommendedResolution: '2000 x 2000 px',
      aspectRatio: '1:1 Square',
      backgroundRule: 'Pure White RGB (255, 255, 255) / Transparent PNG',
      frameOccupancy: '85% frame border fill',
      allowedFormats: 'JPEG / PNG',
      maxFileSize: '10 MB',
    },
    guideOverview:
      'Minimalist wall clocks, Roman-numeral skeleton iron clocks, 3-panel canvas prints, and framed botanical posters must have dead-straight rectangular edges—and open skeleton clocks must clear the wall behind every spoke and numeral.',
    guideSections: [
      {
        heading: '1. Open Skeleton Metal Clocks & Circular Dial Symmetry',
        content:
          'Wrought-iron skeleton clocks have open gaps between every Roman numeral and clock hand. Browser matting removes painted wall plaster through all open dial segments while keeping thin brass hands intact.',
        bulletPoints: [
          'Keeps wooden and aluminum gallery-frame corners crisp and un-chamfered.',
          'Clears wall texture inside open metal sunburst and Roman-numeral clocks.',
          'Removes leaning wall shadows behind framed canvas triptychs.',
        ],
      },
      {
        heading: '2. Staging Wall Art in Mockup Living Rooms',
        content:
          'Buyers struggle to judge 24-inch vs 36-inch wall art on plain white alone. Export transparent PNGs to preview your clocks and frames above realistic sofas in ZeperAI Studio.',
      },
    ],
    rejectionChecklist: [
      'Wall paint left inside open metal clock numeral cutouts',
      'Rectangular canvas frame edges turned wavy or skewed',
      'Heavy downward drop shadow under frame bottom',
      'Glass frame reflection hiding artwork colors',
    ],
    faqs: [
      {
        question: 'Does it clear the wall visible inside open metal Roman-numeral clocks?',
        answer:
          'Yes—spaces between outer iron rings, numerals, and spokes are automatically cleared.',
      },
      {
        question: 'Can it keep crisp 90-degree corners on framed canvas prints?',
        answer:
          'Yes, rectangular picture frames retain straight borders without rounded-off corners.',
      },
      {
        question: 'Can I preview my wall art on sofa or bedroom walls?',
        answer:
          'Yes, export your transparent PNG and generate room-scale lifestyle scenes in ZeperAI Studio.',
      },
    ],
    relatedSlugs: [
      'home-decor-and-handicrafts',
      'lighting-and-chandeliers',
      'carpets-and-rugs',
      'ceramic-pottery-and-planters',
    ],
  },

  'carpets-and-rugs': {
    specs: {
      recommendedResolution: '2000 x 2000 px',
      aspectRatio: '1:1 Square',
      backgroundRule: 'Pure White RGB (255, 255, 255) / Transparent PNG',
      frameOccupancy: '85% rug area or rolled bundle',
      allowedFormats: 'JPEG / PNG',
      maxFileSize: '12 MB',
    },
    guideOverview:
      'Hand-knotted Kashmiri silk carpets, braided jute dhurries, and tufted cotton bathmats are photographed flat on warehouse concrete or wooden floors. Basic tools slice off hand-knotted fringe tassels along the top and bottom edges.',
    guideSections: [
      {
        heading: '1. Preserving Hand-Knotted Fringe Tassels & Braided Jute Edges',
        content:
          'Tassel fringes define authentic handwoven rugs. Alpha matting isolates individual white cotton fringes cleanly from warehouse tile grout without merging tassels into a solid white bar.',
        bulletPoints: [
          'Keeps scalloped braided jute curves and tufted shag pile edges crisp.',
          'Removes dirty showroom tile lines and concrete floor stains.',
          'Preserves intricate Persian and Kashmiri floral borders cleanly.',
        ],
      },
      {
        heading: '2. Angled Perspective & Room Placement Ads',
        content:
          'Angled overhead rug shots composite cleanly onto clean hardwood or marble floors inside ZeperAI Studio so shoppers see real weave scale.',
      },
    ],
    rejectionChecklist: [
      'Hand-knotted cotton fringes amputated along rug ends',
      'Warehouse tile grout lines visible near border corners',
      'Braided round jute curves clipped unevenly',
      'Rug corner folded or shadowed into dark margin',
    ],
    faqs: [
      {
        question: 'Does it keep delicate white cotton fringes at the ends of carpets intact?',
        answer:
          'Yes—shooting tasseled rugs on a medium-toned wood or grey floor lets the model preserve every individual fringe cleanly.',
      },
      {
        question: 'Can it clean round braided jute rugs and curved bathmats?',
        answer:
          'Yes, circular and scalloped rug silhouettes separate smoothly with zero jagged stepping.',
      },
      {
        question: 'Are exports suitable for Pepperfry, Amazon, and Etsy?',
        answer:
          'Yes, both high-res transparent PNGs and RGB (255, 255, 255) white JPEGs meet global home-decor standards.',
      },
    ],
    relatedSlugs: [
      'bedding-and-curtains',
      'home-decor-and-handicrafts',
      'clocks-and-wall-art',
      'ceramic-pottery-and-planters',
    ],
  },

  'musical-instruments-and-accessories': {
    specs: {
      recommendedResolution: '2000 x 2000 px',
      aspectRatio: '1:1 Square',
      backgroundRule: 'Pure White RGB (255, 255, 255)',
      frameOccupancy: '80% to 88%',
      allowedFormats: 'JPEG / PNG',
      maxFileSize: '10 MB',
    },
    guideOverview:
      'Acoustic guitars, sitars, brass-bodied tablas, bansuri flutes, and MIDI keyboards feature high-gloss sunburst lacquer, delicate tuning pegs, hollow soundholes, and thin music stands that require accurate edge tracking.',
    guideSections: [
      {
        heading: '1. Guitar Headstock Tuning Keys & Glossy Lacquer Bodies',
        content:
          'High-gloss guitar soundboards mirror bright studio windows while slender headstock tuning pegs stick out along delicate edges. Sub-pixel segmentation preserves tuning machines, fretboards, and tabla leather straps cleanly.',
        bulletPoints: [
          'Separates acoustic guitars, ukuleles, and keyboards from stand clamps.',
          'Keeps glossy lacquer wood grain natural without clipping edge bindings.',
          'Isolates bamboo flutes, harmoniums, and drum cymbal kits cleanly.',
        ],
      },
      {
        heading: '2. Clean Cutouts for Accessories & Bundle Combos',
        content:
          'Guitar + padded gig bag + capo + picks bundles sell strongly on Amazon and Furtados when every accessory sits clearly spaced on pure white.',
      },
    ],
    rejectionChecklist: [
      'Guitar tuning pegs or headstock tips clipped off',
      'A-frame guitar stand legs visible behind lower bout',
      'High-gloss sunburst edge merged into bright studio floor',
      'Keyboard stand crossbar left behind synth chassis',
    ],
    faqs: [
      {
        question: 'Does it preserve delicate guitar tuning pegs and bridge pins?',
        answer:
          'Yes, thin protruding tuning keys and acoustic headstocks retain crisp outlines.',
      },
      {
        question: 'Can it clean brass and wooden Indian classical instruments like tabla and harmonium?',
        answer:
          'Yes—leather lacing straps, brass bayans, and carved wood harmoniums isolate cleanly.',
      },
      {
        question: 'Does it meet Amazon India and Furtados catalog photo rules?',
        answer:
          'Yes, Pure White RGB (255, 255, 255) exports pass automated musical-instrument QC checks.',
      },
    ],
    relatedSlugs: [
      'home-decor-and-handicrafts',
      'gaming-accessories-and-headsets',
      'electronics-and-cables',
      'books-and-educational-kits',
    ],
  },

  'eyelashes-and-nail-art': {
    specs: {
      recommendedResolution: '1500 x 1500 px',
      aspectRatio: '1:1 Square',
      backgroundRule: 'Transparent PNG or Pure White RGB (255, 255, 255)',
      frameOccupancy: '80% lash tray or nail-tip fan',
      allowedFormats: 'PNG (24-bit Alpha) / JPEG',
      maxFileSize: '8 MB',
    },
    guideOverview:
      'Mink false eyelashes, press-on acrylic nail kits, UV gel polish bottles, and cuticle tools are among the finest macro subjects in beauty e-commerce—individual lash hairs are thinner than 2 pixels and easily vanish in standard cutout apps.',
    guideSections: [
      {
        heading: '1. Sub-Pixel Wispy Lash Fibers & Translucent Nail Tips',
        content:
          'Loose lash strips and wispy magnetic lashes require ultra-fine alpha blending so fanned lash tips stay feathery instead of clumping into solid black triangles. Translucent French-tip press-ons also keep crisp nail curvature.',
        bulletPoints: [
          'Maintains individual wispy lash curls when shot on white/pastel trays.',
          'Separates clear display wheels of press-on nails and holographic glitters.',
          'Cleans glossy gel polish bottles and tiny chrome nail-art brushes.',
        ],
      },
      {
        heading: '2. Clean Cutouts for Swatch Cards & Makeup Tutorial Thumbnails',
        content:
          'Beauty creators and Nykaa/Purplle sellers use transparent PNG lash and nail swatches to build clean comparison charts ("Natural vs Dramatic Volume").',
      },
    ],
    rejectionChecklist: [
      'Individual lash fiber tips erased or turned blocky',
      'Translucent acrylic nail tips yellowed or notched',
      'Mirror tray reflection left under lash packaging',
      'Fine liner nail brush bristles clipped',
    ],
    faqs: [
      {
        question: 'Can it preserve wispy false eyelash hairs without clumping?',
        answer:
          'Yes—shooting lash strips against a high-contrast light backdrop lets sub-pixel alpha matting retain feathery lash separation.',
      },
      {
        question: 'Does it work on glossy gel nail polish bottles and chrome powders?',
        answer:
          'Yes, shiny glass polish bottles and jar rims isolate cleanly with true pigment color.',
      },
      {
        question: 'Can I stage press-on nail kits on marble beauty backgrounds?',
        answer:
          'Yes, export a transparent PNG and drop it into ZeperAI Studio for editorial beauty setups.',
      },
    ],
    relatedSlugs: [
      'cosmetics-and-skincare',
      'nykaa-purplle-cosmetics',
      'perfumes-and-fragrances',
      'hair-care-and-shampoos',
    ],
  },

  'handcrafts-and-ethnic-apparel': {
    specs: {
      recommendedResolution: '1800 x 2400 px (3:4) or 2000 x 2000 px (1:1)',
      aspectRatio: '3:4 Vertical Portrait',
      backgroundRule: 'Pure White RGB (255, 255, 255) or Warm Cream #FAF9F6',
      frameOccupancy: '85% garment height',
      allowedFormats: 'JPEG / PNG',
      maxFileSize: '10 MB',
    },
    guideOverview:
      'Lucknowi chikankari kurtis, Ajrakh hand-block printed tunics, Bandhani dupattas, and Kalamkari stoles rely on natural vegetable dyes and hand-stitched scalloped hems that require color-accurate, soft-edge cutout handling.',
    guideSections: [
      {
        heading: '1. Protecting Hand-Block Motifs, Chikankari Lace & Tassels',
        content:
          'Artisanal handloom fabrics frequently feature uneven hand-knotted tassels and white-on-white chikankari embroidery. Shooting over a soft contrast wall preserves white threadwork while clearing studio backdrops cleanly.',
        bulletPoints: [
          'Preserves natural indigo, madder red, and turmeric block-print hues.',
          'Separates tie-dye Bandhani crinkled edges and mirror-work trims.',
          'Removes workshop racks, wooden clips, and uneven boutique shadows.',
        ],
      },
      {
        heading: '2. Brand-Ready Cutouts for FabIndia, Jaypore & D2C Lookbooks',
        content:
          'Export transparent PNGs to keep every collection lookbook uniform across website category pages, Instagram carousels, and marketplace catalogs.',
      },
    ],
    rejectionChecklist: [
      'White chikankari hem embroidery swallowed into white canvas',
      'Hand-knotted dupatta tassels truncated',
      'Indigo or natural dye saturation distorted',
      'Mannequin stand or clothes-pin clips visible',
    ],
    faqs: [
      {
        question: 'How do I prevent white chikankari kurtis from blending into the background?',
        answer:
          'Shoot white or ivory chikankari against a soft sage, terracotta, or grey backdrop; the AI preserves every white stitch cleanly.',
      },
      {
        question: 'Does it keep hand-tied dupatta tassels and pom-poms intact?',
        answer:
          'Yes, sub-pixel edge detection retains knotted tassels and mirror-work borders.',
      },
      {
        question: 'Can I turn flat handloom kurti cutouts into model editorial shoots?',
        answer:
          'Yes—upload your transparent PNG into ZeperAI Studio to place your garment into curated heritage settings.',
      },
    ],
    relatedSlugs: [
      'sarees-and-ethnic-wear',
      'myntra-fashion-catalog',
      'ajio-footwear-apparel',
      'home-decor-and-handicrafts',
    ],
  },

  'copper-utensils-and-jugs': {
    specs: {
      recommendedResolution: '2000 x 2000 px',
      aspectRatio: '1:1 Square',
      backgroundRule: 'Pure White RGB (255, 255, 255)',
      frameOccupancy: '82% to 88%',
      allowedFormats: 'JPEG / PNG',
      maxFileSize: '10 MB',
    },
    guideOverview:
      'Hammered pure copper water bottles, Tamra Jal matka dispensers, and Moscow Mule mugs reflect warm surrounding colors across hundreds of hammered dimples. Cheap auto-cutouts dull copper’s rich rose-gold glow or eat into bright rim highlights.',
    guideSections: [
      {
        heading: '1. Hammered Copper Dimples & Rose-Gold Specular Balance',
        content:
          'Pure hammered copper shows bright white-pink highlights next to deep burnished shadows. Neural segmentation distinguishes external tabletop bounce from authentic metallic dimple reflections, keeping authentic Tamra luster intact.',
        bulletPoints: [
          'Keeps hammered texture crisp from neck rim to rolled copper base.',
          'Clears empty spaces inside mug handles and brass matka stand legs.',
          'Preserves lacquer-coated shine without turning copper flat orange.',
        ],
      },
      {
        heading: '2. Copper Bottle + Tumbler Gift Box Sets',
        content:
          'Ayurvedic copper gifting sets (1 Jug + 2 Glasses) sell heavily for weddings and corporate gifts. Clean cutouts arrange all pieces uniformly on pure white.',
      },
    ],
    rejectionChecklist: [
      'Bright rim highlight on hammered copper nibbled away',
      'Copper mug handle loop still filled with studio cloth',
      'Tabletop orange bounce reflection left along bottom rim',
      'Wrought-iron matka stand crossbar gaps un-cleared',
    ],
    faqs: [
      {
        question: 'Does it keep the warm rose-gold shine of hammered copper bottles accurate?',
        answer:
          'Yes—only background pixels are removed, preserving genuine copper coloration and hammered dimple contrast.',
      },
      {
        question: 'Can it clear the space inside copper mug handles and brass pitcher stands?',
        answer:
          'Yes, enclosed negative spaces inside handles and stand legs are cleared cleanly.',
      },
      {
        question: 'Are exports compliant with Amazon India and Flipkart Kitchen categories?',
        answer:
          'Yes, Pure White RGB (255, 255, 255) exports pass automated marketplace compliance checks.',
      },
    ],
    relatedSlugs: [
      'water-bottles-and-flasks',
      'kitchenware-and-cookware',
      'pooja-items-and-incense',
      'ayurvedic-supplements',
    ],
  },

  'hair-care-and-shampoos': {
    specs: {
      recommendedResolution: '2000 x 2000 px',
      aspectRatio: '1:1 Square',
      backgroundRule: 'Pure White RGB (255, 255, 255) / Transparent PNG',
      frameOccupancy: '85% bottle/pump vertical fill',
      allowedFormats: 'PNG / JPEG',
      maxFileSize: '10 MB',
    },
    guideOverview:
      'Onion hair oil applicator-comb bottles, tall keratin shampoo pump dispensers, hair mask tubs, and scalp serums feature protruding nozzle combs and translucent amber/green liquids that often get clipped at the pump neck.',
    guideSections: [
      {
        heading: '1. Applicator Comb Nozzles & Tall Pump Dispensers',
        content:
          'Modern hair oil bottles feature multi-prong root-applicator comb caps whose thin teeth easily break during manual masking. Browser alpha matting traces every comb tooth and slim pump actuator cleanly.',
        bulletPoints: [
          'Preserves fine root-applicator comb prongs and flip-top caps.',
          'Separates clear plastic shampoo bottles showing botanical infusions inside.',
          'Keeps ingredient callouts (Biotin, Onion, Bhringraj) crisp on mobile cards.',
        ],
      },
      {
        heading: '2. Routine Trio Bundles (Shampoo + Conditioner + Hair Oil)',
        content:
          'Hair-care brands drive 2x higher AOV via 3-step anti-hairfall combos. Transparent PNG cutouts let you stage balanced trio layouts effortlessly.',
      },
    ],
    rejectionChecklist: [
      'Root-applicator comb teeth broken or blurred',
      'Slim pump dispenser neck clipped off at top',
      'Clear oil bottle edge lost against bright background',
      'Shower-tile or bathroom counter reflection visible at base',
    ],
    faqs: [
      {
        question: 'Does it preserve thin applicator-comb caps on hair oil bottles?',
        answer:
          'Yes, individual comb applicator teeth and thin dropper nozzles separate cleanly.',
      },
      {
        question: 'Can it clean translucent bottles showing herbal extracts or seeds inside?',
        answer:
          'Yes—transparent bottle silhouettes remain sharp without hollowing out the oil or shampoo inside.',
      },
      {
        question: 'Is it ready for Nykaa, Purplle, and Blinkit Personal Care listings?',
        answer:
          'Yes, both Pure White RGB (255, 255, 255) and Transparent PNG exports meet marketplace catalog specs.',
      },
    ],
    relatedSlugs: [
      'cosmetics-and-skincare',
      'nykaa-purplle-cosmetics',
      'ayurvedic-supplements',
      'mens-grooming-and-beard-oils',
    ],
  },

  'cleaning-supplies-and-mops': {
    specs: {
      recommendedResolution: '1500 x 1500 px',
      aspectRatio: '1:1 Square',
      backgroundRule: 'Pure White RGB (255, 255, 255) / Transparent PNG',
      frameOccupancy: '85% bottle or bucket-mop set',
      allowedFormats: 'JPEG / PNG',
      maxFileSize: '8 MB',
    },
    guideOverview:
      'Trigger spray cleaners, 5L floor disinfectant cans, spin-mop buckets, and microfiber cloth packs feature hollow spray-trigger loops, mop handles, and translucent liquid bottles that need crisp isolation for Blinkit, Zepto, and JioMart.',
    guideSections: [
      {
        heading: '1. Trigger Sprayers, Spin-Mop Poles & Bucket Handles',
        content:
          'Trigger spray bottles have narrow gaps beneath the spray nozzle, while spin-mop combos combine a tall telescopic pole beside a wide plastic bucket. Our tool clears handle loops and keeps long mop rods continuous.',
        bulletPoints: [
          'Clears hollow grip spaces inside 5L disinfectant cans and mop buckets.',
          'Preserves bright blue/neon microfiber mop head fringes cleanly.',
          'Removes warehouse pallet dust and garage floor shadows.',
        ],
      },
      {
        heading: '2. High-Contrast Quick-Commerce FMCG Thumbnails',
        content:
          'In quick-commerce home-care aisles, clean front-facing packshots ensure hazard icons, fragrance variants, and ml volumes stay unmistakable.',
      },
    ],
    rejectionChecklist: [
      'Hollow handle slot in 5L floor cleaner can not cleared',
      'Thin stainless steel mop pole partially broken against white wall',
      'Microfiber mop strands clipped harshly',
      'Yellowish storeroom shadow beneath bucket base',
    ],
    faqs: [
      {
        question: 'Does it clear the handle hole inside 5L disinfectant cans and spray bottles?',
        answer:
          'Yes—enclosed carry-handle cutouts and trigger gaps are cleared automatically.',
      },
      {
        question: 'Can it clean tall spin-mop sets with buckets and microfiber refills?',
        answer:
          'Yes, full tall-handle mop + bucket combos isolate cleanly onto a 1:1 square canvas.',
      },
      {
        question: 'Are exports ready for Blinkit, Zepto, JioMart, and Amazon Home Care?',
        answer:
          'Yes, Pure White RGB (255, 255, 255) and Transparent PNG exports meet quick-commerce and marketplace standards.',
      },
    ],
    relatedSlugs: [
      'jiomart-kirana-products',
      'blinkit-zepto-products',
      'kitchenware-and-cookware',
      'swiggy-instamart-groceries',
    ],
  },

  'automotive-accessories-and-helmets': {
    specs: {
      recommendedResolution: '2000 x 2000 px',
      aspectRatio: '1:1 Square',
      backgroundRule: 'Pure White RGB (255, 255, 255)',
      frameOccupancy: '82% to 88%',
      allowedFormats: 'JPEG / PNG',
      maxFileSize: '10 MB',
    },
    guideOverview:
      'ISI-certified motorcycle helmets, tinted visors, portable tire inflators, car dashcams, and leatherette seat cushions have high-gloss aerodynamic shells and dark rubber cables that mirror garage lights unless cleanly isolated.',
    guideSections: [
      {
        heading: '1. Glossy Helmet Shells, Tinted Visors & Chin Straps',
        content:
          'Full-face helmets combine matte/gloss graphics with curved iridium or smoke visors. Neural segmentation keeps aggressive rear spoilers, air vents, and smoked visors intact without clipping glossy edge curves.',
        bulletPoints: [
          'Keeps chrome/iridium visor reflections crisp without blowing out edges.',
          'Separates car vacuum nozzles, coiled 12V cords, and bike phone mounts.',
          'Removes workshop bench clutter and dark floor shadows cleanly.',
        ],
      },
      {
        heading: '2. Clean Cutouts for Automotive Feature Callout Galleries',
        content:
          'Bikers check ISI/DOT badges, pinlock anti-fog vents, and washable liners. Clean PNGs let you build spec-annotated secondary listing slides effortlessly.',
      },
    ],
    rejectionChecklist: [
      'Glossy helmet crown highlight clipped into jagged white notch',
      'Iridium visor reflection distorted or wiped out',
      'Workshop cloth or stand ring left beneath helmet neck roll',
      'Coiled tire-inflator hose loops un-cleared',
    ],
    faqs: [
      {
        question: 'Does it preserve shiny iridium and tinted motorcycle helmet visors?',
        answer:
          'Yes, visor tints and curved shell highlights stay intact while removing studio or shop backgrounds.',
      },
      {
        question: 'Can it clean car accessories like coiled tire inflators and dashcams?',
        answer:
          'Yes—cables, suction mounts, and matte-black plastic housings separate cleanly onto pure white.',
      },
      {
        question: 'Are exports compliant with Amazon Automotive and Flipkart?',
        answer:
          'Yes, Pure White RGB (255, 255, 255) 2000px exports satisfy automated Amazon and Flipkart vehicle-accessory rules.',
      },
    ],
    relatedSlugs: [
      'sports-gear-and-fitness-equipment',
      'electronics-and-cables',
      'gaming-accessories-and-headsets',
      'amazon-india-products',
    ],
  },

  'books-and-educational-kits': {
    specs: {
      recommendedResolution: '1500 x 1500 px or 1600 x 2400 px (Book Cover)',
      aspectRatio: '1:1 Square (Boxed Kits) or 2:3 / 3:4 (Book Covers)',
      backgroundRule: 'Pure White RGB (255, 255, 255)',
      frameOccupancy: '85% book or kit coverage',
      allowedFormats: 'JPEG / PNG',
      maxFileSize: '8 MB',
    },
    guideOverview:
      'Paperback exam prep books, hardbound coffee-table editions, STEM robotics boxes, and wooden flashcard kits need razor-straight book spines, crisp corners, and zero tabletop glare on glossy laminated covers.',
    guideSections: [
      {
        heading: '1. Straight Book Spines, Glossy Laminations & Boxed STEM Sets',
        content:
          'Books photographed on desks often suffer from warm wooden bounce along glossy white covers or rounded corner clipping. Our segmentation maintains sharp 90-degree book corners and keeps multi-book bundle stacks cleanly separated.',
        bulletPoints: [
          'Keeps sharp 90-degree corners on paperbacks, hardcover jackets, and kits.',
          'Separates clear shrink-wrap sheen without muddying cover typography.',
          'Isolates fanned-out flashcards, board-game tokens, and STEM circuit boards.',
        ],
      },
      {
        heading: '2. Exam Prep Combo Stacks & Age-Grade Badges',
        content:
          'UPSC, NEET, and JEE book bundles convert best when stacked cleanly at a slight 3/4 angle on pure white so every spine title stays readable.',
      },
    ],
    rejectionChecklist: [
      'Book cover corners unintentionally rounded or chewed',
      'White book cover edges merged into pure white background',
      'Desk shadow darkening bottom spine edge',
      'STEM kit wires or small components clipped out',
    ],
    faqs: [
      {
        question: 'How do I keep white-covered textbooks crisp against a pure white background?',
        answer:
          'Place white books on a dark grey or wooden desk when taking the photo; our edge detector keeps the crisp paper edge sharp onto RGB (255, 255, 255).',
      },
      {
        question: 'Does it work on multi-book exam prep combo stacks?',
        answer:
          'Yes—angled stacks of 3 to 6 books separate cleanly in one pass without blurring spine titles.',
      },
      {
        question: 'Can it clean open board games and STEM electronic kits?',
        answer:
          'Yes, loose game boards, dice, and circuit components isolate cleanly for Amazon and FirstCry.',
      },
    ],
    relatedSlugs: [
      'stationery-and-office-supplies',
      'toys-and-baby-products',
      'baby-clothing-and-rompers',
      'amazon-india-products',
    ],
  },

  'gaming-accessories-and-headsets': {
    specs: {
      recommendedResolution: '2000 x 2000 px',
      aspectRatio: '1:1 Square',
      backgroundRule: 'Pure White RGB (255, 255, 255) / Transparent PNG for RGB Dark Banners',
      frameOccupancy: '82% to 88%',
      allowedFormats: 'PNG (Alpha) / JPEG',
      maxFileSize: '10 MB',
    },
    guideOverview:
      'RGB mechanical keyboards, ultralight honeycomb gaming mice, boom-mic headsets, and braided controller cables combine glowing LED light strips, thin microphone booms, and matte-black surfaces that demand pinpoint cutout accuracy.',
    guideSections: [
      {
        heading: '1. Thin Boom Mics, Headband Loops & RGB Light Edges',
        content:
          'Gaming headsets feature slender bendable microphone booms and wide open headband loops. Generic background tools snap thin mic arms or leave studio background inside the headband arc. Sub-pixel alpha matting keeps every curve and RGB LED rim intact.',
        bulletPoints: [
          'Keeps slim detachable boom microphones and braided 3.5mm cables sharp.',
          'Preserves glowing RGB keycap underglow and translucent mouse shells.',
          'Clears enclosed space inside over-ear headband arcs cleanly.',
        ],
      },
      {
        heading: '2. Dark-Mode Esports Ad Visuals from Clean PNGs',
        content:
          'While Amazon requires Pure White RGB (255, 255, 255) for slot #1, gaming gear sells fastest on neon/dark desk setups in ads. Export transparent PNGs and generate cyber-desk scenes inside ZeperAI Studio.',
      },
    ],
    rejectionChecklist: [
      'Thin headset boom microphone broken or blurred out',
      'Studio backdrop still trapped inside curved headband loop',
      'Matte-black mouse edges merged into dark desk mat',
      'RGB LED rim glow turned muddy grey',
    ],
    faqs: [
      {
        question: 'Does it keep thin headset boom microphones and braided cords intact?',
        answer:
          'Yes—shooting dark headsets against a neutral grey wall gives clean contrast so thin mic booms remain sharp.',
      },
      {
        question: 'Can it clean honeycomb lightweight gaming mice and RGB mechanical keyboards?',
        answer:
          'Yes, mechanical keycap rows, translucent switches, and glowing LED edges separate cleanly.',
      },
      {
        question: 'Can I turn my white-background headset photo into a neon gaming setup ad?',
        answer:
          'Yes! Export the transparent PNG and drop it into ZeperAI Studio for instant esports desk scenes.',
      },
    ],
    relatedSlugs: [
      'electronics-and-cables',
      'watches-and-smartwatches',
      'mobile-cases-and-covers',
      'automotive-accessories-and-helmets',
    ],
  },
};
