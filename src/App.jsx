import { useState } from "react";
import {
  AlertCircle,
  ArrowRight,
  Award,
  BarChart3,
  Bot,
  Calendar,
  CheckCircle2,
  ClipboardCheck,
  FileCheck2,
  FileText,
  GraduationCap,
  HeartHandshake,
  IdCard,
  Lock,
  Mail,
  Menu,
  Scale,
  ShieldCheck,
  UserCheck,
  Users,
  UsersRound,
  X,
} from "lucide-react";
import BrandMark from "./components/BrandMark.jsx";
import HeroPreview from "./components/HeroPreview.jsx";
import HomePlans from "./components/HomePlans.jsx";
import { CALENDLY_URL, SOFTWARE_ROUTES } from "./config/software.js";
import { Router, SiteLink, useRouter } from "./site/router.jsx";
import { ExploreStrip, renderRoute, usePageTitle } from "./site/pages.jsx";

const NAV_LINKS = [
  ["/software", "Software"],
  ["/how-it-works", "How it works"],
  ["/roles", "Roles"],
  ["/sectors", "Sectors"],
  ["/plans", "Plans"],
  ["/team", "Our team"],
  ["/blog", "Blog"],
  ["/testimonials", "Testimonials"],
  ["/faq", "FAQ"],
  ["/contact", "Contact"],
];

function navIsCurrent(path, href) {
  if (href === "/blog") return path === "/blog" || path.startsWith("/blog/");
  return path === href;
}

export default function App() {
  return (
    <Router>
      <Site />
    </Router>
  );
}

function Site() {
  const { path } = useRouter();
  usePageTitle();
  const page = renderRoute(path);

  return (
    <div className="landing-page min-h-screen">
      <TopNav />
      <main>
        {page || (
          <>
            <HeroPreview />
            <Hero />
            <ExploreStrip />
            <HowItWorks />
            <Problem />
            <Features />
            <RolesSection />
            <Sectors />
            <HomePlans />
            <TrustAndCta />
          </>
        )}
      </main>
      <Footer />
    </div>
  );
}

function TopNav() {
  const [menuOpen, setMenuOpen] = useState(false);
  const { path } = useRouter();

  return (
    <header className="site-header sticky top-0 z-40">
      <div className="max-w-7xl mx-auto px-6 py-3 flex items-center justify-between gap-4">
        <SiteLink to="/" className="flex items-center shrink-0" aria-label="SafeHyre home">
          <BrandMark />
        </SiteLink>

        <nav className="hidden xl:flex items-center gap-1" aria-label="Primary navigation">
          {NAV_LINKS.map(([href, label]) => (
            <SiteLink
              key={href}
              to={href}
              className={`landing-nav-link${navIsCurrent(path, href) ? " text-[#0AA5A0]" : ""}`}
            >
              {label}
            </SiteLink>
          ))}
        </nav>

        <div className="hidden sm:flex items-center gap-3">
          <a
            href={CALENDLY_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-primary"
          >
            <Calendar size={14} /> Book a Demo
          </a>
        </div>

        <button
          type="button"
          onClick={() => setMenuOpen((prev) => !prev)}
          className="xl:hidden inline-flex items-center justify-center p-2 rounded-full border border-[#DDE4E8] text-[#0B1F35] hover:bg-[#F1F5F9]"
          aria-label="Toggle navigation menu"
          aria-expanded={menuOpen}
        >
          {menuOpen ? <X size={18} /> : <Menu size={18} />}
        </button>
      </div>

      {menuOpen && (
        <div className="xl:hidden border-t border-[#DDE4E8] bg-white px-6 py-4 space-y-3">
          <div className="flex flex-col gap-1">
            {NAV_LINKS.map(([href, label]) => (
              <SiteLink
                key={href}
                to={href}
                onClick={() => setMenuOpen(false)}
                className="landing-nav-link py-2"
              >
                {label}
              </SiteLink>
            ))}
          </div>
          <div className="pt-3 border-t border-[#DDE4E8] flex flex-col gap-2 sm:hidden">
            <a
              href={CALENDLY_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-primary w-full sm:w-auto"
            >
              <Calendar size={14} /> Book a Demo
            </a>
          </div>
        </div>
      )}
    </header>
  );
}

function Hero() {
  return (
    <section id="home-intro" className="site-section scroll-mt-24">
      <div className="site-wrap home-intro">
        <div>
          <span className="site-kicker">
            <ShieldCheck size={14} /> Built for UK regulated care
          </span>
          <h2>
            Recruit with confidence and stay inspection ready.
          </h2>
          <p className="text-[#34465D] text-lg mt-5 max-w-xl leading-relaxed">
            SafeHyre keeps safer recruitment, Ready to Hire, and the staff training
            matrix in one workspace. This website explains the software. Organisation
            login stays on the separate admin dashboard.
          </p>

          <div className="flex flex-wrap gap-3 mt-8">
            <a
              href={CALENDLY_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-primary"
            >
              <Calendar size={14} /> Book a Demo
            </a>
            <SiteLink to="/software" className="btn-secondary">
              See the software <ArrowRight size={14} />
            </SiteLink>
          </div>

          <ul className="flex flex-wrap gap-x-5 gap-y-2 mt-8 text-sm text-[#64748B]">
            {[
              [ShieldCheck, "GDPR Compliant"],
              [Lock, "Secure evidence trail"],
              [ClipboardCheck, "Inspection ready"],
            ].map(([Icon, label]) => (
              <li key={label} className="inline-flex items-center gap-1.5">
                <Icon size={14} className="text-[#0AA5A0]" />
                {label}
              </li>
            ))}
          </ul>
        </div>

        <aside className="home-panel">
          <p className="text-xs uppercase tracking-widest text-[#7ee0dc] font-semibold">
            What the software holds
          </p>
          <h3 className="font-display font-bold text-2xl mt-3">One record, from invite to staff file.</h3>
          <ul className="mt-5 space-y-3 text-sm">
            {[
              "Safer recruitment application and uploads",
              "References, DBS, identity, and Right to Work",
              "HR review and the Ready to Hire sign-off",
              "Training matrix and inspection evidence",
            ].map((item) => (
              <li key={item} className="flex items-start gap-2.5">
                <CheckCircle2 size={16} className="text-[#7ee0dc] shrink-0 mt-0.5" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
          <p className="text-sm mt-5 leading-relaxed">
            The registered provider still makes the hiring decision. SafeHyre stores
            what was checked and who confirmed it.
          </p>
        </aside>
      </div>
    </section>
  );
}

function HowItWorks() {
  const steps = [
    [
      "Invite and application",
      "The organisation invites a candidate. They complete the safer recruitment form and upload identity, qualifications, and certificates.",
    ],
    [
      "Checks and alerts",
      "SafeHyre compares the file with the application and marks gaps so HR can see what is still missing.",
    ],
    [
      "HR review and Ready to Hire",
      "HR checks references, DBS, and Right to Work. A manager records Ready to Hire when the file is complete.",
    ],
    [
      "Training and inspections",
      "Courses, certificate dates, and the recruitment file stay together for the life of the staff record.",
    ],
  ];

  return (
    <section id="how-it-works" className="site-section site-section--soft scroll-mt-24">
      <div className="site-wrap">
        <div className="site-heading">
          <span className="site-kicker">How it works</span>
          <h2>A four-step path, with a record at each one.</h2>
          <p>
            From the invitation to Ready to Hire and ongoing training. Alerts support
            HR. They do not replace professional judgement.
          </p>
        </div>

        <ol className="grid md:grid-cols-2 lg:grid-cols-4 gap-4 mt-10">
          {steps.map(([title, body], i) => (
            <li key={title} className="step-card p-6">
              <span className="step-num">0{i + 1}</span>
              <h3 className="font-display font-bold text-[#0B1F35] mt-4">{title}</h3>
              <p className="text-sm text-[#34465D] mt-2 leading-relaxed">{body}</p>
            </li>
          ))}
        </ol>
        <SiteLink to="/how-it-works" className="mt-8 inline-flex items-center gap-1.5 text-sm font-semibold text-[#0AA5A0]">
          Read how each step is defined <ArrowRight size={14} />
        </SiteLink>
      </div>
    </section>
  );
}

function Problem() {
  const items = [
    "Paperwork spread across spreadsheets and inboxes",
    "References chased for weeks, with the trail going cold",
    "Inspection packs rebuilt at short notice",
    "Expiring certificates tracked across several homes",
    "Safer recruitment decisions that are hard to show later",
  ];

  return (
    <section className="site-section">
      <div className="site-wrap">
        <div className="site-heading">
          <span className="site-kicker">The problem</span>
          <h2>Recruitment compliance should be easier to see.</h2>
          <p>
            Every application adds checks, documents, and the risk of a gap. SafeHyre
            keeps those checks on one file, so the service can show what happened.
          </p>
        </div>

        <div className="problem-grid mt-10">
          {items.map((item) => (
            <div key={item} className="feature-tile p-5 flex items-start gap-3">
              <span className="icon-well">
                <AlertCircle size={18} />
              </span>
              <p className="text-sm text-[#0B1F35] font-medium leading-relaxed">{item}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function Features() {
  const features = [
    {
      icon: ShieldCheck,
      title: "Safer recruitment",
      desc: "Structured checks, history, and manager sign-off for UK regulated care.",
    },
    {
      icon: GraduationCap,
      title: "Training matrix",
      desc: "Required courses, certificate dates, and HR approval of uploads.",
    },
    {
      icon: FileText,
      title: "Digital application",
      desc: "The form, declarations, and evidence a candidate completes online.",
    },
    {
      icon: Mail,
      title: "References",
      desc: "Requests, returned references, chases, and notes from a verbal check.",
    },
    {
      icon: IdCard,
      title: "DBS, Right to Work, and ID",
      desc: "The identity and check details the service needs to hold on file.",
    },
    {
      icon: Bot,
      title: "Gap alerts",
      desc: "Missing dates, documents, and discrepancies marked for HR to review.",
    },
    {
      icon: Users,
      title: "Candidate sharing pool",
      desc: "A candidate’s existing file, shared only with the services allowed to see it.",
    },
    {
      icon: Scale,
      title: "Inspection evidence",
      desc: "The recruitment file and training record, ready to open when asked.",
    },
  ];

  return (
    <section id="platform" className="site-section site-section--mint scroll-mt-24">
      <div className="site-wrap">
        <div className="site-heading">
          <span className="site-kicker">The software</span>
          <h2>One workspace for the file, the checks, and the training.</h2>
          <p>
            Each part of SafeHyre holds a specific record. Open the software page for
            the definition of every part.
          </p>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 mt-10">
          {features.map((f) => (
            <article key={f.title} className="feature-tile p-5 flex flex-col gap-3">
              <span className="icon-well">
                <f.icon size={18} />
              </span>
              <h3 className="font-display font-bold text-[#0B1F35] text-base leading-snug">
                {f.title}
              </h3>
              <p className="text-sm text-[#34465D] leading-relaxed">{f.desc}</p>
            </article>
          ))}
        </div>
        <SiteLink to="/software" className="mt-8 inline-flex items-center gap-1.5 text-sm font-semibold text-[#0AA5A0]">
          Open the software page <ArrowRight size={14} />
        </SiteLink>
      </div>
    </section>
  );
}

function RolesSection() {
  const roles = [
    {
      icon: BarChart3,
      role: "Company Admin",
      points: [
        "Sets organisation details, team members, and permissions",
        "Configures the training catalogue and watches oversight",
        "Sees Ready to Hire and inspection records",
      ],
    },
    {
      icon: ClipboardCheck,
      role: "HR team",
      points: [
        "Reviews applications, DBS, Right to Work, and references",
        "Accepts or queries training certificates",
        "Turns a ready candidate into a staff record",
      ],
    },
    {
      icon: FileCheck2,
      role: "Applicant",
      points: [
        "Completes the application from an invitation",
        "Uploads identity, qualifications, and certificates",
        "Sees what is still missing, including references",
      ],
      ctaLabel: "Applicant sign in",
      href: SOFTWARE_ROUTES.login,
    },
    {
      icon: UserCheck,
      role: "Employee",
      points: [
        "Sees their own training assignments and due dates",
        "Uploads a certificate for HR to accept",
        "Checks whether their record is in date",
      ],
      ctaLabel: "Employee sign in",
      href: SOFTWARE_ROUTES.login,
    },
  ];

  return (
    <section id="roles" className="site-section scroll-mt-24">
      <div className="site-wrap">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="site-heading">
            <span className="site-kicker">Roles</span>
            <h2>Four people. Four different jobs.</h2>
            <p>
              Company admin and HR work inside the software. Applicants and employees
              sign in from this website. Organisation login is not on this site.
            </p>
          </div>
          <a href={SOFTWARE_ROUTES.joinPool} className="btn-secondary self-start md:self-auto">
            Candidate sharing pool <ArrowRight size={14} />
          </a>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 mt-10">
          {roles.map((r) => (
            <article key={r.role} className="role-tile p-6 flex flex-col justify-between gap-5">
              <div>
                <span className="icon-well mb-4">
                  <r.icon size={18} />
                </span>
                <h3 className="font-display font-bold text-lg text-[#0B1F35]">{r.role}</h3>
                <ul className="mt-3 space-y-2 text-sm text-[#34465D]">
                  {r.points.map((pt) => (
                    <li key={pt} className="flex items-start gap-2">
                      <CheckCircle2 size={14} className="text-[#0AA5A0] shrink-0 mt-1" />
                      <span>{pt}</span>
                    </li>
                  ))}
                </ul>
              </div>
              {r.ctaLabel && r.href ? (
                <a
                  href={r.href}
                  className="text-sm font-semibold text-[#0AA5A0] hover:text-[#088F8B] inline-flex items-center gap-1.5"
                >
                  {r.ctaLabel} <ArrowRight size={14} />
                </a>
              ) : null}
            </article>
          ))}
        </div>
        <SiteLink to="/roles" className="mt-8 inline-flex items-center gap-1.5 text-sm font-semibold text-[#0AA5A0]">
          Read each role in full <ArrowRight size={14} />
        </SiteLink>
      </div>
    </section>
  );
}

function Sectors() {
  const sectors = [
    ["Children's homes", "Ready now"],
    ["Domiciliary care", "Ready now"],
    ["Supported living", "Same workspace"],
    ["Residential care", "Same workspace"],
    ["Nursing", "Same workspace"],
    ["Mental health services", "Same workspace"],
    ["Community care", "Same workspace"],
    ["Social work teams", "Same workspace"],
  ];

  const liveToday = [
    "Schedule 2 safer recruitment for children's homes in England",
    "Safer recruitment practice for domiciliary care providers",
    "The staff training matrix, certificate dates, and renewals",
  ];

  return (
    <section id="sectors" className="site-section site-section--soft scroll-mt-24">
      <div className="site-wrap">
        <div className="grid lg:grid-cols-12 gap-10">
          <div className="lg:col-span-5">
            <span className="site-kicker">Sectors</span>
            <h2 className="font-display font-extrabold text-3xl sm:text-4xl leading-tight text-[#0B1F35] mt-3">
              Built for regulated care, ready to grow.
            </h2>
            <p className="text-[#34465D] mt-5 leading-relaxed">
              Two recruitment paths are ready now. Other care settings use the same
              records while their own packs are added.
            </p>
            <div className="mt-6 rounded-[1.25rem] bg-white border border-[#e4eeef] p-6">
              <p className="text-xs uppercase tracking-widest text-[#0AA5A0] font-semibold mb-3">
                Ready out of the box
              </p>
              <ul className="space-y-2.5">
                {liveToday.map((item) => (
                  <li key={item} className="flex items-start gap-2.5 text-sm text-[#34465D]">
                    <Award size={15} className="text-[#0AA5A0] shrink-0 mt-0.5" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
              <p className="text-xs text-[#64748B] mt-4 leading-relaxed">
                SafeHyre keeps the workflow and the audit trail. Regulatory
                responsibility stays with the registered provider.
              </p>
            </div>
          </div>

          <ul className="lg:col-span-7 grid sm:grid-cols-2 gap-3">
            {sectors.map(([name, status]) => (
              <li key={name} className="sector-tile px-4 py-4 flex items-start justify-between gap-3">
                <span className="flex items-center gap-2.5 text-sm font-semibold text-[#0B1F35]">
                  <CheckCircle2 size={15} className="text-[#0AA5A0] shrink-0" />
                  {name}
                </span>
                <span className={status === "Ready now" ? "chip chip-brand" : "chip chip-neutral"}>
                  {status}
                </span>
              </li>
            ))}
          </ul>
        </div>
        <SiteLink to="/sectors" className="mt-8 inline-flex items-center gap-1.5 text-sm font-semibold text-[#0AA5A0]">
          See what each sector means <ArrowRight size={14} />
        </SiteLink>
      </div>
    </section>
  );
}

function TrustAndCta() {
  return (
    <section className="site-section">
      <div className="site-wrap">
        <div className="grid md:grid-cols-3 gap-4">
          {[
            [
              Lock,
              "UK GDPR and data protection",
              "Role-based access, stored evidence, and support for subject access requests.",
            ],
            [
              ClipboardCheck,
              "A complete audit trail",
              "Checks, approvals, sign-off, and certificate decisions stay timestamped.",
            ],
            [
              HeartHandshake,
              "People make the decision",
              "Alerts show what needs attention. HR and managers still confirm every hire.",
            ],
          ].map(([Icon, title, desc]) => (
            <article key={title} className="feature-tile p-6">
              <span className="icon-well mb-3">
                <Icon size={18} />
              </span>
              <h3 className="font-display font-bold text-[#0B1F35] text-base">{title}</h3>
              <p className="text-sm text-[#34465D] mt-2 leading-relaxed">{desc}</p>
            </article>
          ))}
        </div>

        <div className="mt-10 rounded-[1.5rem] bg-[#0B1F35] px-8 py-10 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
          <div className="max-w-2xl">
            <h2 className="font-display font-extrabold text-2xl sm:text-3xl text-white">
              See how a file moves from application to Ready to Hire.
            </h2>
            <p className="text-sm sm:text-base text-[#d5e2ea] mt-3">
              Book a walkthrough of recruitment, sign-off, and the training matrix.
            </p>
          </div>
          <a
            href={CALENDLY_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-primary"
          >
            <Calendar size={14} /> Book a Demo
          </a>
        </div>
      </div>
    </section>
  );
}

function Footer() {
  return (
    <footer id="contact" className="site-footer scroll-mt-24">
      <div className="max-w-7xl mx-auto px-6 py-14 grid md:grid-cols-12 gap-8 text-sm">
        <div className="md:col-span-3">
          <SiteLink to="/" className="foot-logo" aria-label="SafeHyre home">
            <BrandMark size="sm" />
          </SiteLink>
          <p className="mt-4 max-w-md leading-relaxed">
            This website explains SafeHyre. The software keeps safer recruitment,
            Ready to Hire, and the training matrix for UK regulated care providers.
          </p>
        </div>

        <div className="md:col-span-2">
          <h2 className="text-xs uppercase tracking-widest font-semibold mb-3">This website</h2>
          <ul className="space-y-2">
            {[
              ["/software", "The software"],
              ["/how-it-works", "How it works"],
              ["/roles", "Roles"],
              ["/sectors", "Sectors"],
              ["/plans", "Plans"],
            ].map(([to, label]) => (
              <li key={to}>
                <SiteLink to={to} className="hover:text-white">
                  {label}
                </SiteLink>
              </li>
            ))}
          </ul>
        </div>

        <div className="md:col-span-2">
          <h2 className="text-xs uppercase tracking-widest font-semibold mb-3">Company</h2>
          <ul className="space-y-2">
            {[
              ["/team", "Our team"],
              ["/blog", "Blog"],
              ["/testimonials", "Testimonials"],
              ["/faq", "FAQ"],
              ["/contact", "Contact"],
            ].map(([to, label]) => (
              <li key={to}>
                <SiteLink to={to} className="hover:text-white">
                  {label}
                </SiteLink>
              </li>
            ))}
          </ul>
        </div>

        <div className="md:col-span-3">
          <h2 className="text-xs uppercase tracking-widest font-semibold mb-3">Opens the software</h2>
          <ul className="space-y-2">
            <li>
              <a href={SOFTWARE_ROUTES.login} className="hover:text-white foot-nowrap">
                Applicant or employee sign in
              </a>
            </li>
            <li>
              <a href={SOFTWARE_ROUTES.joinPool} className="hover:text-white">
                Candidate pool
              </a>
            </li>
            <li>
              <a href={SOFTWARE_ROUTES.terms} className="hover:text-white">
                Terms and conditions
              </a>
            </li>
            <li>
              <a href={SOFTWARE_ROUTES.privacy} className="hover:text-white">
                Privacy policy
              </a>
            </li>
          </ul>
        </div>

        <div className="md:col-span-2">
          <h2 className="text-xs uppercase tracking-widest font-semibold mb-3">Get in touch</h2>
          <ul className="space-y-2">
            <li>
              <a href="mailto:sales@safehyre.co.uk" className="hover:text-white">
                sales@safehyre.co.uk
              </a>
            </li>
            <li>
              <a href="mailto:support@safehyre.co.uk" className="hover:text-white">
                support@safehyre.co.uk
              </a>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="max-w-7xl mx-auto px-6 py-4 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs">
          <div>© {new Date().getFullYear()} SafeHyre. All rights reserved.</div>
          <div className="flex items-center gap-2">
            <UsersRound size={12} /> Built for UK regulated care providers
          </div>
        </div>
      </div>
    </footer>
  );
}
