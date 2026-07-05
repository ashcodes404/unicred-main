// src/config/landingContent.js
// ─────────────────────────────────────────────────────────────
// WHAT IS THIS FILE?
// This file holds every piece of TEXT and DATA shown on the public
// marketing pages (Landing, Terms & Conditions, Contact Us). Nothing in
// this file is React/JSX — it's plain JavaScript objects and arrays.
//
// WHY DOES THIS FILE EXIST SEPARATELY FROM THE PAGES?
// If a founder's note, a phone number, or a feature description needs to
// change, you (or anyone on the team) should be able to edit ONE file —
// this one — without having to open a page component and risk breaking
// its layout/JSX. This is called "separating content from presentation":
// the JSX files (pages/sections) only decide HOW something looks, this
// file decides WHAT it says.
//
// HOW TO USE IT:
// Any page/section that needs this content does:
//   import { FOUNDER_NOTE } from '@/config/landingContent'
// and then reads FOUNDER_NOTE.name, FOUNDER_NOTE.note, etc. in its JSX.
//
// TODOs:
// Anything below marked "// TODO" is a placeholder value the project
// owner asked to fill in later with real details (founder photo, contact
// email, etc.). Search this file for "TODO" to find every one of them.
// ─────────────────────────────────────────────────────────────

// ── Brand ────────────────────────────────────────────────────
// The brand name used across every marketing page (navbar logo text,
// footer, page titles). Centralised here so a future rename only touches
// one line instead of every page.
export const BRAND_NAME = 'Unicred'

// ── Founder's Note ───────────────────────────────────────────
// Shown in the "Founder's Note" section on the landing page: a short,
// personal, signed message that makes the product feel human rather than
// purely corporate.
export const FOUNDER_NOTE = {
  // TODO: replace with the real founder's name
  name: 'TODO_FOUNDER_NAME',
  role: 'Founder & CEO, Unicred',
  // TODO: replace with the real founder's note. Keep it short (2-3
  // sentences) — this is meant to read like a personal message, not a
  // company mission statement.
  note:
    "We started Unicred because we watched schools drown in spreadsheets, " +
    "paper registers, and disconnected tools just to track results, " +
    "attendance, and timetables. We built the platform we wished every " +
    "school already had — one place, everything connected, nothing lost.",
  // TODO: replace with a real photo URL (e.g. an image imported from
  // src/assets, or a hosted URL). Until then, the FounderNote section
  // renders a placeholder avatar (initials on a gradient circle) instead
  // of an <img>, so there is no broken-image icon on screen.
  photoUrl: null,
}

// ── Contact Details ──────────────────────────────────────────
// A single source of truth for every contact detail shown anywhere:
// the landing page's Contact section, the full Contact Us page, and the
// footer. Update a value here and it updates everywhere at once.
export const CONTACT_DETAILS = {
  // TODO: replace with the real support/sales email
  email: 'TODO_CONTACT_EMAIL', // e.g. hello@unicred.com
  // TODO: replace with the real phone number
  phone: 'TODO_CONTACT_PHONE',
  // TODO: replace with the real office address
  address: 'TODO_CONTACT_ADDRESS',
  socials: [
    // TODO: replace href with the real LinkedIn URL
    { label: 'LinkedIn', href: 'TODO_LINKEDIN_URL' },
    // TODO: replace href with the real Twitter/X URL
    { label: 'Twitter', href: 'TODO_TWITTER_URL' },
    // TODO: replace href with the real Instagram URL
    { label: 'Instagram', href: 'TODO_INSTAGRAM_URL' },
  ],
}

// ── Navbar links ──────────────────────────────────────────────
// The anchor links shown in the navbar and footer. `href` starting with
// "#" scrolls to a section on the CURRENT page (only works while on the
// landing page); this is fine because the navbar always sends users back
// to "/" first if they click one from another page (see PublicNavbar.jsx).
export const NAV_LINKS = [
  { label: 'Guide', href: '/#guide' },
  { label: 'For Schools', href: '/#guide' },
  { label: 'For Students', href: '/#guide' },
  { label: 'Offers', href: '/#offers' },
  { label: 'Contact', href: '/contact' },
]

// ── "Why Us" feature grid ────────────────────────────────────
// Each entry becomes one animated card in the WhyUsSection. `icon` is the
// NAME of a lucide-react icon component (a string, not the component
// itself) — WhyUsSection.jsx looks this name up in lucide-react's icon
// map at render time. Keeping it a string here (instead of importing
// icons into this plain-data file) keeps this file free of React/JSX.
export const WHY_US_FEATURES = [
  {
    icon: 'CalendarRange',
    title: 'Academic Session Management',
    desc: 'Create odd/even semesters and manage their full lifecycle — upcoming, active, completed, archived — with every record permanently accessible.',
  },
  {
    icon: 'BarChart3',
    title: 'Automated Result Compilation',
    desc: 'Faculty upload marks per subject. The system tracks who has submitted, shows live progress, and notifies the HOD the moment compilation completes.',
  },
  {
    icon: 'CalendarClock',
    title: 'Timetable with Approval Flow',
    desc: 'HODs build the timetable and submit it to Admin for verification, with conflict detection before any slot is saved. Students see it once approved.',
  },
  {
    icon: 'ShieldCheck',
    title: 'Role-Based Access Control',
    desc: 'Four fully isolated portals — Student, Faculty, HOD, Admin — secured with JWT access tokens, refresh-token rotation, and per-device logout.',
  },
  {
    icon: 'TrendingUp',
    title: 'Student Portfolio & Analytics',
    desc: 'CGPA trends, subject performance, and reappear history, alongside a full profile of skills, projects, internships, achievements, and placements.',
  },
  {
    icon: 'Building2',
    title: 'Built for Multiple Schools',
    desc: 'Every school\'s data is fully isolated from every other school on the platform — one deployment, unlimited schools, zero data crossover.',
  },
]

// ── "Guide to the App" — audience tabs ───────────────────────
// Powers the audience-switching visual walkthrough (GuideSection.jsx).
// Each top-level key is one audience tab; each item in `steps` is one
// slide in that tab's walkthrough. `image` points at a placeholder
// graphic for now — swap these paths for real product screenshots later
// (see the long comment in GuideSection.jsx for exactly how to do that).
export const APP_GUIDE = {
  schools: {
    label: 'For Schools',
    steps: [
      {
        title: 'Set up your school in minutes',
        caption: 'Register your school, add departments, and invite HODs and faculty — no spreadsheets required.',
        image: '/guide-placeholders/schools-setup.svg',
      },
      {
        title: 'Approve timetables with confidence',
        caption: 'Review every department\'s timetable in one place, with automatic clash detection before anything is approved.',
        image: '/guide-placeholders/schools-timetable.svg',
      },
      {
        title: 'See the whole school at a glance',
        caption: 'One dashboard for every department\'s results, attendance, and faculty activity — always up to date.',
        image: '/guide-placeholders/schools-dashboard.svg',
      },
    ],
  },
  students: {
    label: 'For Students',
    steps: [
      {
        title: 'Your results, the moment they\'re published',
        caption: 'Check subject-wise marks, CGPA trends, and class rank as soon as your HOD releases results.',
        image: '/guide-placeholders/students-results.svg',
      },
      {
        title: 'Never miss a class',
        caption: 'Your approved timetable is always one tap away, synced the moment your department updates it.',
        image: '/guide-placeholders/students-timetable.svg',
      },
      {
        title: 'Build your academic portfolio',
        caption: 'Log achievements, internships, and projects in one profile you can carry beyond graduation.',
        image: '/guide-placeholders/students-portfolio.svg',
      },
    ],
  },
  faculty: {
    label: 'For Faculty & HOD',
    steps: [
      {
        title: 'Upload marks in one flow',
        caption: 'Enter marks for your assigned subjects and submit — the system handles compilation and notifies you when it\'s all in.',
        image: '/guide-placeholders/faculty-marks.svg',
      },
      {
        title: 'Build the timetable together',
        caption: 'HODs assemble the department timetable and send it for Admin approval, with conflicts flagged automatically.',
        image: '/guide-placeholders/faculty-timetable.svg',
      },
      {
        title: 'Track your department at a glance',
        caption: 'HODs get a live view of submissions, pending approvals, and department-wide performance.',
        image: '/guide-placeholders/faculty-dashboard.svg',
      },
    ],
  },
}
