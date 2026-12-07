// =====================================================================
//  Everything the site says lives here. Edit this file to change text,
//  links or photos; the layout and animations pick it up automatically.
//  Photos go in /public/img and are referenced as '/img/name.jpg'.
// =====================================================================

export const profile = {
  name: 'Aryan Kumar Singh',
  initials: 'AKS',
  headline: 'Data Science Student · Aspiring Developer · Product Enthusiast',
  tagline: ['I learn things, build things, and ', 'figure things out.'],
  status: 'Open to internships',
  // the strongest facts, shown under the tagline
  proof: ['Data Science at IIT Madras', 'COO at My Library App', 'Co-founded Mentor Bros'],
  photo: '/img/aryan-hero.webp',
  photoAlt: 'Aryan Kumar Singh in an olive t-shirt, smiling slightly',
  photoTags: [['📚', 'Learning'], ['💻', 'Building'], ['🌱', 'Growing'], ['🤝', 'Leading']],
  email: 'aryan.singh.ds28@gmail.com',
  socials: [
    { label: 'LinkedIn', url: 'https://www.linkedin.com/in/aryan-kr-singh-6a7978384' },
    { label: 'GitHub', url: 'https://github.com/aryannone' },
    { label: 'Instagram', url: 'https://www.instagram.com/_aryannone' },
  ],
};

// The three things I've built or co-run. They come out of the "A" on the loading
// screen (in this order) and then sit in the footer of the hero.
export const ventures = [
  { id: 'mentorbros', name: 'Mentor Bros', tagline: 'Have a bro at your each step towards success!', logo: '/img/mentorbros-logo.jpg', shape: 'v-round' },
  { id: 'mla', name: 'My Library App', tagline: 'A digital space for library owners', logo: '/img/mla-logo.jpg', shape: 'v-square' },
  { id: 'pv', name: 'Portfolio-Verse', tagline: 'Your portfolio, ready in ten minutes.', logo: '', shape: 'v-mark' },
];
// footer order, left to right
export const ventureOrder = ['mla', 'pv', 'mentorbros'];

export const manifesto = "I don't wait to know everything. I start, learn on the way, and figure it out.";

// Case studies: each step changes the screen inside the pinned frame.
export const caseStudies = [
  {
    id: 'portfolio-verse',
    facts: [['Role', 'Founder · product & UX'], ['Team', 'Solo'], ['Timeline', 'Oct 2026 – now'], ['Tools', 'AI-assisted development, HTML/CSS/JS'], ['Status', 'Live · free beta']],
    learned: 'Beginners don’t need more options, they need fewer. Every feature I cut made the first ten minutes easier, and that’s the part that decides whether someone finishes their portfolio.',
    stats: [{ text: 'Live', label: 'free in beta, with HTML export' }],
    title: 'Portfolio-Verse',
    role: 'Founder · Product & UX',
    link: { label: 'Open Portfolio-Verse', url: 'https://portfolio-verse-tau.vercel.app' },
    urls: ['untitled.html', 'templates', 'riya-sharma.html', 'portfolio-verse-tau.vercel.app'],
    steps: [
      { tab: 'Problem', h: 'Beginners don’t know where to start.', p: 'A portfolio means picking a layout, writing about yourself, designing it and getting it online. For a first-timer that’s four hard problems before anyone sees a single page.' },
      { tab: 'Insight', h: 'They don’t need a blank canvas.', p: 'They need a <b>starting point</b>. Most students already know what they’ve done; the blank page is what stops them. So the product starts from a finished template, never from zero.' },
      { tab: 'Decision', h: 'Fill in. Pick. Publish.', p: 'Details go into a simple form instead of code. You pick a template and a colour and see your own name in it straight away. <b>Try the colours in the frame.</b>' },
      { tab: 'Outcome', h: 'Live, and free in beta.', p: 'Google sign-in, your own link, or download the HTML. <b>My role:</b> found the problem, shaped the product and UX, set the design direction, built it with AI-assisted development.' },
    ],
  },
  {
    id: 'my-library-app',
    facts: [['Role', 'COO'], ['Team', '10 people'], ['Timeline', 'Jul 2026 – now'], ['Focus', 'Operations, outreach, product planning'], ['Status', 'Pre-launch']],
    learned: 'Real problems sound different from the ones you imagine at a desk. Talking to 6 library owners taught me to ask how they work today before suggesting anything new. And running a 10-person team taught me that clear weekly priorities matter more than long plans.',
    stats: [{ n: 10, label: 'people on the team I coordinate' }, { n: 6, label: 'libraries I approached for feedback' }],
    title: 'My Library App',
    role: 'COO · Jul 2026 – present',
    link: { label: 'Visit mylibraryapp.in', url: 'https://mylibraryapp.in' },
    urls: ['register-2026.jpg', 'calls.log', 'seats', 'mylibraryapp.in'],
    steps: [
      { tab: 'Problem', h: 'Libraries still run on registers.', p: 'Study libraries track students, seats, fees and attendance on paper, scattered spreadsheets or software too complicated to use. Owners lose time, and money slips through.' },
      { tab: 'Listening', h: 'So we picked up the phone.', p: 'I personally approached <b>6 libraries</b> through cold calls and offline visits to understand how they work and gather early feedback, then brought what they need back to the team.' },
      { tab: 'Decision', h: 'One place for the whole library.', p: 'Student records, seat management, payments and expenses, attendance and sign-in. <b>Try the seat map:</b> tap a seat to book or free it.' },
      { tab: 'Where it is', h: 'Building it, with a team.', p: 'As COO I coordinate a <b>10-member team</b> across management, tech, social media and outreach, and work with the founder on planning and feature priorities. The product is in pre-launch. I also designed our business card.' },
    ],
  },
  {
    id: 'ipl-auction',
    facts: [['Role', 'Concept & game design'], ['Team', 'Solo'], ['Timeline', 'Aug 2026 – now'], ['Tools', 'AI-assisted development'], ['Status', 'Working version · playtested']],
    learned: 'An idea can be good and still be the wrong fit for an event. Building it anyway taught me game balance (budget vs. points), and that watching friends play shows problems a rule sheet never will.',
    stats: [{ n: 500, suffix: '+', label: 'registrations' }, { n: 36, label: 'finalists, and I hosted the finale' }],
    title: 'IPL Auction Showdown 1v1',
    role: 'Concept & game design · Aug 2026',
    link: { label: 'Play IPL Auction 1v1', url: 'https://ipl-auction-showdown.vercel.app' },
    urls: ['registrations.csv', 'rules.md', 'auction-room', 'ipl-auction-showdown'],
    steps: [
      { tab: 'Problem', h: '500+ registrations. 36 seats.', p: 'Our IPL Auction Showdown event had far more people than the finale could hold. Shortlisting needed to be fair, quick, and actually fun.' },
      { tab: 'Idea', h: 'Let them play for it.', p: 'A head-to-head auction: two players in a private room, five players on the block, a strategy phase, and <b>₹10 crore</b> each to build the strongest 5-player team.' },
      { tab: 'Play', h: 'Bid. Outsmart. Win.', p: 'The winner is decided by team points and budget left. <b>Try a round:</b> bid against the rival and see who gets the player.' },
      { tab: 'Outcome', h: 'Not picked. Built anyway.', p: 'The game wasn’t picked for the event, so I built a working version and tested it with friends. I went on to <b>host the live finale for the 36 finalists</b>.' },
    ],
  },
];

// Builder's journal: drag-to-scroll strip. photo: '' shows a labelled placeholder.
export const journal = [
  { title: 'Mentor Bros', stat: { n: 500, suffix: '+', label: 'student community' }, when: 'Jul 2025 – Mar 2026 · Co-founder', text: 'A JEE mentorship initiative with two friends: a 500+ student community, free sessions averaging 35+ attendees and 20+ paid students. I mentored 15 students myself and designed the logo, tagline and socials.', photo: '/img/mentorbros-banner.jpg', alt: 'Mentor Bros banner: Have a bro at your each step towards success', fit: 'contain', bg: '#0b0b0b' },
  { title: 'Kashiyatra ’26 · 3rd prize', stat: { n: 3, suffix: 'rd', label: 'prize, IIT BHU' }, when: 'IIT BHU · Aayam', text: 'Stage play with Aayam at IIT BHU’s cultural festival.', photo: '', placeholder: 'Kashiyatra photo + certificate' },
  { title: 'IPL Auction Showdown', when: 'Host', text: 'Hosted the live finale for 36 finalists. PR, participant engagement, live auction memes, team coordination.', photo: '', placeholder: 'Finale photo' },
  { title: 'MLA business card', when: 'Design', text: 'Designed the card we hand to library owners on offline visits.', photo: '/img/mla-card.jpg', alt: 'My Library App business card held up in front of its Instagram page' },
  { title: 'Sportify', when: 'Nov 2025 – present · Core team', text: 'Sports event operations, team leadership, hosting, community management and PR.', photo: '', placeholder: '' },
  { title: 'Events I helped run', when: 'Volunteer & support', text: 'Margazhi ’26 (volunteering & coordination), MindMuse, Savan ’26, Traitors, Sports Trivia.', photo: '', placeholder: 'Event photos' },
  { title: 'School stage', when: 'Host & organiser', text: 'Organised and hosted the 11th-standard farewell and a boys’ dance performance.', photo: '', placeholder: '' },
];

export const about = {
  title: 'The leader. The explorer. The entrepreneur. The communicator.',
  paragraphs: [
    'I enjoy turning an idea into something people can actually use more than coding for its own sake. I like taking on challenges, understanding the problem, and finding a way through.',
    'I’m adaptable, hardworking and always curious about what I can learn next. While I build my technical foundation, I’m just as interested in product, entrepreneurship, leadership and working with people.',
  ],
  photo: '/img/aryan-about.jpg',
  photoAlt: 'Aryan sitting cross-legged on a yellow chair in a colourful café',
  interests: ['Badminton', 'Cricket', 'Strategy games', 'Music', 'Travel', 'Learning new things'],
};

export const education = [
  { school: 'Indian Institute of Technology Madras', detail: 'BS in Data Science and Applications · Foundation level', years: 'Sep 2025 – Sep 2029' },
  { school: 'Little Scholars Academy', detail: 'Class 12 · CBSE · 67%', years: '2024' },
  { school: 'Netaji Defence Academy', detail: 'Class 10 · CBSE · 85%', years: '2022' },
];

// Honest levels: what I can do today, not wishful percentages.
export const toolkit = [
  { group: 'Building', items: [['Python', 'Comfortable with the basics'], ['JavaScript', 'Practising'], ['HTML & CSS', 'Some practice'], ['AI-assisted development', 'Rapid prototyping']] },
  { group: 'Product & ops', items: [['Problem finding', 'Talking to users'], ['Product planning', 'Roadmaps, priorities'], ['Team coordination', 'Tasks & workflow'], ['Outreach', 'Cold calls, feedback']] },
  { group: 'People', items: [['Public speaking', 'Hosting events'], ['Mentoring', 'JEE aspirants'], ['Event coordination', 'Fests & clubs'], ['Community', 'Building & engaging']] },
];

export const closing = 'Thanks for exploring. I’m still learning, building, and figuring things out. This is only one part of the journey.';

// ---------------------------------------------------------------------
//  RÉSUMÉ - shown in the Résumé panel and used to make the PDF
//  (public/Aryan-Kumar-Singh-Resume.pdf). Ask to regenerate the PDF
//  after editing.
// ---------------------------------------------------------------------
export const resume = {
  name: 'Aryan Kumar Singh',
  title: 'Product & Operations · Startup Enthusiast · BS Data Science, IIT Madras',
  contact: [
    ['Email', 'aryan.singh.ds28@gmail.com', 'mailto:aryan.singh.ds28@gmail.com'],
    ['GitHub', 'github.com/aryannone', 'https://github.com/aryannone'],
    ['Location', 'Gorakhpur, Uttar Pradesh', ''],
    ['Portfolio', 'aryannone.vercel.app', 'https://aryannone.vercel.app'],
  ],
  summary:
    'IIT Madras BS Data Science student interested in product operations and early-stage startups. Experienced in coordinating teams, gathering user feedback, planning product features and turning ideas into AI-assisted prototypes. Strong in communication, ownership and execution.',
  education: [
    ['BS in Data Science and Applications', 'Indian Institute of Technology Madras · Foundation level · CGPA: 7.4', '', 'Relevant foundation: Python basics, data science concepts and analytical problem-solving.'],
    ['Intermediate (Class 12)', 'Little Scholars Academy · CBSE', '67%'],
    ['Matriculate (Class 10)', 'Netaji Defence Academy · CBSE', '85%'],
  ],
  experience: [
    {
      role: 'Chief Operating Officer', org: 'My Library App · mylibraryapp.in', when: 'Jul 2026 – Present',
      points: [
        'Coordinate a 10-member team across management, technical, social media and outreach functions; assign tasks and track progress.',
        'Work with the founder on operational decisions, product planning and feature prioritisation; communicate requirements to the technical team.',
        'Personally approached 6 libraries to understand workflows and gather early feedback. Product is in development/pre-launch.',
      ],
    },
    {
      role: 'Co-founder', org: 'Mentor Bros', when: 'Jul 2025 – Mar 2026',
      points: [
        'Co-founded a student-led JEE mentorship initiative with two other core members; personally mentored 15 students (6 paid, 9 free).',
        'The programme served 20+ paid students across the founding team; organised free online sessions averaging 35+ attendees.',
        'Contributed to mentor allocation, session planning, branding, social media and team coordination.',
      ],
    },
    {
      role: 'Core Team Member', org: 'Sportify', when: 'Nov 2025 – Present',
      points: ['Contribute to sports event operations, team leadership, hosting, community management and public relations.'],
    },
  ],
  projects: [
    {
      name: 'Portfolio Verse — Portfolio Builder', note: 'Oct 2026 – Present · portfolio-verse-tau.vercel.app',
      points: [
        'Identified the portfolio-creation challenge for students and beginners; independently shaped the product concept, user experience, features and workflows.',
        'Used AI-assisted development to build a live, editable portfolio-template experience with HTML export; continuing to improve the product.',
      ],
    },
    {
      name: 'IPL Auction 1v1 — Strategy Game', note: 'Aug 2026 – Present · ipl-auction-showdown.vercel.app',
      points: [
        'Independently conceptualised and designed a two-player IPL auction game, defining gameplay, auction mechanics, scoring logic and user flows.',
        'Used AI-assisted development to build a working version and tested it with friends.',
      ],
    },
  ],
  skills: [
    ['Product & Operations', 'Product planning, feature prioritisation, user outreach, task coordination, workflow management'],
    ['Leadership & Communication', 'Team coordination, mentoring, public speaking, hosting, community engagement'],
    ['Technical', 'Python (basics), HTML, CSS and JavaScript (some practice), AI-assisted prototyping'],
  ],
  additional: [
    'IIT BHU Kashiyatra ’26 stage-play team — 3rd prize.',
    'Event volunteering and engagement: IPL Auction Showdown, MindMuse, Traitors and Sports Trivia.',
  ],
  // Aryan's own PDF, served as the download
  pdf: '/Aryan-Kumar-Singh-Resume.pdf',
};

// Contact photo, in the same circle frame as the hero
export const contactPhoto = {
  src: '/img/aryan-contact.webp',
  alt: 'Aryan smiling, sitting in a yellow café booth',
  tags: [['☕', 'Coffee chats'], ['💬', 'Let’s talk'], ['🤝', 'Collaborate']],
};
