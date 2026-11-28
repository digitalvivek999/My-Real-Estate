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
    espresso: "#211711",
    darkMocha: "#30231C",
    champagneGold: "#C6A15B",
    softGold: "#E5C98A",
    warmIvory: "#F5EFE5",
    mutedBeige: "#B9AA98",
  },
  dsaPartner: {
    name: "Urban DSA",
    disclosure:
      "Home loan and property finance assistance is facilitated in partnership with Urban DSA. Final eligibility, interest rates, and loan sanction decisions are solely at the discretion of the respective authorized bank or NBFC.",
  },
  whatsapp: {
    number: process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || "",
    defaultMessage:
      "Hello AashiyanaX, I would like assistance with a Mumbai / MMR property enquiry.",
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
