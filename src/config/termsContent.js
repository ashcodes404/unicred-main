// src/config/termsContent.js
// ─────────────────────────────────────────────────────────────
// WHAT THIS FILE IS
// Plain data for the Terms & Conditions page (src/pages/landing/TermsPage.jsx).
// Kept separate from landingContent.js because this is long-form legal
// copy, not marketing copy — different purpose, different file, so
// neither file becomes a giant grab-bag of unrelated content.
//
// EDITING THIS CONTENT
// Each entry in TERMS_SECTIONS becomes one numbered section on the page,
// with its own heading and a table-of-contents entry (generated
// automatically from `id` + `title` — you don't need to touch the TOC
// separately). `body` is an array of paragraph strings — each string in
// the array becomes its own <p> on the page, so break your text into the
// array wherever a new paragraph should start.
//
// THIS IS PLACEHOLDER LEGAL TEXT, NOT REAL LEGAL ADVICE. Replace it with
// text reviewed by an actual lawyer before this goes live for real users.
// ─────────────────────────────────────────────────────────────

export const TERMS_LAST_UPDATED = 'To be filled in when finalised' // TODO: set a real date when this content is finalised

export const TERMS_SECTIONS = [
  {
    id: 'introduction',
    title: '1. Introduction',
    body: [
      'These Terms & Conditions ("Terms") govern your access to and use of the Unicred school management platform ("Service"), operated by Unicred ("we", "us", "our"). By registering a school, creating an account, or otherwise using the Service, you agree to be bound by these Terms.',
      'If you are registering a school or accepting these Terms on behalf of an institution, you confirm that you have the authority to bind that institution to these Terms.',
    ],
  },
  {
    id: 'accounts',
    title: '2. Accounts & Roles',
    body: [
      'The Service provides separate account roles — Admin, HOD (Head of Department), Faculty, and Student — each with access limited to the data and actions appropriate to that role.',
      'You are responsible for keeping your account credentials confidential and for all activity that occurs under your account. Notify us immediately if you suspect unauthorised access to your account.',
    ],
  },
  {
    id: 'acceptable-use',
    title: '3. Acceptable Use',
    body: [
      'You agree not to misuse the Service — including attempting to access data outside your role\'s permissions, disrupting the Service for other users, or uploading unlawful or harmful content.',
      'Each school\'s data is isolated from every other school on the platform. Attempting to access, probe, or interfere with another school\'s data is strictly prohibited.',
    ],
  },
  {
    id: 'data-privacy',
    title: '4. Data & Privacy',
    body: [
      'We store the academic and personal data schools, faculty, and students provide (such as results, attendance, and profile information) in order to provide the Service.',
      'We do not sell student or school data to third parties. Data may be processed by trusted infrastructure providers (e.g. hosting, database, and email delivery services) solely to operate the Service.',
    ],
  },
  {
    id: 'payments',
    title: '5. Payments & Subscriptions',
    body: [
      'Schools subscribe to a paid plan to use the Service. Prices, billing cycles, and available plans are shown during registration and may change with reasonable notice.',
      'Subscription payments are processed by a third-party payment gateway. We do not store your full card details on our servers.',
    ],
  },
  {
    id: 'termination',
    title: '6. Termination',
    body: [
      'We may suspend or terminate access to the Service for accounts that violate these Terms, or for a school whose subscription has lapsed and not been renewed within the applicable grace period.',
      'You may stop using the Service at any time. Certain records may be retained after termination as required for legal, academic record-keeping, or legitimate business purposes.',
    ],
  },
  {
    id: 'liability',
    title: '7. Limitation of Liability',
    body: [
      'The Service is provided "as is". To the fullest extent permitted by law, we are not liable for indirect, incidental, or consequential damages arising from your use of the Service.',
    ],
  },
  {
    id: 'changes',
    title: '8. Changes to These Terms',
    body: [
      'We may update these Terms from time to time. Material changes will be communicated through the Service or by email. Continued use of the Service after changes take effect constitutes acceptance of the updated Terms.',
    ],
  },
  {
    id: 'contact',
    title: '9. Contact Us',
    body: [
      'If you have questions about these Terms, please reach out using the details on our Contact Us page.',
    ],
  },
]
