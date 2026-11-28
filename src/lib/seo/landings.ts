export interface SeoLandingConfig {
  slug: string;
  title: string;
  description: string;
  heading: string;
  intro: string;
  intent?: "buy" | "rent" | "lease";
  query?: string;
}

export const SEO_LANDING_PAGES: Record<string, SeoLandingConfig> = {
  "properties-in-mumbai": {
    slug: "properties-in-mumbai",
    title: "Properties in Mumbai | Verified Homes & Commercial Spaces — AashiyanaX",
    description:
      "Explore verified residential flats, luxury sea-facing homes, and commercial spaces across South Mumbai and Mumbai Suburban.",
    heading: "Properties in Mumbai",
    intro:
      "Discover curated residences and commercial landmarks across South Mumbai, Bandra, Worli, Andheri, Powai, and Borivali.",
    intent: "buy",
    query: "Mumbai",
  },
  "flats-for-sale-in-mumbai": {
    slug: "flats-for-sale-in-mumbai",
    title: "Flats for Sale in Mumbai | Verified Apartments — AashiyanaX",
    description:
      "Browse 1 BHK, 2 BHK, 3 BHK, and luxury apartments for sale in Mumbai with RERA details and home loan assistance.",
    heading: "Flats for Sale in Mumbai",
    intro:
      "Verified apartments for sale across Mumbai City & Suburbs with transparent pricing and Urban DSA home loan support.",
    intent: "buy",
    query: "Mumbai",
  },
  "flats-for-rent-in-mumbai": {
    slug: "flats-for-rent-in-mumbai",
    title: "Flats for Rent in Mumbai | Verified Rentals — AashiyanaX",
    description:
      "Find verified 1 RK, 1 BHK, 2 BHK, and 3 BHK flats for rent in Mumbai with masked contact protection.",
    heading: "Flats for Rent in Mumbai",
    intro:
      "Explore verified rental homes across Mumbai with transparent deposit, maintenance, and furnishing details.",
    intent: "rent",
    query: "Mumbai",
  },
  "1-bhk-for-rent-in-andheri": {
    slug: "1-bhk-for-rent-in-andheri",
    title: "1 BHK for Rent in Andheri, Mumbai — AashiyanaX",
    description:
      "Search verified 1 BHK flats for rent in Andheri West & Andheri East near Metro connectivity.",
    heading: "1 BHK for Rent in Andheri",
    intro:
      "Prime Western Suburbs connectivity near Andheri Metro, Link Road, and business hubs.",
    intent: "rent",
    query: "Andheri",
  },
  "2-bhk-flats-in-borivali": {
    slug: "2-bhk-flats-in-borivali",
    title: "2 BHK Flats in Borivali, Mumbai — AashiyanaX",
    description:
      "Explore verified 2 BHK apartments in Borivali West & East with family-friendly amenities.",
    heading: "2 BHK Flats in Borivali",
    intro:
      "Spacious 2 BHK residences in Borivali with Western Express Highway and Metro Line 2A access.",
    intent: "buy",
    query: "Borivali",
  },
  "properties-in-powai": {
    slug: "properties-in-powai",
    title: "Properties in Powai, Mumbai — AashiyanaX",
    description:
      "Discover lakeside residences and Grade-A offices in Powai, Mumbai.",
    heading: "Properties in Powai",
    intro:
      "Luxury gated communities and commercial hubs around Powai Lake and Hiranandani Gardens.",
    intent: "buy",
    query: "Powai",
  },
  "properties-in-navi-mumbai": {
    slug: "properties-in-navi-mumbai",
    title: "Properties in Navi Mumbai | Vashi, Kharghar & More — AashiyanaX",
    description:
      "Explore planned nodes across Navi Mumbai including Vashi, Nerul, Seawoods, and Kharghar.",
    heading: "Properties in Navi Mumbai",
    intro:
      "Modern townships and commercial corridors across Vashi, Kharghar, and the Navi Mumbai Airport influence zone.",
    intent: "buy",
    query: "Navi Mumbai",
  },
  "properties-in-thane": {
    slug: "properties-in-thane",
    title: "Properties in Thane | Ghodbunder Road & Hiranandani Estate — AashiyanaX",
    description:
      "Browse verified apartments and commercial spaces in Thane West and Ghodbunder Road.",
    heading: "Properties in Thane",
    intro:
      "Green, well-connected residential developments across Ghodbunder Road, Pokhran Road, and Hiranandani Estate.",
    intent: "buy",
    query: "Thane",
  },
  "home-loan-eligibility": {
    slug: "home-loan-eligibility",
    title: "Home Loan Eligibility & Calculator — AashiyanaX & Urban DSA",
    description:
      "Estimate your home loan eligibility and monthly EMI for Mumbai & MMR properties.",
    heading: "Home Loan Eligibility",
    intro:
      "Understand your indicative borrowing capacity before shortlisting a home in Mumbai & MMR.",
  },
};

export const SEO_LANDING_SLUGS = Object.keys(SEO_LANDING_PAGES);
