import { GOVERNMENT_CATALOG } from "./government-catalog";
export { SECTORS, SECTOR_ICONS } from "./government-catalog";
// Curated scheme catalog used for matching and as the retrieval corpus for cited answers.
// 2026-27 last dates as published on the official portals (checked 8 Dec 2026). Portals can extend dates.
export type Category = "SC" | "ST" | "OBC" | "General" | "EWS" | "Minority";
export type Level = "school" | "pre-matric" | "post-matric" | "undergraduate" | "postgraduate" | "phd" | "diploma";

export interface Profile {
  name: string;
  age: number;
  gender: "female" | "male" | "other";
  state: string;
  category: Category;
  annualIncome: number;
  level: Level;
  marksPercent: number;
  disability: boolean;
  minority: boolean;
}

export interface Scheme {
  id: string;
  name: string;
  provider: string;
  type: "scholarship" | "subsidy" | "fellowship" | "loan-subsidy" | "government-scheme";
  sector?: string;
  government?: string;
  preliminary?: boolean;
  openingDate?: string | null;
  procedure?: string[];
  benefit: string;
  summary: string;
  eligibility: string[];
  documents: string[];
  deadline: string | null; // ISO last date for students, null when applications are rolling or not yet announced
  deadlineNote: string;
  applyUrl: string;
  sourceUrl: string;
  sourceName: string;
  rules: {
    levels?: Level[];
    categories?: Category[];
    maxIncome?: number;
    minMarks?: number;
    states?: string[];
    gender?: Profile["gender"][];
    disability?: boolean;
    minority?: boolean;
    maxAge?: number;
    minAge?: number;
  };
}

const ORIGINAL_SCHEMES: Scheme[] = [
  {
    id: "nsp-post-matric-sc",
    name: "Post Matric Scholarship for SC Students",
    provider: "Ministry of Social Justice & Empowerment",
    type: "scholarship",
    benefit: "Full tuition fees + maintenance allowance up to ₹13,500/yr",
    summary: "Centrally sponsored scholarship for Scheduled Caste students studying beyond Class 10, covering compulsory fees and a maintenance allowance.",
    eligibility: ["Belongs to Scheduled Caste", "Studying Class 11 or above", "Family income up to ₹2.5 lakh per year"],
    documents: ["Aadhaar card", "Caste certificate", "Income certificate", "Previous year marksheet", "Fee receipt", "Bank passbook (Aadhaar-seeded)", "Passport photo"],
    deadline: "2027-01-31",
    deadlineNote: "Last date set by each state on NSP; Karnataka SC students apply on SSP by 31 Jan 2027.",
    applyUrl: "https://ssp.karnataka.gov.in",
    sourceUrl: "https://scholarships.gov.in",
    sourceName: "National Scholarship Portal",
    rules: { levels: ["post-matric", "undergraduate", "postgraduate", "diploma", "phd"], categories: ["SC"], maxIncome: 250000 },
  },
  {
    id: "nsp-post-matric-st",
    name: "Post Matric Scholarship for ST Students",
    provider: "Ministry of Tribal Affairs",
    type: "scholarship",
    benefit: "Tuition fees + maintenance allowance",
    summary: "Financial assistance for Scheduled Tribe students pursuing post-matric or post-secondary education.",
    eligibility: ["Belongs to Scheduled Tribe", "Studying Class 11 or above", "Family income up to ₹2.5 lakh per year"],
    documents: ["Aadhaar card", "Tribe certificate", "Income certificate", "Previous year marksheet", "Fee receipt", "Bank passbook (Aadhaar-seeded)"],
    deadline: "2026-12-31",
    deadlineNote: "Karnataka ST students apply on SSP by 31 Dec 2026; other states set their own date on NSP.",
    applyUrl: "https://ssp.karnataka.gov.in",
    sourceUrl: "https://tribal.nic.in/Schemes.aspx",
    sourceName: "Ministry of Tribal Affairs",
    rules: { levels: ["post-matric", "undergraduate", "postgraduate", "diploma", "phd"], categories: ["ST"], maxIncome: 250000 },
  },
  {
    id: "pm-yasasvi-obc",
    name: "PM YASASVI Post Matric Scholarship (OBC/EBC/DNT)",
    provider: "Ministry of Social Justice & Empowerment",
    type: "scholarship",
    benefit: "Fees and academic allowance for OBC, EBC and DNT students",
    summary: "Integrated scholarship scheme for Other Backward Classes, Economically Backward Classes and De-notified Tribes for studies after Class 10.",
    eligibility: ["Belongs to OBC / EBC / DNT", "Studying Class 11 or above", "Family income up to ₹2.5 lakh per year"],
    documents: ["Aadhaar card", "OBC certificate", "Income certificate", "Previous year marksheet", "Fee receipt", "Bank passbook (Aadhaar-seeded)"],
    deadline: "2026-12-31",
    deadlineNote: "Karnataka OBC students apply on SSP (Backward Classes Welfare) by 31 Dec 2026; other states on NSP.",
    applyUrl: "https://ssp.karnataka.gov.in",
    sourceUrl: "https://socialjustice.gov.in/schemes",
    sourceName: "Ministry of Social Justice & Empowerment",
    rules: { levels: ["post-matric", "undergraduate", "postgraduate", "diploma"], categories: ["OBC"], maxIncome: 250000 },
  },
  {
    id: "csss-central-sector",
    name: "Central Sector Scheme of Scholarships for College Students",
    provider: "Department of Higher Education",
    type: "scholarship",
    benefit: "₹12,000/yr (UG) and ₹20,000/yr (PG)",
    summary: "Merit scholarship for students above the 80th percentile in Class 12 board exams pursuing regular degree courses.",
    eligibility: ["Above 80th percentile in Class 12", "Pursuing a regular degree course", "Family income up to ₹4.5 lakh per year"],
    documents: ["Aadhaar card", "Class 12 marksheet", "Income certificate", "College admission proof", "Bank passbook (Aadhaar-seeded)"],
    deadline: "2026-12-31",
    deadlineNote: "Fresh applications on NSP until 31 Dec 2026; institute verification after that.",
    applyUrl: "https://scholarships.gov.in",
    sourceUrl: "https://scholarships.gov.in",
    sourceName: "National Scholarship Portal",
    rules: { levels: ["undergraduate", "postgraduate"], maxIncome: 450000, minMarks: 80 },
  },
  {
    id: "aicte-pragati",
    name: "AICTE Pragati Scholarship for Girls",
    provider: "AICTE",
    type: "scholarship",
    benefit: "₹50,000 per year",
    summary: "Supports girl students admitted to AICTE-approved technical degree or diploma programmes.",
    eligibility: ["Girl student", "First year of AICTE-approved degree/diploma", "Family income up to ₹8 lakh per year", "Max two girls per family"],
    documents: ["Aadhaar card", "Income certificate", "Class 10 & 12 marksheets", "Admission letter", "Tuition fee receipt", "Bank passbook (Aadhaar-seeded)"],
    deadline: "2026-12-31",
    deadlineNote: "NSP student application open till 31 Dec 2026 (institute verification till 15 Jan 2027).",
    applyUrl: "https://scholarships.gov.in",
    sourceUrl: "https://www.aicte-india.org/schemes/students-development-schemes",
    sourceName: "AICTE Student Development Schemes",
    rules: { levels: ["undergraduate", "diploma"], gender: ["female"], maxIncome: 800000 },
  },
  {
    id: "aicte-saksham",
    name: "AICTE Saksham Scholarship for Specially-abled Students",
    provider: "AICTE",
    type: "scholarship",
    benefit: "₹50,000 per year",
    summary: "For students with 40% or more disability pursuing AICTE-approved technical education.",
    eligibility: ["Disability of 40% or more", "Enrolled in AICTE-approved degree/diploma", "Family income up to ₹8 lakh per year"],
    documents: ["Aadhaar card", "Disability certificate", "Income certificate", "Admission letter", "Bank passbook (Aadhaar-seeded)"],
    deadline: "2026-12-31",
    deadlineNote: "NSP student application open till 31 Dec 2026. Link your UDID on the UDID portal first.",
    applyUrl: "https://scholarships.gov.in",
    sourceUrl: "https://www.aicte-india.org/schemes/students-development-schemes",
    sourceName: "AICTE Student Development Schemes",
    rules: { levels: ["undergraduate", "diploma"], disability: true, maxIncome: 800000 },
  },
  {
    id: "pre-matric-minority",
    name: "Pre-Matric Scholarship for Minorities",
    provider: "Ministry of Minority Affairs",
    type: "scholarship",
    benefit: "Admission, tuition and maintenance support",
    summary: "Encourages students from minority communities to continue school education from Class 1 to 10.",
    eligibility: ["Belongs to a notified minority community", "Class 1–10", "At least 50% marks in previous exam", "Family income up to ₹1 lakh per year"],
    documents: ["Aadhaar card", "Community self-declaration", "Income certificate", "Previous year marksheet", "Bank passbook"],
    deadline: "2026-10-31",
    deadlineNote: "Pre-matric applications on NSP closed on 31 Oct 2026; watch for the 2027-28 window from June.",
    applyUrl: "https://scholarships.gov.in",
    sourceUrl: "https://scholarships.gov.in",
    sourceName: "National Scholarship Portal",
    rules: { levels: ["school", "pre-matric"], minority: true, maxIncome: 100000, minMarks: 50 },
  },
  {
    id: "nmmss",
    name: "National Means-cum-Merit Scholarship (NMMSS)",
    provider: "Department of School Education & Literacy",
    type: "scholarship",
    benefit: "₹12,000 per year (Class 9–12)",
    summary: "Merit-based support to reduce dropout at Class 8 for students from economically weaker families.",
    eligibility: ["Cleared the NMMS selection exam", "Studying in a government/aided school", "Family income up to ₹3.5 lakh per year", "At least 55% in Class 7"],
    documents: ["Aadhaar card", "NMMS exam result", "Income certificate", "School bonafide certificate", "Bank passbook"],
    deadline: null,
    deadlineNote: "Only students who cleared the NMMS exam can apply on NSP; check the scheme's date on the portal.",
    applyUrl: "https://scholarships.gov.in",
    sourceUrl: "https://scholarships.gov.in",
    sourceName: "National Scholarship Portal",
    rules: { levels: ["school", "pre-matric"], maxIncome: 350000, minMarks: 55 },
  },
  {
    id: "ka-ssp-post-matric",
    name: "Karnataka SSP Post-Matric Scholarship",
    provider: "Government of Karnataka",
    type: "scholarship",
    benefit: "Fee reimbursement + maintenance allowance",
    summary: "Karnataka State Scholarship Portal scheme for SC/ST/OBC/minority students studying beyond Class 10 in Karnataka.",
    eligibility: ["Domicile of Karnataka", "SC/ST/OBC/Minority category", "Studying Class 11 or above", "Income within category limit (₹2.5 lakh SC/ST, ₹1 lakh OBC Cat-1)"],
    documents: ["Aadhaar card", "Caste & income certificate (RD number)", "SATS / USN number", "Previous year marksheet", "Fee receipt", "Bank passbook (Aadhaar-seeded)"],
    deadline: "2026-12-31",
    deadlineNote: "Dates differ by department: SC 31 Jan 2027, ST/Technical/Collegiate 31 Dec 2026, Minority 30 Dec 2026.",
    applyUrl: "https://ssp.karnataka.gov.in",
    sourceUrl: "https://ssp.karnataka.gov.in",
    sourceName: "State Scholarship Portal, Karnataka",
    rules: { levels: ["post-matric", "undergraduate", "postgraduate", "diploma"], states: ["Karnataka"], categories: ["SC", "ST", "OBC", "Minority"], maxIncome: 250000 },
  },
  {
    id: "ka-vidyasiri",
    name: "Vidyasiri – Food & Accommodation Assistance (Karnataka)",
    provider: "Backward Classes Welfare Dept, Karnataka",
    type: "subsidy",
    benefit: "₹1,500 per month for 10 months",
    summary: "Monthly assistance for OBC students in Karnataka who could not get a government hostel seat.",
    eligibility: ["Domicile of Karnataka", "OBC category", "Post-matric course", "Family income up to ₹1 lakh per year", "Did not get a hostel seat"],
    documents: ["Aadhaar card", "Caste & income certificate (RD number)", "Admission proof", "Bank passbook (Aadhaar-seeded)"],
    deadline: "2026-12-31",
    deadlineNote: "Backward Classes Welfare Department schemes on SSP close 31 Dec 2026.",
    applyUrl: "https://ssp.karnataka.gov.in",
    sourceUrl: "https://ssp.karnataka.gov.in",
    sourceName: "State Scholarship Portal, Karnataka",
    rules: { levels: ["post-matric", "undergraduate", "postgraduate", "diploma"], states: ["Karnataka"], categories: ["OBC"], maxIncome: 100000 },
  },
  {
    id: "pm-usp-css-interest",
    name: "PM-Vidyalaxmi Education Loan Interest Subvention",
    provider: "Department of Higher Education",
    type: "loan-subsidy",
    benefit: "3% interest subvention on education loans up to ₹10 lakh",
    summary: "Collateral-free education loans with interest support for students admitted to top-ranked institutions.",
    eligibility: ["Admission to a qualifying higher education institution", "Family income up to ₹8 lakh per year for subvention"],
    documents: ["Aadhaar card", "Admission letter", "Income certificate", "Fee structure", "PAN card"],
    deadline: null,
    deadlineNote: "Open all year — apply after you get admission.",
    applyUrl: "https://pmvidyalaxmi.co.in",
    sourceUrl: "https://pmvidyalaxmi.co.in",
    sourceName: "PM-Vidyalaxmi Portal",
    rules: { levels: ["undergraduate", "postgraduate", "phd"], maxIncome: 800000 },
  },
  {
    id: "ugc-pg-single-girl",
    name: "PG Indira Gandhi Scholarship for Single Girl Child",
    provider: "UGC",
    type: "scholarship",
    benefit: "₹36,200 per year for 2 years",
    summary: "Supports single girl children pursuing a regular postgraduate degree.",
    eligibility: ["Only girl child of the family", "Regular first-year PG course", "Age up to 30 years at admission"],
    documents: ["Aadhaar card", "Single girl child affidavit", "UG marksheet", "PG admission proof", "Bank passbook"],
    deadline: "2026-12-31",
    deadlineNote: "Listed on NSP for 2026-27; confirm the exact date on the scheme page.",
    applyUrl: "https://scholarships.gov.in",
    sourceUrl: "https://scholarships.gov.in",
    sourceName: "National Scholarship Portal",
    rules: { levels: ["postgraduate"], gender: ["female"], maxAge: 30 },
  },
  {
    id: "inspire-she",
    name: "INSPIRE Scholarship for Higher Education (SHE)",
    provider: "Department of Science & Technology",
    type: "scholarship",
    benefit: "₹80,000 per year for natural/basic science",
    summary: "For top performers pursuing BSc/MSc in natural and basic sciences.",
    eligibility: ["Top 1% in Class 12 board or JEE/NEET rank under 10,000", "Pursuing BSc/BS/Int. MSc in natural sciences"],
    documents: ["Aadhaar card", "Class 12 marksheet", "Eligibility note / rank card", "College endorsement form", "Bank passbook"],
    deadline: null,
    deadlineNote: "Applications open once a year on the INSPIRE portal; check the current window there.",
    applyUrl: "https://online-inspire.gov.in",
    sourceUrl: "https://online-inspire.gov.in",
    sourceName: "INSPIRE – DST",
    rules: { levels: ["undergraduate"], minMarks: 90 },
  },
];

export const SCHEMES: Scheme[] = [...ORIGINAL_SCHEMES.map(s => ({...s, sector: "Education", government: s.rules.states?.includes("Karnataka") ? "Karnataka State" : "Central"})), ...GOVERNMENT_CATALOG];

export const STATES = ["Karnataka", "Maharashtra", "Tamil Nadu", "Kerala", "Andhra Pradesh", "Telangana", "Uttar Pradesh", "Bihar", "Delhi", "West Bengal", "Gujarat", "Rajasthan", "Other"];

export function getScheme(id: string): Scheme | undefined {
  return SCHEMES.find((s) => s.id === id);
}
