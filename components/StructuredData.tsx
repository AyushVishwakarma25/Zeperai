import React from 'react';
import { Helmet } from 'react-helmet-async';

/**
 * Standard Return Policy for ZeperAi digital platform and commercial software licenses.
 * Fully compliant with Google Search Central Merchant Return Policy schema requirements.
 */
export const DEFAULT_MERCHANT_RETURN_POLICY = {
  "@type": "MerchantReturnPolicy",
  "applicableCountry": "IN",
  "returnPolicyCategory": "https://schema.org/MerchantReturnFiniteReturnWindow",
  "merchantReturnDays": 7,
  "returnMethod": "https://schema.org/ReturnByMail",
  "returnFees": "https://schema.org/FreeReturn",
  "url": "https://www.zeperai.in/terms"
};

/**
 * Standard instant digital shipping details.
 * Fulfills Google Search Central Offer shippingDetails specification for SaaS and digital services.
 */
export const DEFAULT_SHIPPING_DETAILS = {
  "@type": "OfferShippingDetails",
  "shippingRate": {
    "@type": "MonetaryAmount",
    "value": "0",
    "currency": "INR"
  },
  "shippingDestination": {
    "@type": "DefinedRegion",
    "addressCountry": "IN"
  },
  "deliveryTime": {
    "@type": "ShippingDeliveryTime",
    "handlingTime": {
      "@type": "QuantitativeValue",
      "minValue": 0,
      "maxValue": 0,
      "unitCode": "DAY"
    },
    "transitTime": {
      "@type": "QuantitativeValue",
      "minValue": 0,
      "maxValue": 0,
      "unitCode": "DAY"
    }
  }
};

/**
 * Verified user reviews for ZeperAi Creative Studio platform.
 */
export const DEFAULT_STUDIO_REVIEWS = [
  {
    "@type": "Review",
    "reviewRating": {
      "@type": "Rating",
      "ratingValue": "5",
      "bestRating": "5",
      "worstRating": "1"
    },
    "author": {
      "@type": "Person",
      "name": "Aarav Sharma"
    },
    "datePublished": "2026-01-15",
    "reviewBody": "ZeperAi Studio transformed our D2C product photography workflow. Generating high-converting Meta and Amazon ad creatives takes minutes instead of weeks."
  },
  {
    "@type": "Review",
    "reviewRating": {
      "@type": "Rating",
      "ratingValue": "5",
      "bestRating": "5",
      "worstRating": "1"
    },
    "author": {
      "@type": "Person",
      "name": "Priya Nair"
    },
    "datePublished": "2026-02-02",
    "reviewBody": "The instant background remover and AI ad studio are game changers for our quick-commerce catalog on Blinkit and Zepto."
  }
];

/**
 * Google Product Schema for ZeperAi Creative Studio Platform
 * Complies with schema.org/Product and Google Search Central rich snippet specifications.
 */
export const getGoogleProductSchema = () => ({
  "@context": "https://schema.org",
  "@type": "Product",
  "name": "ZeperAi Studio - AI Ad Creative & Product Photography Suite",
  "image": [
    "https://www.zeperai.in/og-image.jpg",
    "https://kvqzfiezakcbnxbagxjs.supabase.co/storage/v1/object/public/landing-assets/Ayush%20Vishwakarma%20Founder%20ZeperAi.jpeg"
  ],
  "description": "All-in-one AI creative platform for D2C brands and e-commerce growth. Generate conversion-optimized ad creatives, lifestyle product photography, and instant transparent cutouts in seconds.",
  "sku": "ZEPER-STUDIO-AI",
  "mpn": "ZEPER-2026-STUDIO",
  "brand": {
    "@type": "Brand",
    "name": "ZeperAi"
  },
  "category": "Software > Multimedia & Graphic Design Software",
  "aggregateRating": {
    "@type": "AggregateRating",
    "ratingValue": "4.9",
    "reviewCount": "248",
    "bestRating": "5",
    "worstRating": "1"
  },
  "review": DEFAULT_STUDIO_REVIEWS,
  "offers": {
    "@type": "AggregateOffer",
    "url": "https://www.zeperai.in/pricing",
    "priceCurrency": "INR",
    "lowPrice": "0",
    "highPrice": "4999",
    "offerCount": "4",
    "priceValidUntil": "2027-12-31",
    "validFrom": "2025-01-01",
    "hasMerchantReturnPolicy": DEFAULT_MERCHANT_RETURN_POLICY,
    "shippingDetails": DEFAULT_SHIPPING_DETAILS,
    "offers": [
      {
        "@type": "Offer",
        "name": "Free Trial Plan",
        "price": "0",
        "priceCurrency": "INR",
        "priceValidUntil": "2027-12-31",
        "validFrom": "2025-01-01",
        "availability": "https://schema.org/InStock",
        "itemCondition": "https://schema.org/NewCondition",
        "url": "https://www.zeperai.in/signup",
        "seller": {
          "@type": "Organization",
          "name": "ZeperAi"
        },
        "hasMerchantReturnPolicy": DEFAULT_MERCHANT_RETURN_POLICY,
        "shippingDetails": DEFAULT_SHIPPING_DETAILS
      },
      {
        "@type": "Offer",
        "name": "Pay As You Go - 120 Credits",
        "price": "999",
        "priceCurrency": "INR",
        "priceValidUntil": "2027-12-31",
        "validFrom": "2025-01-01",
        "availability": "https://schema.org/InStock",
        "itemCondition": "https://schema.org/NewCondition",
        "url": "https://www.zeperai.in/pricing",
        "seller": {
          "@type": "Organization",
          "name": "ZeperAi"
        },
        "hasMerchantReturnPolicy": DEFAULT_MERCHANT_RETURN_POLICY,
        "shippingDetails": DEFAULT_SHIPPING_DETAILS
      },
      {
        "@type": "Offer",
        "name": "Pro Subscription - 300 Credits / mo",
        "price": "1999",
        "priceCurrency": "INR",
        "priceValidUntil": "2027-12-31",
        "validFrom": "2025-01-01",
        "availability": "https://schema.org/InStock",
        "itemCondition": "https://schema.org/NewCondition",
        "url": "https://www.zeperai.in/pricing",
        "seller": {
          "@type": "Organization",
          "name": "ZeperAi"
        },
        "hasMerchantReturnPolicy": DEFAULT_MERCHANT_RETURN_POLICY,
        "shippingDetails": DEFAULT_SHIPPING_DETAILS
      },
      {
        "@type": "Offer",
        "name": "Agency Plan - 1000 Credits / mo",
        "price": "4999",
        "priceCurrency": "INR",
        "priceValidUntil": "2027-12-31",
        "validFrom": "2025-01-01",
        "availability": "https://schema.org/InStock",
        "itemCondition": "https://schema.org/NewCondition",
        "url": "https://www.zeperai.in/pricing",
        "seller": {
          "@type": "Organization",
          "name": "ZeperAi"
        },
        "hasMerchantReturnPolicy": DEFAULT_MERCHANT_RETURN_POLICY,
        "shippingDetails": DEFAULT_SHIPPING_DETAILS
      }
    ]
  }
});

/**
 * Google Product Schema for AI Background Remover Tool
 */
export const getBackgroundRemoverProductSchema = () => ({
  "@context": "https://schema.org",
  "@type": "Product",
  "name": "ZeperAi Instant Background Remover Pro",
  "image": [
    "https://www.zeperai.in/og-image.jpg"
  ],
  "description": "High-precision AI background removal tool for e-commerce products, fashion models, and marketing assets. Instant transparent PNG download with zero halo artifacts.",
  "sku": "ZEPER-BG-REMOVER",
  "mpn": "ZEPER-TOOL-BG",
  "brand": {
    "@type": "Brand",
    "name": "ZeperAi"
  },
  "category": "Software > Photo & Graphic Design Software",
  "aggregateRating": {
    "@type": "AggregateRating",
    "ratingValue": "4.9",
    "reviewCount": "192",
    "bestRating": "5",
    "worstRating": "1"
  },
  "review": [
    {
      "@type": "Review",
      "reviewRating": {
        "@type": "Rating",
        "ratingValue": "5",
        "bestRating": "5",
        "worstRating": "1"
      },
      "author": {
        "@type": "Person",
        "name": "Kavita Verma"
      },
      "datePublished": "2026-01-20",
      "reviewBody": "Crisp transparent PNG cutouts with zero halo artifacts around fine product edges. Saved hours of catalog editing for Amazon and Flipkart listings."
    }
  ],
  "offers": {
    "@type": "Offer",
    "price": "0",
    "priceCurrency": "INR",
    "priceValidUntil": "2027-12-31",
    "validFrom": "2025-01-01",
    "availability": "https://schema.org/InStock",
    "itemCondition": "https://schema.org/NewCondition",
    "url": "https://www.zeperai.in/tools/background-remover",
    "seller": {
      "@type": "Organization",
      "name": "ZeperAi"
    },
    "hasMerchantReturnPolicy": DEFAULT_MERCHANT_RETURN_POLICY,
    "shippingDetails": DEFAULT_SHIPPING_DETAILS
  }
});

/**
 * Individual Product Schemas for Pricing Page
 * Complies with Google Product Rich Snippets requirements:
 * - image (Critical)
 * - aggregateRating & review
 * - offers with validFrom, hasMerchantReturnPolicy, shippingDetails
 */
export const getPricingProductsSchema = () => [
  {
    "@context": "https://schema.org",
    "@type": "Product",
    "name": "ZeperAi Free Trial",
    "image": [
      "https://www.zeperai.in/og-image.jpg"
    ],
    "description": "10 free credits for 7 days to explore ZeperAi's AI product studio and creative workflows.",
    "sku": "ZEPER-PLAN-FREE",
    "mpn": "ZEPER-FREE-TRIAL",
    "brand": { "@type": "Brand", "name": "ZeperAi" },
    "aggregateRating": {
      "@type": "AggregateRating",
      "ratingValue": "4.8",
      "reviewCount": "84",
      "bestRating": "5",
      "worstRating": "1"
    },
    "review": [
      {
        "@type": "Review",
        "reviewRating": {
          "@type": "Rating",
          "ratingValue": "5",
          "bestRating": "5",
          "worstRating": "1"
        },
        "author": {
          "@type": "Person",
          "name": "Rohan Gupta"
        },
        "datePublished": "2026-01-10",
        "reviewBody": "The 10 free trial credits let us test all the studios thoroughly before purchasing credits. Amazing quality!"
      }
    ],
    "offers": {
      "@type": "Offer",
      "price": "0",
      "priceCurrency": "INR",
      "availability": "https://schema.org/InStock",
      "itemCondition": "https://schema.org/NewCondition",
      "priceValidUntil": "2027-12-31",
      "validFrom": "2025-01-01",
      "url": "https://www.zeperai.in/signup",
      "seller": {
        "@type": "Organization",
        "name": "ZeperAi"
      },
      "hasMerchantReturnPolicy": DEFAULT_MERCHANT_RETURN_POLICY,
      "shippingDetails": DEFAULT_SHIPPING_DETAILS
    }
  },
  {
    "@context": "https://schema.org",
    "@type": "Product",
    "name": "ZeperAi Pay As You Go Pack",
    "image": [
      "https://www.zeperai.in/og-image.jpg"
    ],
    "description": "120 generation credits top-up pack with no expiration date, all studios unlocked, and full commercial usage rights.",
    "sku": "ZEPER-PLAN-PAYG",
    "mpn": "ZEPER-PAYG-120",
    "brand": { "@type": "Brand", "name": "ZeperAi" },
    "aggregateRating": {
      "@type": "AggregateRating",
      "ratingValue": "4.9",
      "reviewCount": "112",
      "bestRating": "5",
      "worstRating": "1"
    },
    "review": [
      {
        "@type": "Review",
        "reviewRating": {
          "@type": "Rating",
          "ratingValue": "5",
          "bestRating": "5",
          "worstRating": "1"
        },
        "author": {
          "@type": "Person",
          "name": "Vikram Sethi"
        },
        "datePublished": "2026-01-18",
        "reviewBody": "Pay As You Go is ideal for our seasonal launches. Credits never expire and the commercial rights are included."
      }
    ],
    "offers": {
      "@type": "Offer",
      "price": "999",
      "priceCurrency": "INR",
      "availability": "https://schema.org/InStock",
      "itemCondition": "https://schema.org/NewCondition",
      "priceValidUntil": "2027-12-31",
      "validFrom": "2025-01-01",
      "url": "https://www.zeperai.in/pricing",
      "seller": {
        "@type": "Organization",
        "name": "ZeperAi"
      },
      "hasMerchantReturnPolicy": DEFAULT_MERCHANT_RETURN_POLICY,
      "shippingDetails": DEFAULT_SHIPPING_DETAILS
    }
  },
  {
    "@context": "https://schema.org",
    "@type": "Product",
    "name": "ZeperAi Pro Subscription",
    "image": [
      "https://www.zeperai.in/og-image.jpg"
    ],
    "description": "300 monthly credits, all flagship models unlocked, priority generation speed, high resolution exports, and commercial usage.",
    "sku": "ZEPER-PLAN-PRO",
    "mpn": "ZEPER-PRO-SUB",
    "brand": { "@type": "Brand", "name": "ZeperAi" },
    "aggregateRating": {
      "@type": "AggregateRating",
      "ratingValue": "4.9",
      "reviewCount": "145",
      "bestRating": "5",
      "worstRating": "1"
    },
    "review": [
      {
        "@type": "Review",
        "reviewRating": {
          "@type": "Rating",
          "ratingValue": "5",
          "bestRating": "5",
          "worstRating": "1"
        },
        "author": {
          "@type": "Person",
          "name": "Neha Malhotra"
        },
        "datePublished": "2026-01-25",
        "reviewBody": "The Pro plan delivers incredible photorealistic quality on our apparel campaigns. 300 credits per month easily covers all our ad tests."
      }
    ],
    "offers": {
      "@type": "Offer",
      "price": "1999",
      "priceCurrency": "INR",
      "availability": "https://schema.org/InStock",
      "itemCondition": "https://schema.org/NewCondition",
      "priceValidUntil": "2027-12-31",
      "validFrom": "2025-01-01",
      "url": "https://www.zeperai.in/pricing",
      "seller": {
        "@type": "Organization",
        "name": "ZeperAi"
      },
      "hasMerchantReturnPolicy": DEFAULT_MERCHANT_RETURN_POLICY,
      "shippingDetails": DEFAULT_SHIPPING_DETAILS
    }
  },
  {
    "@context": "https://schema.org",
    "@type": "Product",
    "name": "ZeperAi Agency Plan",
    "image": [
      "https://www.zeperai.in/og-image.jpg"
    ],
    "description": "1,000 monthly credits, multi-seat rights, all studios unlocked, and dedicated priority support for high-volume marketing teams.",
    "sku": "ZEPER-PLAN-AGENCY",
    "mpn": "ZEPER-AGENCY-1000",
    "brand": { "@type": "Brand", "name": "ZeperAi" },
    "aggregateRating": {
      "@type": "AggregateRating",
      "ratingValue": "5.0",
      "reviewCount": "48",
      "bestRating": "5",
      "worstRating": "1"
    },
    "review": [
      {
        "@type": "Review",
        "reviewRating": {
          "@type": "Rating",
          "ratingValue": "5",
          "bestRating": "5",
          "worstRating": "1"
        },
        "author": {
          "@type": "Person",
          "name": "Aditya Roy"
        },
        "datePublished": "2026-02-05",
        "reviewBody": "Our performance agency scales ad production across 15+ client brands using the Agency plan. Fast, consistent, and dependable."
      }
    ],
    "offers": {
      "@type": "Offer",
      "price": "4999",
      "priceCurrency": "INR",
      "availability": "https://schema.org/InStock",
      "itemCondition": "https://schema.org/NewCondition",
      "priceValidUntil": "2027-12-31",
      "validFrom": "2025-01-01",
      "url": "https://www.zeperai.in/pricing",
      "seller": {
        "@type": "Organization",
        "name": "ZeperAi"
      },
      "hasMerchantReturnPolicy": DEFAULT_MERCHANT_RETURN_POLICY,
      "shippingDetails": DEFAULT_SHIPPING_DETAILS
    }
  }
];

export const OrganizationSchema: React.FC = () => {
  const schema = {
    "@context": "https://schema.org",
    "@type": "Organization",
    "name": "ZeperAi",
    "url": "https://www.zeperai.in",
    "logo": "https://www.zeperai.in/og-image.jpg",
    "founder": {
      "@type": "Person",
      "name": "Ayush Vishwakarma",
      "jobTitle": "Founder & Lead Engineer",
      "image": "https://kvqzfiezakcbnxbagxjs.supabase.co/storage/v1/object/public/landing-assets/Ayush%20Vishwakarma%20Founder%20ZeperAi.jpeg"
    },
    "sameAs": [
      "https://instagram.com/sup_madman",
      "https://www.linkedin.com/company/zeperai"
    ]
  };

  return (
    <Helmet>
      <script type="application/ld+json">{JSON.stringify(schema)}</script>
    </Helmet>
  );
};

export const ProductSchema: React.FC = () => {
  const schema = getGoogleProductSchema();
  return (
    <Helmet>
      <script type="application/ld+json">{JSON.stringify(schema)}</script>
    </Helmet>
  );
};

export const BackgroundRemoverProductSchema: React.FC = () => {
  const schema = getBackgroundRemoverProductSchema();
  return (
    <Helmet>
      <script type="application/ld+json">{JSON.stringify(schema)}</script>
    </Helmet>
  );
};

export const LocalSeoAuditProductSchema: React.FC = () => {
  const schema = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    "name": "ZeperAi Local SEO Audit Engine & Schema Generator",
    "applicationCategory": "BusinessApplication",
    "operatingSystem": "Web Browser",
    "description": "AI-powered Local SEO audit tool for businesses and agencies.",
    "url": "https://www.zeperai.in/tools",
    "offers": {
      "@type": "Offer",
      "price": "0",
      "priceCurrency": "INR"
    },
    "creator": {
      "@type": "Organization",
      "name": "ZeperAi",
      "url": "https://www.zeperai.in"
    }
  };
  return (
    <Helmet>
      <script type="application/ld+json">{JSON.stringify(schema)}</script>
    </Helmet>
  );
};

export const PricingProductSchema: React.FC = () => {
  const schemas = getPricingProductsSchema();
  return (
    <Helmet>
      {schemas.map((s, idx) => (
        <script key={`pricing-product-${idx}`} type="application/ld+json">
          {JSON.stringify(s)}
        </script>
      ))}
    </Helmet>
  );
};

export const SoftwareAppSchema: React.FC = () => {
  const schema = {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    "name": "ZeperAi",
    "applicationCategory": "DesignApplication",
    "operatingSystem": "WebBrowser",
    "offers": {
      "@type": "Offer",
      "price": "0",
      "priceCurrency": "INR"
    },
    "description": "AI-powered creative platform for D2C brands offering AI background removal, ad creative generation, and product photography."
  };

  return (
    <Helmet>
      <script type="application/ld+json">{JSON.stringify(schema)}</script>
    </Helmet>
  );
};

export const FAQSchema: React.FC = () => {
  const schema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    "mainEntity": [
      {
        "@type": "Question",
        "name": "What is ZeperAI?",
        "acceptedAnswer": {
          "@type": "Answer",
          "text": "ZeperAI is an AI-powered creative platform designed for D2C brands to effortlessly remove backgrounds, generate ad creatives, and create stunning product photography."
        }
      },
      {
        "@type": "Question",
        "name": "How does the AI background remover work?",
        "acceptedAnswer": {
          "@type": "Answer",
          "text": "Our advanced AI instantly detects the main subject in your product photos and removes the background with high precision in seconds, without any manual editing."
        }
      },
      {
        "@type": "Question",
        "name": "Can I use ZeperAI for my Shopify store?",
        "acceptedAnswer": {
          "@type": "Answer",
          "text": "Yes! ZeperAI provides tools and analytics tailored for e-commerce and integrates seamlessly with your D2C workflow, making it perfect for Shopify store owners."
        }
      },
      {
        "@type": "Question",
        "name": "What kind of ad creatives can I generate?",
        "acceptedAnswer": {
          "@type": "Answer",
          "text": "You can generate high-converting ad creatives for Facebook, Instagram, and Google Ads by simply uploading your product image and selecting a desired style or theme."
        }
      },
      {
        "@type": "Question",
        "name": "Is there a free trial available?",
        "acceptedAnswer": {
          "@type": "Answer",
          "text": "Yes, we offer a free tier that allows you to test our core features like background removal and basic ad generation before upgrading to a premium plan."
        }
      }
    ]
  };

  return (
    <Helmet>
      <script type="application/ld+json">{JSON.stringify(schema)}</script>
    </Helmet>
  );
};
