export const siteConfig = {
  brandName: process.env.NEXT_PUBLIC_BRAND_NAME || "AashiyanaX",
  tagline: "Luxury Living & Intelligent Property Finance for Mumbai & MMR",
  description:
    "Discover verified residences, commercial spaces, and bespoke home loan assistance across Mumbai City, Suburban, Navi Mumbai, Thane & MMR.",
  defaultCity: "Mumbai",
  currency: "INR",
  locale: "en-IN",
  supportEmail: "concierge@aashiyanax.in",
  colors: {
    white: "#FFFFFF",
    softMint: "#EDF5F2",
    marineGreen: "#0D5C4D",
    brightMarine: "#14846E",
    deepMarineInk: "#0B2923",
    mutedSlate: "#4A665F",
  },
  dsaPartner: {
    name: "Urban DSA",
    disclosure:
      "Home loan and property finance assistance is facilitated in partnership with Urban DSA. Final eligibility, interest rates, and loan sanction decisions are solely at the discretion of the respective authorized bank or NBFC.",
  },
} as const;

export type UserRole =
  | "customer"
  | "owner"
  | "agent"
  | "builder"
  | "loan_executive"
  | "loan_manager"
  | "loan_admin"
  | "super_admin";

export const LOAN_TEAM_ROLES: UserRole[] = [
  "loan_executive",
  "loan_manager",
  "loan_admin",
  "super_admin",
];

export const ADMIN_ROLES: UserRole[] = ["super_admin"];
