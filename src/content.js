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
  proof: ['Data Science at IIT Madras', 'COO at My Library App', '500+ students mentored'],
  photo: '/img/aryan.jpg',
  photoAlt: 'Aryan Kumar Singh in a blue shirt, a city lit up at dusk behind him',
  email: 'aryan.singh.ds28@gmail.com',
  socials: [
    { label: 'LinkedIn', url: 'https://www.linkedin.com/in/aryan-kr-singh-6a7978384' },
    { label: 'GitHub', url: 'https://github.com/aryannone' },
    { label: 'Instagram', url: 'https://www.instagram.com/_aryannone' },
  ],
};

export const manifesto = "I don't wait to know everything. I start, learn on the way, and figure it out.";

// Case studies: each step changes the screen inside the pinned frame.
export const caseStudies = [
  {
    id: 'portfolio-verse',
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
    title: 'My Library App',
    role: 'COO · Ongoing',
    link: { label: 'Visit mylibraryapp.in', url: 'https://mylibraryapp.in' },
    urls: ['register-2026.jpg', 'calls.log', 'seats', 'mylibraryapp.in'],
    steps: [
      { tab: 'Problem', h: 'Libraries still run on registers.', p: 'Study libraries track students, seats, fees and attendance on paper, scattered spreadsheets or software too complicated to use. Owners lose time, and money slips through.' },
      { tab: 'Listening', h: 'So we picked up the phone.', p: 'I reach library owners through <b>cold calls and offline visits</b>, gather their feedback, and bring what they need back to the team. Real problems, in their own words.' },
      { tab: 'Decision', h: 'One place for the whole library.', p: 'Student records, seat management, payments and expenses, attendance and sign-in. <b>Try the seat map:</b> tap a seat to book or free it.' },
      { tab: 'Where it is', h: 'Building it, with a team.', p: 'As COO I coordinate the management, tech, social media and data-extraction teams and help plan the product. I also designed the business card we hand out on visits.' },
    ],
  },
  {
    id: 'ipl-auction',
    title: 'IPL Auction Showdown 1v1',
    role: 'Concept & game design · Pitched',
    link: null,
    urls: ['registrations.csv', 'rules.md', 'auction-room', 'ipl-auction-showdown'],
    steps: [
      { tab: 'Problem', h: '500+ registrations. 36 seats.', p: 'Our IPL Auction Showdown event had far more people than the finale could hold. Shortlisting needed to be fair, quick, and actually fun.' },
      { tab: 'Idea', h: 'Let them play for it.', p: 'A head-to-head auction: two players in a private room, five players on the block, a strategy phase, and <b>₹10 crore</b> each to build the strongest 5-player team.' },
      { tab: 'Play', h: 'Bid. Outsmart. Win.', p: 'The winner is decided by team points and budget left. <b>Try a round:</b> bid against the rival and see who gets the player.' },
      { tab: 'Outcome', h: 'Pitched, not picked. Still hosted.', p: 'The game wasn’t approved for the event, but I tested it with friends and learned a lot. I went on to <b>host the live finale for the 36 finalists</b>.' },
    ],
  },
];

export const numbers = [
  { n: 500, suffix: '+', label: 'JEE students mentored with Mentor Bros' },
  { n: 20, suffix: '+', label: 'joined the paid mentorship programme' },
  { n: 36, suffix: '', label: 'finalists hosted at the IPL Auction Showdown finale' },
  { n: 3, suffix: 'rd', label: 'prize on stage at Kashiyatra ’26, IIT BHU' },
];

// Builder's journal: drag-to-scroll strip. photo: '' shows a labelled placeholder.
export const journal = [
  { title: 'Mentor Bros', when: '2025 · Co-founder', text: 'A JEE mentorship initiative with two friends. 500+ students, free sessions almost every Sunday, 20+ in paid mentorship. I designed the logo, tagline and socials.', photo: '/img/mentorbros-banner.jpg', alt: 'Mentor Bros banner: Have a bro at your each step towards success', fit: 'contain', bg: '#0b0b0b' },
  { title: 'Kashiyatra ’26 · 3rd prize', when: 'IIT BHU · Aayam', text: 'Stage play with Aayam at IIT BHU’s cultural festival.', photo: '', placeholder: 'Kashiyatra photo + certificate' },
  { title: 'IPL Auction Showdown', when: 'Host', text: 'Hosted the live finale for 36 finalists. PR, participant engagement, live auction memes, team coordination.', photo: '', placeholder: 'Finale photo' },
  { title: 'MLA business card', when: 'Design', text: 'Designed the card we hand to library owners on offline visits.', photo: '/img/mla-card.jpg', alt: 'My Library App business card held up in front of its Instagram page' },
  { title: 'Sportify', when: '2025–26 & 2026–27 · Core team', text: 'Planning, coordination and sports events for the community.', photo: '', placeholder: '' },
  { title: 'Events I helped run', when: 'Volunteer & support', text: 'Margazhi ’26 (volunteering & coordination), MindMuse, Savan ’26, Traitors, Sports Trivia.', photo: '', placeholder: 'Event photos' },
  { title: 'School stage', when: 'Host & organiser', text: 'Organised and hosted the 11th-standard farewell and a boys’ dance performance.', photo: '', placeholder: '' },
];

export const about = {
  title: 'The leader. The explorer. The entrepreneur. The communicator.',
  paragraphs: [
    'I enjoy turning an idea into something people can actually use more than coding for its own sake. I like taking on challenges, understanding the problem, and finding a way through.',
    'I’m adaptable, hardworking and always curious about what I can learn next. While I build my technical foundation, I’m just as interested in product, entrepreneurship, leadership and working with people.',
  ],
  photo: '/img/aryan-mural.jpg',
  photoAlt: 'Aryan standing in front of a colourful mural',
  interests: ['Badminton', 'Cricket', 'Strategy games', 'Music', 'Travel', 'Learning new things'],
};

export const education = [
  { school: 'Indian Institute of Technology Madras', detail: 'BS in Data Science and Applications · Foundation level', years: 'Sep 2025 – Sep 2029' },
  { school: 'Little Scholars Academy', detail: 'Class 12 · CBSE', years: '2024' },
  { school: 'Netaji Defence Academy', detail: 'Class 10 · CBSE', years: '2022' },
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
  title: 'Data Science Student · Aspiring Developer · Product Enthusiast',
  contact: [
    ['Email', 'aryan.singh.ds28@gmail.com', 'mailto:aryan.singh.ds28@gmail.com'],
    ['Portfolio', 'aryannone.vercel.app', 'https://aryannone.vercel.app'],
    ['LinkedIn', 'linkedin.com/in/aryan-kr-singh-6a7978384', 'https://www.linkedin.com/in/aryan-kr-singh-6a7978384'],
    ['GitHub', 'github.com/aryannone', 'https://github.com/aryannone'],
  ],
  summary:
    'IIT Madras BS student in Data Science and Applications who learns by building. I explore software development, product building and entrepreneurship through hands-on projects, and I enjoy turning ideas into things people can actually use, working with teams, hosting events and mentoring.',
  experience: [
    {
      role: 'Chief Operating Officer (COO)', org: 'My Library App', when: '2026 – Present',
      points: [
        'Coordinate the management, tech, social media and data-extraction teams for a library-management product.',
        'Take part in product planning and decisions on student data, seat management, payments and attendance.',
        'Reach library owners through offline outreach and cold calls, gather feedback and turn it into improvement areas for the team.',
        'Designed the business card used on offline visits.',
      ],
    },
    {
      role: 'Co-founder', org: 'Mentor Bros · JEE mentorship initiative', when: '2025 · 6 months',
      points: [
        'Started the initiative with two other core members; designed the logo, tagline and social media presence.',
        'Organised free Google Meet sessions almost every Sunday, averaging 35+ viewers, and mentored students one to one.',
        'Grew the community to 500+ students, with 20+ enrolled in the paid mentorship programme.',
      ],
    },
    {
      role: 'Core Team Member', org: 'Sportify', when: '2025–26 & 2026–27',
      points: ['Plan and coordinate sports-related activities and events for the community.'],
    },
  ],
  projects: [
    {
      name: 'Portfolio-Verse', note: 'Live · portfolio-verse-tau.vercel.app',
      text: 'A free tool that helps students and first-job seekers make a portfolio in minutes: fill in details, pick a template, publish with your own link or download the HTML. Found the problem, shaped the product and UX, and built it with AI-assisted development.',
    },
    {
      name: 'IPL Auction Showdown 1v1', note: 'Concept · pitched',
      text: 'A head-to-head cricket auction game (₹10 crore budget, 5-player teams) designed as a qualifier to shortlist 36 finalists from 500+ registrations. Shaped the concept, auction rules and UX, and playtested it with friends.',
    },
  ],
  education: [
    ['Indian Institute of Technology Madras', 'BS in Data Science and Applications · Foundation level', 'Sep 2025 – Sep 2029 (expected)'],
    ['Little Scholars Academy', 'Class 12 · CBSE', '2024'],
    ['Netaji Defence Academy', 'Class 10 · CBSE', '2022'],
  ],
  leadership: [
    'Host, IPL Auction Showdown: hosted the live finale for 36 finalists shortlisted from 500+ registrations; handled PR, participant engagement and live auction memes.',
    'Aayam, Kashiyatra ’26 (IIT BHU): 3rd prize in the stage play.',
    'Volunteering and event support: Margazhi ’26 (volunteering and coordination), MindMuse, Savan ’26, Traitors, Sports Trivia.',
    'School: organised and hosted the Class 11 farewell and a boys’ dance performance.',
  ],
  skills: [
    ['Programming', 'Python (comfortable with the basics), JavaScript (practising), HTML and CSS'],
    ['Building', 'AI-assisted development, rapid prototyping, turning ideas into working concepts'],
    ['Product & operations', 'Product planning, problem identification, team coordination, task and workflow management, user feedback and outreach'],
    ['Communication', 'Public speaking and hosting, mentoring, event coordination, community engagement'],
  ],
  interests: 'Badminton, cricket, strategy games, music, travel',
  pdf: '/Aryan-Kumar-Singh-Resume.pdf',
};
