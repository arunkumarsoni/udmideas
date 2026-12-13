import React, { useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  ChevronDown,
  Code2,
  Globe2,
  HelpCircle,
  Layers,
  MessageCircle,
  Phone,
  Quote,
  Search,
  ShieldCheck,
  Sparkles,
  Star,
  TrendingUp
} from 'lucide-react';

type ServiceCategory = 'all' | 'web' | 'search' | 'growth';

interface ServiceItem {
  number: number;
  title: string;
  category: Exclude<ServiceCategory, 'all'>;
  whatWeDo: string;
  howWeWork: string;
  benefit: string;
  statistic: string;
  href?: string;
}

const SERVICES_LIST: ServiceItem[] = [
  {
    number: 1,
    title: 'Website design and development (custom coded)',
    category: 'web',
    whatWeDo:
      'as a web design company, we build custom-coded websites around your brand, buyers and languages.',
    howWeWork:
      'we wireframe key pages, design for mobile first, write clean code and add multilingual URL structures with hreflang tags.',
    benefit:
      'a fast, flexible site that you can expand into new countries without fighting a template.',
    statistic:
      '6.15 billion people used the internet in October 2026, or 73.9% of the world.',
    href: '/website-design-development/'
  },
  {
    number: 2,
    title: 'Search Engine Optimization (SEO)',
    category: 'search',
    whatWeDo:
      'when you hire our SEO expert team, we handle technical, on-page, off-page, local and international SEO.',
    howWeWork:
      'we audit the site, research keywords country by country, fix crawl issues, publish useful content and earn relevant links.',
    benefit:
      'qualified organic visitors and a search presence that keeps building value.',
    statistic:
      'search engines are used by 45.3% of online adults to research brands, ahead of social networks at 41.8%.',
    href: '/multilingual-search-engine-optimization/'
  },
  {
    number: 3,
    title: 'SMO and Social Media Marketing',
    category: 'growth',
    whatWeDo:
      'we optimise social profiles and run organic and paid social media marketing.',
    howWeWork:
      'we choose the platforms your buyers use, build a content calendar, localise captions, manage communities and test paid audiences.',
    benefit:
      'steady visibility, stronger trust and more enquiries from the feeds your customers check daily.',
    statistic:
      'there were 5.81 billion social media user identities in October 2026. Identities may not equal unique people.',
    href: '/social-media-marketing/'
  },
  {
    number: 4,
    title: 'PPC and Google Ads',
    category: 'growth',
    whatWeDo:
      'we plan and manage Google Ads search, display, shopping and remarketing campaigns.',
    howWeWork:
      'we set up conversion tracking first, group keywords by intent, write ads in each language, block wasted terms and test landing pages.',
    benefit:
      'quick traffic, controlled budgets and a clear view of cost per lead.',
    statistic:
      'Statista figures reported by DataReportal put 2026 search ad spend on track for about US$376 billion.',
    href: '/pay-per-click/'
  },
  {
    number: 5,
    title: 'Video creation',
    category: 'growth',
    whatWeDo:
      'we create explainers, product demos, short reels and ad videos.',
    howWeWork:
      'we write the script, storyboard it, produce and edit, then add subtitles or voice-over for each market.',
    benefit: 'complex offers become easy to understand and share.',
    statistic: '92.1% of online adults watch online video each week.'
  },
  {
    number: 6,
    title: 'Branding',
    category: 'growth',
    whatWeDo:
      'we shape your positioning, messaging, voice and visual identity.',
    howWeWork:
      'we interview your team, study competitors, check how names and colours read across cultures and document brand guidelines.',
    benefit:
      'buyers recognise you consistently in every country and channel.',
    statistic:
      'the typical online adult relies on 5.82 channels to discover new brands.'
  },
  {
    number: 7,
    title: 'Online Reputation Management (ORM)',
    category: 'growth',
    whatWeDo:
      'we monitor reviews, brand mentions and search results about your business.',
    howWeWork:
      'we set up alerts, draft personal replies, invite genuine customer reviews, report fake ones and publish accurate brand content.',
    benefit: 'more trust at the moment a prospect is deciding.',
    statistic:
      '97% of US consumers surveyed read reviews for local businesses, and 89% expect owners to respond (BrightLocal, 2026).'
  },
  {
    number: 8,
    title: 'Answer Engine Optimization (AEO)',
    category: 'search',
    whatWeDo:
      'we structure your content so search engines can lift clear answers into featured snippets, voice results and AI summaries.',
    howWeWork:
      'we map real buyer questions, write direct answers, add tables and lists, and mark up pages with schema.',
    benefit:
      'your brand has a better chance of being the answer, even before a click.',
    statistic:
      'a Pew Research Center study of US users (March 2025 data) found link clicks on 8% of visits with an AI summary, versus 15% without.',
    href: '/answer-engine-optimization/'
  },
  {
    number: 9,
    title: 'Generative Engine Optimization (GEO)',
    category: 'search',
    whatWeDo:
      'we improve how AI tools such as ChatGPT, Gemini, Claude and Perplexity understand and cite your business.',
    howWeWork:
      'we strengthen entity signals, publish original expert content, keep facts consistent across the web and track AI mentions.',
    benefit:
      'early visibility where more buyers now compare options. No provider can guarantee an AI citation.',
    statistic:
      'DataReportal counted 3.24 billion active users of generative AI platforms in October 2026, a figure that may include duplicates.',
    href: '/generative-engine-optimization/'
  },
  {
    number: 10,
    title: 'Influencer Marketing',
    category: 'growth',
    whatWeDo:
      'we connect your brand with creators who fit your audience and market.',
    howWeWork:
      'we shortlist creators, check engagement and fake-follower signals, agree briefs and disclosures, then track codes and links.',
    benefit: 'borrowed trust and local reach with measurable outcomes.',
    statistic:
      'the global influencer market is estimated at US$26.5 billion in 2026 (Statista, cited by Shopify).'
  },
  {
    number: 11,
    title: 'E-Commerce Marketing',
    category: 'growth',
    whatWeDo:
      'we grow online stores through product SEO, shopping ads, email, social commerce and conversion work.',
    howWeWork:
      'we clean product data, improve category pages, recover abandoned carts and localise currency, payment and delivery information.',
    benefit:
      'more relevant shoppers, higher order value and stronger repeat sales.',
    statistic:
      'Statista estimates US$3.86 trillion in online consumer goods spending in 2026.',
    href: '/digital-marketing-services/'
  },
  {
    number: 12,
    title: 'UI/UX Design',
    category: 'web',
    whatWeDo:
      'we design interfaces that are clear, accessible and easy to buy from.',
    howWeWork:
      'we map user journeys, create wireframes and clickable prototypes, test with users and support right-to-left layouts for Arabic.',
    benefit: 'less confusion, fewer abandoned forms and happier visitors.',
    statistic:
      "mobile devices account for 57.5% of traffic to the world's top 10,000 web domains."
  },
  {
    number: 13,
    title: 'Analytics and Strategy Consulting',
    category: 'search',
    whatWeDo:
      'hire our consultants to turn scattered data into a practical growth roadmap.',
    howWeWork:
      'we configure Google Analytics 4, Search Console and tag tracking, build dashboards and review priorities with your team.',
    benefit: 'you see which channels earn money and where to invest next.',
    statistic:
      'online adults use 3.8 channels on average to research brands.'
  },
  {
    number: 14,
    title: 'Logo and Graphic Design',
    category: 'growth',
    whatWeDo:
      'we design logos, social creatives, brochures, infographics, ad banners and presentations.',
    howWeWork:
      'we start with a brief, present original concepts, refine your choice and deliver print and web files.',
    benefit:
      'professional visuals that make your message easy to remember.',
    statistic:
      'people spend an average of 19 hours and 18 minutes a week on social and video platforms, where design must earn attention.'
  },
  {
    number: 15,
    title: 'Website Support and Maintenance',
    category: 'web',
    whatWeDo: 'we keep your site updated, backed up, secure and working.',
    howWeWork:
      'we apply tested updates, monitor uptime, scan for threats, fix bugs and report each change.',
    benefit: 'fewer emergencies and more time for your business.',
    statistic:
      'Patchstack logged 11,334 new WordPress ecosystem vulnerabilities in 2025, up 42% year on year.'
  },
  {
    number: 16,
    title: 'Frontend Development',
    category: 'web',
    whatWeDo:
      'hire our frontend developer team for React JS, JavaScript, HTML and CSS interfaces.',
    howWeWork:
      'we build reusable components, follow accessibility practices and test across browsers and screen sizes.',
    benefit: 'a responsive experience that is simpler to extend.',
    statistic:
      'React was used by 41.5% of respondents to the Stack Overflow 2026 web framework question.'
  },
  {
    number: 17,
    title: 'Full-Stack Web Development',
    category: 'web',
    whatWeDo:
      'we build complete web applications, portals, dashboards and SaaS products.',
    howWeWork:
      'we define user stories, design the data model, ship in short milestones and hand over documented code.',
    benefit: 'one team owns the interface, server, database and deployment.',
    statistic:
      'JavaScript was used by 62.0% and TypeScript by 43.8% of developers answering the 2026 language question.'
  },
  {
    number: 18,
    title: 'Backend Development',
    category: 'web',
    whatWeDo:
      'we develop APIs, databases, payment connections, CRM links and automation.',
    howWeWork:
      'we plan architecture, secure access, validate data, test endpoints and monitor errors.',
    benefit:
      'reliable systems that can handle growth and connect your tools.',
    statistic:
      'Node.js (46.4%) led web technologies and PostgreSQL (57.9%) led databases in the same survey.'
  },
  {
    number: 19,
    title: 'Website Speed Optimization',
    category: 'web',
    whatWeDo: 'we improve loading speed and Core Web Vitals.',
    howWeWork:
      'we measure real pages, compress images, trim scripts, tune caching and servers, then retest.',
    benefit:
      'smoother browsing and a better chance of conversion, especially on mobile.',
    statistic:
      'a Google-commissioned Deloitte study (2019 data) linked a 0.1-second mobile speed gain to 8.4% higher retail and 10.1% higher travel conversions.'
  },
  {
    number: 20,
    title: 'CMS Development',
    category: 'web',
    whatWeDo:
      'we build and migrate WordPress, headless and custom content management systems.',
    howWeWork:
      'we model your content, set editor roles, preserve URLs and redirects during migration and train your staff.',
    benefit:
      'your team can publish in several languages without waiting for a developer.',
    statistic:
      'WordPress ran 39.5% of all websites on 4 November 2026, based on W3Techs data.'
  }
];

const HOW_WE_WORK_STEPS = [
  {
    step: '01',
    title: 'Discover',
    desc: 'we study your business, buyers, competitors and target countries.'
  },
  {
    step: '02',
    title: 'Plan',
    desc: 'we set keywords, channels, budget, timeline and measurable goals.'
  },
  {
    step: '03',
    title: 'Build',
    desc: 'we design, code, write and localise.'
  },
  {
    step: '04',
    title: 'Launch',
    desc: 'we test speed, tracking, mobile layout and indexing.'
  },
  {
    step: '05',
    title: 'Grow',
    desc: 'we report results, learn from the data and improve every month.'
  }
];

const INDUSTRIES_DATA = [
  {
    industry: 'Healthcare and dental clinics, including Texas practices',
    help: 'Local SEO, booking-focused design, review management'
  },
  {
    industry: 'E-commerce, fashion and jewellery',
    help: 'Product SEO, shopping ads, social commerce'
  },
  {
    industry: 'IT, SaaS and technology',
    help: 'Technical content, AEO, GEO, full-stack development'
  },
  {
    industry: 'Construction and home services',
    help: 'Location pages, Google Business Profile, PPC leads'
  },
  {
    industry: 'Manufacturing, wholesale and logistics',
    help: 'B2B international SEO, catalogues, portals'
  },
  {
    industry: 'Travel, hospitality, spa and wellness',
    help: 'Multilingual booking sites, video, reputation work'
  },
  {
    industry: 'Education, finance, real estate and professional services',
    help: 'Trust content, lead funnels, analytics'
  }
];

const MARKETS_DATA = [
  {
    market: 'USA',
    focus: 'City and state SEO, Google Ads, local reviews',
    href: '/usa/'
  },
  {
    market: 'Israel and Gulf countries',
    focus: 'Right-to-left design, Arabic content, mobile-first campaigns',
    href: '/arab-world/'
  },
  {
    market: 'Latin America',
    focus: 'Spanish SEO with country-level vocabulary',
    href: '/latam/'
  },
  {
    market: 'Europe',
    focus: 'French, German and Polish pages with correct hreflang',
    href: '/eu/'
  },
  {
    market: 'Australia',
    focus: 'Local intent keywords, lead generation, automation'
  },
  {
    market: 'India',
    focus: 'Web development and marketing delivery from Jaipur'
  }
];

const FUTURE_STRATEGIES = [
  {
    title: 'Protect your base',
    desc: 'keep your website fast, crawlable and trustworthy.'
  },
  {
    title: 'Become quotable',
    desc: 'publish first-hand expertise that answer engines can verify.'
  },
  {
    title: 'Spread demand',
    desc: 'combine SEO, ads, social, video, email and reviews.'
  },
  {
    title: 'Expand by evidence',
    desc: 'test one language or country, measure, then scale.'
  }
];

const WEBSITE_PACKAGES = [
  {
    name: 'Starter',
    price: '$500 to $1,500',
    bestFor: 'New and local businesses',
    includes: 'Up to 7 custom pages, mobile design, basic on-page SEO',
    featured: false
  },
  {
    name: 'Business',
    price: '$1,500 to $5,000',
    bestFor: 'Growing companies',
    includes: 'Up to 20 pages, CMS, analytics, speed setup',
    featured: false
  },
  {
    name: 'Global Growth',
    price: '$5,000 to $15,000',
    bestFor: 'Multi-country brands and stores',
    includes: 'Multilingual structure, e-commerce, international SEO foundation',
    featured: true
  },
  {
    name: 'Enterprise',
    price: '$15,000 to $50,000',
    bestFor: 'SaaS, portals and large catalogues',
    includes: 'Full-stack development, integrations, custom workflows',
    featured: false
  }
];

const SERVICE_PRICING = [
  { service: 'Website design and development', price: '$500', billing: 'Per project' },
  { service: 'Search Engine Optimization', price: '$500', billing: 'Per month' },
  { service: 'SMO and Social Media Marketing', price: '$400', billing: 'Per month' },
  { service: 'PPC Google Ads management', price: '$400', billing: 'Per month, ad spend separate' },
  { service: 'Video creation', price: '$200', billing: 'Per video' },
  { service: 'Branding', price: '$800', billing: 'Per project' },
  { service: 'Online Reputation Management', price: '$400', billing: 'Per month' },
  { service: 'Answer Engine Optimization', price: '$500', billing: 'Per month' },
  { service: 'Generative Engine Optimization', price: '$600', billing: 'Per month' },
  { service: 'Influencer Marketing management', price: '$600', billing: 'Per campaign, creator fees separate' },
  { service: 'E-Commerce Marketing', price: '$700', billing: 'Per month, ad spend separate' },
  { service: 'UI/UX Design', price: '$600', billing: 'Per project' },
  { service: 'Analytics and Strategy Consulting', price: '$500', billing: 'Per engagement' },
  { service: 'Logo and Graphic Design', price: '$150', billing: 'Per project' },
  { service: 'Website Support and Maintenance (after year 1)', price: '$100', billing: 'Per month' },
  { service: 'Frontend Development', price: '$800', billing: 'Per project' },
  { service: 'Full-Stack Web Development', price: '$2,500', billing: 'Per project' },
  { service: 'Backend Development', price: '$1,200', billing: 'Per project' },
  { service: 'Website Speed Optimization', price: '$300', billing: 'Per project' },
  { service: 'CMS Development', price: '$700', billing: 'Per project' }
];

const CLIENT_REVIEWS = [
  {
    quote:
      'I have started a long term business relationship with Arun, for SEO optimization and web architecture. This is his first month on the job and I will continue assessing his achievements over the coming months. Outstanding professionalism.',
    author: 'Anis',
    role: 'eCommerce Clothing Store, Saudi Arabia'
  },
  {
    quote:
      "Arun did a great job of improving our SEO and building our custom web assets on this project. We'll definitely be working with him on the next one.",
    author: 'Ray',
    role: 'Wireless Products, USA'
  },
  {
    quote:
      'Very good developer and writer! Delivered clean, fast-loading code that exceeded our expectations.',
    author: 'Kivi',
    role: 'IT Industry, France'
  },
  {
    quote:
      "Great work! Though the work required lot of time to be completed, Arun didn't gave up and completed the work even though the money he'll receive was very less! Awesome person and developer! Recommend to anyone!",
    author: 'Abhishek',
    role: 'Branding & Creative Services, Brazil'
  },
  {
    quote:
      'Mr Arun is an honest and professional person. Clean code, punctual delivery, and zero hidden fees. We will work together again.',
    author: 'Hanz',
    role: 'eCommerce Fashion Shop, Ireland'
  },
  {
    quote:
      'Expert with an eye for detail. Built our dental practice site with speed and precision. I strongly recommend him for all your web design and SEO needs.',
    author: 'Kamlesh',
    role: 'Dental Practice, Poland'
  }
];

const FAQ_ITEMS = [
  {
    q: '1. What are multilingual digital marketing services?',
    a: 'They are SEO, advertising, content and web services planned for buyers in different languages and countries. We localise keywords, messages and user experience instead of only translating words.'
  },
  {
    q: '2. Which countries do you serve?',
    a: 'We serve clients in the USA, Israel, the Gulf, Latin America, Europe and Australia, and we welcome enquiries from other markets.'
  },
  {
    q: '3. Which languages can you plan campaigns in?',
    a: 'We plan campaigns in English, Spanish, French, German, Arabic and Polish. Ask us about other languages.'
  },
  {
    q: '4. How much does a website cost at UDMIDEAS?',
    a: 'Our website packages range from $500 to $50,000. Every package includes 1 year of free cloud hosting and 1 year of maintenance support.'
  },
  {
    q: '5. Can I hire only an SEO expert or only a developer?',
    a: 'Yes. You can hire an SEO expert, a frontend, backend or full-stack developer, or a consultant for a single project or ongoing support.'
  },
  {
    q: '6. How long does SEO take to show results?',
    a: 'Early technical gains can appear within weeks. Meaningful organic growth usually takes 3 to 6 months or longer, depending on competition and site history.'
  },
  {
    q: '7. What is the difference between SEO, AEO and GEO?',
    a: 'SEO helps pages rank in search results. AEO shapes content into direct answers. GEO helps generative AI tools understand and cite your brand.'
  },
  {
    q: '8. Do you build custom-coded websites or use templates?',
    a: 'We specialise in custom-coded websites, including React JS. We also provide CMS development when your team needs easy editing.'
  },
  {
    q: '9. Do you guarantee first-page rankings or AI citations?',
    a: 'No. Search engines and AI tools control their own results. We commit to a clear plan, transparent work and honest reporting.'
  },
  {
    q: '10. How do we start?',
    a: 'Share your website, goals, target countries and budget. We review them and propose scope, timeline and price.'
  }
];

export const ServicesOverviewContent: React.FC = () => {
  const [activeCategory, setActiveCategory] = useState<ServiceCategory>('all');
  const [openFaqIdx, setOpenFaqIdx] = useState<number | null>(0);

  const filteredServices =
    activeCategory === 'all'
      ? SERVICES_LIST
      : SERVICES_LIST.filter((s) => s.category === activeCategory);

  const filterButtons: { id: ServiceCategory; label: string; count: number }[] = [
    { id: 'all', label: 'All Services', count: SERVICES_LIST.length },
    {
      id: 'web',
      label: 'Web, UI/UX & Engineering',
      count: SERVICES_LIST.filter((s) => s.category === 'web').length
    },
    {
      id: 'search',
      label: 'SEO, AEO, GEO & Analytics',
      count: SERVICES_LIST.filter((s) => s.category === 'search').length
    },
    {
      id: 'growth',
      label: 'PPC, Social, Video & Brand',
      count: SERVICES_LIST.filter((s) => s.category === 'growth').length
    }
  ];

  return (
    <div className="space-y-16 text-left">
      {/* 1. Hero Header Section */}
      <header className="rounded-2xl bg-[#0F172A] text-white p-6 sm:p-10 lg:p-12 border border-slate-800 shadow-xl relative overflow-hidden">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 -right-24 w-72 h-72 rounded-full bg-[#1D4ED8]/25 blur-[90px]"
        />
        <div className="relative z-10 max-w-4xl space-y-6">
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="font-semibold text-blue-300 bg-blue-950/80 px-3 py-1 rounded-md border border-blue-700/60 uppercase tracking-[0.06em]">
              Multilingual Digital Marketing &amp; Custom Engineering
            </span>
            <span aria-hidden="true" className="text-slate-400">·</span>
            <span className="text-amber-300 font-mono font-semibold">Packages from $500</span>
            <span aria-hidden="true" className="text-slate-400">·</span>
            <span className="text-slate-300 font-medium">15+ Years SEO Experience</span>
          </div>

          <h1 className="text-[30px] sm:text-[42px] lg:text-[46px] font-extrabold text-white tracking-[-0.02em] leading-[1.14] text-balance">
            Multilingual Multi-country UDMIDEAS Services to Grow Business
          </h1>

          <div className="space-y-4 text-sm sm:text-base text-slate-300 leading-[1.7] max-w-3xl">
            <p>
              We provide multilingual digital marketing services that help businesses win customers in more than one country. At UDMIDEAS, we design, code, rank and promote websites for companies in the USA, Israel, the Gulf, Latin America, Europe and Australia. Whether you want to hire an SEO expert, hire a developer or hire consultants for a full growth plan, we bring those skills into one accountable team.
            </p>
            <p>
              Language decides sales. In a CSA Research survey of 8,709 consumers in 29 countries (2020), <strong className="text-white font-semibold">76% of online shoppers</strong> preferred product information in their own language. Another <strong className="text-white font-semibold">40% said they would never buy</strong> from websites in other languages. We therefore plan English, Spanish, French, German, Arabic and Polish campaigns around how local buyers actually search.
            </p>
          </div>

          <p className="text-sm font-semibold text-blue-200">
            Get a free consultation or call us on{' '}
            <a href="tel:+919521186150" className="text-white underline hover:text-blue-300 font-mono">
              +91-9521186150
            </a>
            .
          </p>

          <div className="flex flex-col sm:flex-row flex-wrap items-stretch sm:items-center gap-3 pt-1">
            <a
              href="#inquiry-form"
              className="group inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl text-sm font-semibold text-white bg-[#1D4ED8] hover:bg-[#1E40AF] shadow-lg shadow-blue-900/40 transition-all duration-200"
            >
              <span>Get a Free Consultation</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform duration-200" />
            </a>

            <a
              href="tel:+919521186150"
              className="inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-xl text-sm font-semibold text-white bg-white/10 hover:bg-[#0F172A]/15 border border-white/15 transition-all duration-200"
            >
              <Phone className="w-4 h-4 text-amber-400" />
              <span>Call +91-9521186150</span>
            </a>

            <a
              href="https://wa.me/919521186150?text=Hello%20Arun,%20I%20would%20like%20a%20free%20consultation%20about%20UDMIDEAS%20multilingual%20services."
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-xl text-sm font-semibold text-emerald-300 bg-emerald-950/60 hover:bg-emerald-900/60 border border-emerald-700/50 transition-all duration-200"
            >
              <MessageCircle className="w-4 h-4" />
              <span>WhatsApp Arun</span>
            </a>
          </div>
        </div>
      </header>

      {/* 2. Why Choose Us + How We Work */}
      <section aria-labelledby="why-choose-heading" className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <div className="lg:col-span-5 p-6 sm:p-8 rounded-2xl bg-white border border-[#E2E8F0] shadow-xs flex flex-col justify-between space-y-6">
          <div className="space-y-4">
            <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#1D4ED8] uppercase tracking-[0.08em]">
              <ShieldCheck className="w-4 h-4" />
              <span>Founder-Led Technical Team</span>
            </div>
            <h2
              id="why-choose-heading"
              className="text-2xl sm:text-[28px] font-bold text-[#0F172A] leading-tight tracking-tight"
            >
              Why choose our SEO company and web development company
            </h2>
            <p className="text-sm sm:text-base text-[#475569] leading-[1.7]">
              Our work is led by <strong className="text-[#0F172A] font-semibold">Arun</strong>, founder of UDMIDEAS, who has more than 15 years of SEO experience. We work as hands-on technical specialists, so CTOs and founders get clear answers about code, data and priorities.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-3 pt-4 border-t border-[#E2E8F0]">
            <div className="p-3.5 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0]">
              <div className="text-xl font-extrabold text-[#1D4ED8] font-mono tabular-nums">76%</div>
              <div className="text-xs text-[#475569] mt-0.5 leading-snug">Prefer product info in native language</div>
            </div>
            <div className="p-3.5 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0]">
              <div className="text-xl font-extrabold text-[#0F172A] font-mono tabular-nums">15+ Yrs</div>
              <div className="text-xs text-[#475569] mt-0.5 leading-snug">Hands-on SEO &amp; custom code</div>
            </div>
          </div>
        </div>

        <div className="lg:col-span-7 p-6 sm:p-8 rounded-2xl bg-white border border-[#E2E8F0] shadow-xs space-y-5">
          <div className="flex items-center justify-between flex-wrap gap-2">
            <h3 className="text-xl sm:text-2xl font-bold text-[#0F172A]">How we work</h3>
            <span className="text-xs font-mono font-semibold text-[#1D4ED8] bg-blue-50 px-2.5 py-1 rounded-md border border-blue-200">
              5-Stage Delivery Process
            </span>
          </div>

          <ol className="space-y-3">
            {HOW_WE_WORK_STEPS.map((item) => (
              <li
                key={item.step}
                className="flex items-start gap-3.5 p-3.5 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0]"
              >
                <span className="w-8 h-8 rounded-lg bg-[#1D4ED8] text-white font-mono text-xs font-bold flex items-center justify-center shrink-0 tabular-nums">
                  {item.step}
                </span>
                <div className="text-sm text-[#475569] leading-relaxed">
                  <strong className="text-[#0F172A] font-bold">{item.title}:</strong> {item.desc}
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* 3. Our 20 Multilingual Digital Marketing Services */}
      <section aria-labelledby="all-services-heading" className="space-y-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="space-y-2 max-w-3xl">
            <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#1D4ED8] uppercase tracking-[0.08em]">
              <Layers className="w-4 h-4" />
              <span>20 Connected Capabilities</span>
            </div>
            <h2
              id="all-services-heading"
              className="text-2xl sm:text-3xl font-bold text-[#0F172A] tracking-tight"
            >
              Our multilingual digital marketing services
            </h2>
            <p className="text-sm sm:text-base text-[#475569] leading-[1.65]">
              We offer 20 connected services. Hire one, or let us manage the whole journey from first sketch to repeat sales.
            </p>
          </div>
        </div>

        {/* Interactive Category Filter */}
        <div
          role="group"
          aria-label="Filter services by discipline"
          className="flex flex-wrap gap-2"
        >
          {filterButtons.map((btn) => {
            const isActive = activeCategory === btn.id;
            return (
              <button
                key={btn.id}
                type="button"
                aria-pressed={isActive}
                onClick={() => setActiveCategory(btn.id)}
                className={`px-4 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer border ${
                  isActive
                    ? 'bg-[#1D4ED8] text-white border-[#1D4ED8] shadow-xs'
                    : 'bg-white text-[#475569] border-[#E2E8F0] hover:border-[#1D4ED8]/50 hover:text-[#0F172A]'
                }`}
              >
                {btn.label}{' '}
                <span className={`font-mono ml-1 ${isActive ? 'text-blue-200' : 'text-slate-400'}`}>
                  ({btn.count})
                </span>
              </button>
            );
          })}
        </div>

        {/* 20 Services Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {filteredServices.map((svc) => (
            <section
              key={svc.number}
              aria-labelledby={`service-title-${svc.number}`}
              className="p-6 rounded-2xl bg-white border border-[#E2E8F0] hover:border-[#1D4ED8]/40 hover:shadow-md transition-all duration-200 flex flex-col justify-between gap-4"
            >
              <div className="space-y-3.5">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-3">
                    <span className="w-8 h-8 rounded-lg bg-blue-50 border border-blue-200 text-[#1D4ED8] font-mono text-xs font-bold flex items-center justify-center shrink-0 tabular-nums mt-0.5">
                      {String(svc.number).padStart(2, '0')}
                    </span>
                    <h3
                      id={`service-title-${svc.number}`}
                      className="text-base sm:text-lg font-bold text-[#0F172A] leading-snug"
                    >
                      {svc.number}. {svc.title}
                    </h3>
                  </div>
                </div>

                <dl className="space-y-2.5 text-sm leading-relaxed">
                  <div>
                    <dt className="inline font-bold text-[#0F172A]">What we do: </dt>
                    <dd className="inline text-[#475569]">{svc.whatWeDo}</dd>
                  </div>
                  <div>
                    <dt className="inline font-bold text-[#0F172A]">How we work: </dt>
                    <dd className="inline text-[#475569]">{svc.howWeWork}</dd>
                  </div>
                  <div>
                    <dt className="inline font-bold text-[#0F172A]">Your benefit: </dt>
                    <dd className="inline text-[#475569]">{svc.benefit}</dd>
                  </div>
                </dl>
              </div>

              <div className="pt-3.5 border-t border-[#E2E8F0] space-y-3">
                <div className="p-3 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] text-xs text-[#334155] leading-relaxed">
                  <strong className="text-[#1D4ED8] font-semibold">Statistic:</strong> {svc.statistic}
                </div>

                {svc.href && (
                  <a
                    href={svc.href}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1D4ED8] hover:text-[#1E40AF] transition-colors"
                  >
                    <span>Explore dedicated {svc.title.split('(')[0].trim()} page</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </a>
                )}
              </div>
            </section>
          ))}
        </div>
      </section>

      {/* 4. Industries We Serve Worldwide */}
      <section aria-labelledby="industries-heading" className="p-6 sm:p-8 rounded-2xl bg-white border border-[#E2E8F0] shadow-xs space-y-5">
        <div className="space-y-2 max-w-3xl">
          <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#1D4ED8] uppercase tracking-[0.08em]">
            <Sparkles className="w-4 h-4" />
            <span>Cross-Sector Delivery</span>
          </div>
          <h2 id="industries-heading" className="text-2xl sm:text-3xl font-bold text-[#0F172A] tracking-tight">
            We serve all business industries worldwide
          </h2>
          <p className="text-sm sm:text-base text-[#475569] leading-[1.65]">
            We focus on all business industries. Our process stays disciplined, while the keywords, content, compliance checks and channels change for each sector.
          </p>
        </div>

        <div className="overflow-x-auto rounded-xl border border-[#E2E8F0]">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="bg-[#F8FAFC] text-[#0F172A]">
                <th scope="col" className="py-3.5 px-4 font-semibold">
                  Industry
                </th>
                <th scope="col" className="py-3.5 px-4 font-semibold">
                  How we help you grow
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E8F0]">
              {INDUSTRIES_DATA.map((row) => (
                <tr key={row.industry} className="odd:bg-white even:bg-[#F8FAFC]">
                  <td className="py-3.5 px-4 font-semibold text-[#0F172A]">{row.industry}</td>
                  <td className="py-3.5 px-4 text-[#475569]">{row.help}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* 5. Countries and Local Search + Future-Ready Strategies */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <section
          aria-labelledby="markets-heading"
          className="lg:col-span-7 p-6 sm:p-8 rounded-2xl bg-white border border-[#E2E8F0] shadow-xs space-y-5"
        >
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#1D4ED8] uppercase tracking-[0.08em]">
              <Globe2 className="w-4 h-4" />
              <span>Regional Search Intelligence</span>
            </div>
            <h2 id="markets-heading" className="text-2xl font-bold text-[#0F172A] tracking-tight">
              Countries and local search
            </h2>
          </div>

          <div className="overflow-x-auto rounded-xl border border-[#E2E8F0]">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="bg-[#F8FAFC] text-[#0F172A]">
                  <th scope="col" className="py-3 px-4 font-semibold">
                    Market
                  </th>
                  <th scope="col" className="py-3 px-4 font-semibold">
                    Our local focus
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E8F0]">
                {MARKETS_DATA.map((row) => (
                  <tr key={row.market} className="odd:bg-white even:bg-[#F8FAFC]">
                    <td className="py-3 px-4 font-semibold text-[#0F172A] whitespace-nowrap">
                      {row.href ? (
                        <a href={row.href} className="text-[#1D4ED8] hover:underline">
                          {row.market}
                        </a>
                      ) : (
                        row.market
                      )}
                    </td>
                    <td className="py-3 px-4 text-[#475569]">{row.focus}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section
          aria-labelledby="future-strategies-heading"
          className="lg:col-span-5 p-6 sm:p-8 rounded-2xl bg-[#F8FAFC] text-[#334155] border border-[#E2E8F0] shadow-sm flex flex-col justify-between space-y-5"
        >
          <div className="space-y-4">
            <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#B45309] uppercase tracking-[0.08em]">
              <TrendingUp className="w-4 h-4" />
              <span>Search + AI Readiness</span>
            </div>
            <h2 id="future-strategies-heading" className="text-2xl font-bold text-[#0F172A] tracking-tight">
              Future-ready strategies to grow your business
            </h2>
            <p className="text-sm text-[#334155] leading-[1.7]">
              Search is spreading across Google, social platforms and AI assistants. AI now ranks sixth among brand research channels, used by <strong className="text-[#0F172A]">26.0% of online adults</strong>, while search engines remain first. We help you prepare for both:
            </p>
            <ul className="space-y-3 pt-1">
              {FUTURE_STRATEGIES.map((item) => (
                <li key={item.title} className="flex items-start gap-2.5 text-sm text-[#334155] leading-relaxed">
                  <CheckCircle2 className="w-4 h-4 text-[#1D4ED8] shrink-0 mt-1" />
                  <span>
                    <strong className="text-[#0F172A] font-semibold">{item.title}:</strong> {item.desc}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </section>
      </div>

      {/* 6. Transparent Investment Tiers & Service Pricing */}
      <section aria-labelledby="pricing-heading" className="space-y-8">
        <div className="p-6 sm:p-8 rounded-2xl bg-white border border-[#E2E8F0] shadow-xs space-y-6">
          <div className="space-y-2 max-w-3xl">
            <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#1D4ED8] uppercase tracking-[0.08em]">
              <Code2 className="w-4 h-4" />
              <span>Transparent Investment Tiers</span>
            </div>
            <h2 id="pricing-heading" className="text-2xl sm:text-3xl font-bold text-[#0F172A] tracking-tight">
              Website Packages &amp; Pricing ($500 to $50,000)
            </h2>
            <p className="text-sm sm:text-base text-[#475569] leading-[1.65]">
              Every package includes <strong className="text-[#0F172A]">1 Year of Free Cloud Hosting</strong> and <strong className="text-[#0F172A]">1 Year of Maintenance Support</strong>. No hidden fees, no surprises.
            </p>
          </div>

          {/* Full Semantic Comparison Table */}
          <div className="overflow-x-auto rounded-xl border border-[#E2E8F0]">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="bg-[#F8FAFC] text-[#0F172A]">
                  <th scope="col" className="py-3.5 px-4 font-semibold">Package</th>
                  <th scope="col" className="py-3.5 px-4 font-semibold">Price (USD)</th>
                  <th scope="col" className="py-3.5 px-4 font-semibold">Best for</th>
                  <th scope="col" className="py-3.5 px-4 font-semibold">What we include</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E8F0]">
                {WEBSITE_PACKAGES.map((pkg) => (
                  <tr key={pkg.name} className="odd:bg-white even:bg-[#F8FAFC]">
                    <td className="py-3.5 px-4 font-bold text-[#0F172A] whitespace-nowrap">{pkg.name}</td>
                    <td className="py-3.5 px-4 font-mono font-semibold text-[#1D4ED8] whitespace-nowrap">{pkg.price}</td>
                    <td className="py-3.5 px-4 text-[#0F172A]">{pkg.bestFor}</td>
                    <td className="py-3.5 px-4 text-[#475569]">{pkg.includes}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Individual Service Price Structure */}
        <div className="p-6 sm:p-8 rounded-2xl bg-white border border-[#E2E8F0] shadow-xs space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
            <div>
              <h3 className="text-xl sm:text-2xl font-bold text-[#0F172A]">
                Price structure for each service
              </h3>
              <p className="text-xs sm:text-sm text-[#475569] mt-1">
                Clear starting prices across all 20 digital marketing and custom engineering disciplines.
              </p>
            </div>
            <a
              href="#inquiry-form"
              className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-[#1D4ED8] hover:bg-[#1E40AF] text-white text-xs font-semibold transition-colors shrink-0"
            >
              <span>Request your fixed quote</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </a>
          </div>

          <div className="overflow-x-auto rounded-xl border border-[#E2E8F0]">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="bg-[#F8FAFC] text-[#0F172A]">
                  <th scope="col" className="py-3.5 px-4 font-semibold">Service</th>
                  <th scope="col" className="py-3.5 px-4 font-semibold">Starting price (USD)</th>
                  <th scope="col" className="py-3.5 px-4 font-semibold">Billing</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E8F0]">
                {SERVICE_PRICING.map((row) => (
                  <tr key={row.service} className="odd:bg-white even:bg-[#F8FAFC]">
                    <td className="py-3 px-4 font-semibold text-[#0F172A]">{row.service}</td>
                    <td className="py-3 px-4 font-mono font-bold text-[#1D4ED8] whitespace-nowrap">{row.price}</td>
                    <td className="py-3 px-4 text-[#475569]">{row.billing}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="p-4 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <p className="text-xs sm:text-sm text-[#475569] leading-relaxed">
              Final quotes depend on scope, languages and countries. We confirm every cost in writing before work starts. Third-party costs such as ad spend, creator fees and paid licences are listed separately.
            </p>
            <a
              href="#inquiry-form"
              className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-lg bg-[#0F172A] hover:bg-[#1E293B] text-white text-xs font-semibold whitespace-nowrap transition-colors"
            >
              <span>Request your fixed quote</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </a>
          </div>
        </div>
      </section>

      {/* 7. Verified Global Feedback / Client Reviews */}
      <section aria-labelledby="reviews-heading" className="space-y-6">
        <div className="space-y-2 max-w-3xl">
          <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#1D4ED8] uppercase tracking-[0.08em]">
            <Star className="w-4 h-4 fill-[#F59E0B] text-[#F59E0B]" />
            <span>Verified Global Feedback</span>
          </div>
          <h2 id="reviews-heading" className="text-2xl sm:text-3xl font-bold text-[#0F172A] tracking-tight">
            Client Reviews: Real Feedback From Businesses Worldwide
          </h2>
          <p className="text-sm sm:text-base text-[#475569] leading-[1.65]">
            See what founders and business leaders across the USA, Middle East, Europe, and Latin America say about working directly with Arun:
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {CLIENT_REVIEWS.map((review) => (
            <figure
              key={review.author}
              className="p-6 rounded-2xl bg-white border border-[#E2E8F0] shadow-xs flex flex-col justify-between gap-5"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-0.5 text-[#F59E0B]" role="img" aria-label="5 out of 5 stars">
                    {Array.from({ length: 5 }).map((_, idx) => (
                      <Star key={idx} className="w-3.5 h-3.5 fill-current" />
                    ))}
                  </div>
                  <Quote className="w-5 h-5 text-blue-500/20" aria-hidden="true" />
                </div>
                <blockquote className="text-sm text-[#334155] leading-[1.7]">
                  &ldquo;{review.quote}&rdquo;
                </blockquote>
              </div>
              <figcaption className="pt-4 border-t border-[#E2E8F0]">
                <div className="text-sm font-bold text-[#0F172A]">{review.author}</div>
                <div className="text-xs text-[#475569] mt-0.5">{review.role}</div>
              </figcaption>
            </figure>
          ))}
        </div>
      </section>

      {/* 8. Frequently Asked Questions */}
      <section aria-labelledby="services-faq-heading" className="space-y-5">
        <div className="flex items-center gap-2.5">
          <HelpCircle className="w-6 h-6 text-[#1D4ED8] shrink-0" />
          <h2 id="services-faq-heading" className="text-2xl sm:text-3xl font-bold text-[#0F172A] tracking-tight">
            Frequently asked questions
          </h2>
        </div>

        <div className="bg-white rounded-2xl border border-[#E2E8F0] divide-y divide-[#E2E8F0] overflow-hidden shadow-xs">
          {FAQ_ITEMS.map((item, idx) => {
            const isOpen = openFaqIdx === idx;
            const panelId = `services-faq-panel-${idx}`;
            return (
              <div key={item.q}>
                <h3>
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    aria-controls={panelId}
                    onClick={() => setOpenFaqIdx(isOpen ? null : idx)}
                    className="w-full px-5 sm:px-6 py-4 sm:py-5 text-left flex items-center justify-between gap-4 hover:bg-[#F1F5F9] transition-colors cursor-pointer"
                  >
                    <span className="text-sm sm:text-base font-bold text-[#0F172A] leading-snug">
                      {item.q}
                    </span>
                    <ChevronDown
                      className={`w-4 h-4 text-blue-400 shrink-0 transition-transform duration-200 ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                </h3>
                <div
                  id={panelId}
                  hidden={!isOpen}
                  className="px-5 sm:px-6 pb-5 text-sm text-[#475569] leading-[1.7]"
                >
                  {item.a}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* 9. Closing CTA Banner */}
      <section
        aria-labelledby="grow-cta-heading"
        className="rounded-2xl bg-[#F8FAFC] text-[#0F172A] p-6 sm:p-10 border border-[#E2E8F0] shadow-lg flex flex-col lg:flex-row lg:items-center justify-between gap-6"
      >
        <div className="space-y-2.5 max-w-2xl">
          <div className="inline-flex items-center gap-2 text-xs font-semibold text-blue-300 uppercase tracking-[0.08em]">
            <Search className="w-4 h-4" />
            <span>Start Your International Growth Plan</span>
          </div>
          <h2 id="grow-cta-heading" className="text-2xl sm:text-3xl font-extrabold text-[#0F172A] tracking-tight">
            Grow your business with UDMIDEAS
          </h2>
          <p className="text-sm sm:text-base text-[#334155] leading-relaxed">
            Ready for your next market? Hire our web design, web development and SEO company for multilingual digital marketing services built around your goals.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 shrink-0">
          <a
            href="#inquiry-form"
            className="group inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-[#1D4ED8] hover:bg-[#1E40AF] text-white font-semibold text-sm shadow-md transition-all"
          >
            <span>Book your free consultation</span>
            <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </a>

          <a
            href="tel:+919521186150"
            className="inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-xl bg-slate-200 hover:bg-[#F1F5F9]/15 border border-[#CBD5E1] text-[#0F172A] font-semibold text-sm transition-all"
          >
            <Phone className="w-4 h-4 text-emerald-700" />
            <span>Call: +91-9521186150</span>
          </a>
        </div>
      </section>
    </div>
  );
};
