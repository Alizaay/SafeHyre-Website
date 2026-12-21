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
  FileSignature,
  FileText,
  GraduationCap,
  HeartHandshake,
  History,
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
import ScrollTransformHero from "./components/ScrollTransformHero.jsx";
import { CALENDLY_URL, SOFTWARE_ROUTES } from "./config/software.js";
import { Router, SiteLink, useRouter } from "./site/router.jsx";
import { ExploreStrip, renderRoute, usePageTitle } from "./site/pages.jsx";

const NAV_LINKS = [
  ["/software", "Software"],
  ["/how-it-works", "How it works"],
  ["/roles", "Roles"],
  ["/sectors", "Sectors"],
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
    <div className="landing-page min-h-screen bg-white">
      <TopNav />
      <main>
        {page || (
          <>
            <ScrollTransformHero />
            <Hero />
            <ExploreStrip />
            <HowItWorks />
            <Problem />
            <Features />
            <RolesSection />
            <Sectors />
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
    <header className="sticky top-0 z-40 bg-white/90 backdrop-blur border-b border-[#DDE4E8]">
      <div className="max-w-7xl mx-auto px-6 py-3.5 flex items-center justify-between gap-4">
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
          className="xl:hidden inline-flex items-center justify-center p-2 rounded-md border border-[#DDE4E8] text-[#0B1F35] hover:bg-[#F1F5F9]"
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
          <div className="pt-3 border-t border-[#DDE4E8] flex flex-col sm:flex-row gap-2">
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
    <section id="home-intro" className="relative overflow-hidden scroll-mt-24">
      <div className="pointer-events-none absolute inset-0 landing-hero-blob" aria-hidden="true" />
      <div className="relative max-w-7xl mx-auto px-6 pt-14 pb-20 lg:pt-20 lg:pb-24">
        <div className="grid lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-7">
            <span className="chip chip-brand mb-5">
              <ShieldCheck size={12} /> Built for UK regulated care &amp; healthcare providers
            </span>
            <h1 className="font-display font-extrabold text-4xl sm:text-5xl lg:text-6xl leading-[1.06] tracking-tight text-[#0B1F35]">
              Recruit with confidence &amp;
              <br className="hidden sm:block" />{" "}
              <span className="text-[#0AA5A0]">stay inspection ready.</span>
            </h1>
            <p className="text-[#34465D] text-base sm:text-lg mt-6 max-w-2xl leading-relaxed">
              End-to-end safer recruitment, Ofsted Schedule 2 compliance, and staff
              training matrix management for UK care providers. Handle the entire
              journey — from application to Ready to Hire and ongoing training — so
              nothing is missed and everything is evidenced.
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
            </div>

            <ul className="flex flex-wrap gap-x-5 gap-y-2 mt-8 text-sm text-[#64748B]">
              {[
                [ShieldCheck, "GDPR Compliant"],
                [Lock, "Secure & Encrypted"],
                [ClipboardCheck, "Inspection Ready"],
              ].map(([Icon, label]) => (
                <li key={label} className="inline-flex items-center gap-1.5">
                  <Icon size={14} className="text-[#0AA5A0]" />
                  {label}
                </li>
              ))}
            </ul>
          </div>

          <div className="lg:col-span-5">
            <div className="card p-6 bg-white relative">
              <div className="flex items-center justify-between mb-3">
                <div className="text-xs uppercase tracking-widest text-[#64748B]">
                  Today&apos;s compliance
                </div>
                <span className="chip chip-brand">Live workflow</span>
              </div>

              <div className="space-y-3">
                {[
                  ["Alex Stevens", "green", "Ready to hire · Schedule 2 complete", CheckCircle2],
                  ["Priya Shah", "amber", "Reference outstanding", FileSignature],
                  ["Marcus Cole", "red", "Address gap detected", History],
                ].map(([name, tone, msg, Icon]) => (
                  <div
                    key={name}
                    className="flex items-center justify-between gap-3 p-3 rounded-lg border border-[#DDE4E8] bg-[#F1F5F9]/60"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-9 h-9 rounded-full bg-[#EAF8F7] flex items-center justify-center text-[#0AA5A0] shrink-0">
                        <Icon size={16} />
                      </div>
                      <div className="min-w-0">
                        <div className="text-sm font-semibold text-[#0B1F35] truncate">{name}</div>
                        <div className="text-xs text-[#64748B] truncate">{msg}</div>
                      </div>
                    </div>
                    <span className={`chip chip-${tone}`}>
                      {tone[0].toUpperCase() + tone.slice(1)}
                    </span>
                  </div>
                ))}
              </div>

              <div className="divider" />

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <div className="text-xs text-[#64748B]">Recruitment compliance</div>
                  <div className="font-display font-bold text-3xl text-[#0AA5A0] mt-0.5">87%</div>
                </div>
                <div className="border-l border-[#DDE4E8] pl-4">
                  <div className="text-xs text-[#64748B]">Training matrix</div>
                  <div className="font-display font-bold text-3xl text-[#0B1F35] mt-0.5">94%</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function HowItWorks() {
  const steps = [
    [
      "Invite & digital application",
      "Candidates complete structured safer recruitment applications, upload ID, qualifications, and prior training certificates online.",
    ],
    [
      "Automated checks & AI alerts",
      "Built-in flagging compares uploaded evidence against the application and raises structured alerts for gaps or missing checks.",
    ],
    [
      "HR review & Ready to Hire",
      "HR verifies references, DBS, and Right to Work; managers record sign-off and convert approved candidates to staff.",
    ],
    [
      "Training matrix & inspections",
      "Track mandatory courses, certificate renewals, and digital forms — with one-click audit dossiers whenever an inspector arrives.",
    ],
  ];

  return (
    <section
      id="how-it-works"
      className="bg-[#F6F8FA] border-y border-[#DDE4E8] scroll-mt-24"
    >
      <div className="max-w-7xl mx-auto px-6 py-20">
        <div className="max-w-3xl">
          <span className="chip chip-brand mb-4">How it works</span>
          <h2 className="font-display font-extrabold text-3xl sm:text-4xl leading-tight text-[#0B1F35]">
            A four-step compliance journey.
          </h2>
          <p className="text-[#34465D] mt-4 max-w-2xl leading-relaxed">
            From candidate invite to Ready to Hire and ongoing staff training — with
            structured alerts that support HR, not replace professional judgement.
          </p>
        </div>

        <ol className="grid md:grid-cols-2 lg:grid-cols-4 gap-4 mt-10">
          {steps.map(([title, body], i) => (
            <li key={title} className="card p-6 relative">
              <div className="font-display font-extrabold text-[#0AA5A0] text-2xl">
                0{i + 1}
              </div>
              <h3 className="font-display font-bold text-[#0B1F35] mt-2">{title}</h3>
              <p className="text-sm text-[#34465D] mt-2 leading-relaxed">{body}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

function Problem() {
  const items = [
    "Manual paperwork across dozens of spreadsheets and inboxes",
    "Chasing references over weeks and losing the audit trail",
    "Preparing for Ofsted or CQC inspections at short notice",
    "Tracking expiring staff certificates across multiple homes",
    "Demonstrating safer recruitment decisions to inspectors",
  ];

  return (
    <section className="bg-white">
      <div className="max-w-7xl mx-auto px-6 py-20">
        <div className="max-w-3xl">
          <span className="chip chip-neutral mb-4">The Problem</span>
          <h2 className="font-display font-extrabold text-3xl sm:text-4xl leading-tight text-[#0B1F35]">
            Recruitment compliance
            <br className="hidden sm:block" /> made easy.
          </h2>
          <p className="text-[#34465D] mt-4 max-w-2xl leading-relaxed">
            Every application adds more checks, more documents, and more risk of gaps.
            SafeHyre replaces scattered folders with one smooth, audit-ready workflow —
            so nothing gets missed.
          </p>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 mt-10">
          {items.map((item) => (
            <div key={item} className="card p-5 flex items-start gap-3 bg-[#F6F8FA]/60">
              <AlertCircle size={18} className="text-[#0AA5A0] shrink-0 mt-0.5" />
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
      title: "Safer Recruitment & Ofsted Schedule 2",
      desc: "Structured checks, employment gap analysis, and manager sign-off built for UK regulated care.",
    },
    {
      icon: GraduationCap,
      title: "Training Matrix & Certificates",
      desc: "Assign mandatory courses, track live compliance dates, review prior certificates, and manage renewals.",
    },
    {
      icon: FileText,
      title: "Digital Forms & Onboarding",
      desc: "Replace paper packs with digital application forms, staff declarations, and e-signatures.",
    },
    {
      icon: Mail,
      title: "Reference Management",
      desc: "Send referee portals, chase outstanding references, and record verbal verification in one audit trail.",
    },
    {
      icon: IdCard,
      title: "DBS, Right to Work & ID Verification",
      desc: "Capture DBS certificate details, Right to Work checks, and identity evidence securely.",
    },
    {
      icon: Bot,
      title: "AI-Assisted Screening & Alerts",
      desc: "Automatically highlight timeline gaps, missing documents, and discrepancies for HR review.",
    },
    {
      icon: Users,
      title: "Candidate Sharing Pool",
      desc: "Connect vetted care candidates across your group or partner services without duplicating checks.",
    },
    {
      icon: Scale,
      title: "Inspection-Ready Audit Dossiers",
      desc: "Export complete digital evidence trails, compliance dashboards, and immutable audit logs on demand.",
    },
  ];

  return (
    <section
      id="platform"
      className="bg-[#F6F8FA] border-y border-[#DDE4E8] scroll-mt-24"
    >
      <div className="max-w-7xl mx-auto px-6 py-20">
        <div className="max-w-3xl">
          <span className="chip chip-brand mb-4">Platform Capabilities</span>
          <h2 className="font-display font-extrabold text-3xl sm:text-4xl leading-tight text-[#0B1F35]">
            Built for Compliance.
          </h2>
          <p className="text-[#34465D] mt-4 max-w-2xl leading-relaxed">
            One secure platform for every stage of safer recruitment and staff
            training — keeping every check, certificate, and approval on record from a
            single dashboard.
          </p>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 mt-10">
          {features.map((f) => (
            <div key={f.title} className="card p-5 flex flex-col gap-3">
              <div className="w-10 h-10 rounded-lg bg-[#EAF8F7] text-[#0AA5A0] flex items-center justify-center shrink-0">
                <f.icon size={18} />
              </div>
              <h3 className="font-display font-bold text-[#0B1F35] text-base leading-snug">
                {f.title}
              </h3>
              <p className="text-sm text-[#34465D] leading-relaxed">{f.desc}</p>
            </div>
          ))}
        </div>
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
        "Manage organisation settings, team members, and roles",
        "Configure training catalog, rules, and sign-off oversight",
        "Monitor organisation-wide recruitment and training compliance",
      ],
    },
    {
      icon: ClipboardCheck,
      role: "HR Team",
      points: [
        "Review applications, verify DBS, Right to Work, and references",
        "Approve staff training evidence and prior certificates",
        "Convert Ready to Hire candidates to staff and export dossiers",
      ],
    },
    {
      icon: FileCheck2,
      role: "Applicants",
      points: [
        "Complete guided digital applications from any device",
        "Upload ID, qualifications, and pre-hire training certificates",
        "Track submission status and referee progress clearly",
      ],
      ctaLabel: "Applicant Sign In",
      href: SOFTWARE_ROUTES.login,
    },
    {
      icon: UserCheck,
      role: "Employees",
      points: [
        "View personal training assignments and due dates in /me",
        "Upload new or prior certificates for HR approval",
        "Stay ahead of renewals with clear compliance status",
      ],
      ctaLabel: "Employee Login",
      href: SOFTWARE_ROUTES.login,
    },
  ];

  return (
    <section id="roles" className="bg-white scroll-mt-24">
      <div className="max-w-7xl mx-auto px-6 py-20">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="max-w-2xl">
            <span className="chip chip-brand mb-4">Role-Based Access</span>
            <h2 className="font-display font-extrabold text-3xl sm:text-4xl leading-tight text-[#0B1F35]">
              One platform for your whole team.
            </h2>
            <p className="text-[#34465D] mt-4 leading-relaxed">
              Every user sees only what they need — with full organisation isolation
              and role-based permissions built in.
            </p>
          </div>
          <a href={SOFTWARE_ROUTES.joinPool} className="btn-secondary self-start md:self-auto">
            Candidate Sharing Pool <ArrowRight size={14} />
          </a>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 mt-10">
          {roles.map((r) => (
            <div key={r.role} className="card p-6 flex flex-col justify-between gap-5">
              <div>
                <div className="w-10 h-10 rounded-lg bg-[#EAF8F7] text-[#0AA5A0] flex items-center justify-center mb-4">
                  <r.icon size={18} />
                </div>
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
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function Sectors() {
  const sectors = [
    "Children's Homes",
    "Domiciliary Care",
    "Nursing",
    "Social Workers",
    "Supported Living",
    "Residential Care",
    "Community Care",
    "Mental Health Services",
  ];

  const liveToday = [
    "Schedule 2 safer recruitment for Children's Homes in England",
    "Safer recruitment best practice for domiciliary care providers",
    "Ongoing staff Training Matrix, certificate recognition, and renewal tracking",
  ];

  return (
    <section
      id="sectors"
      className="bg-[#0B1F35] text-white border-y border-[#0B1F35] scroll-mt-24"
    >
      <div className="max-w-7xl mx-auto px-6 py-20 grid lg:grid-cols-12 gap-10">
        <div className="lg:col-span-5">
          <div className="flex flex-wrap gap-2 mb-4">
            <span className="chip bg-white/10 text-white border-white/20">
              Regulated Care Sectors
            </span>
            <span className="chip bg-white/10 text-white border-white/20">
              Modular by design
            </span>
          </div>
          <h2 className="font-display font-extrabold text-3xl sm:text-4xl leading-tight text-white">
            Suitable for regulated care.
            <br className="hidden sm:block" />{" "}
            <span className="text-[#0AA5A0]">Designed to grow.</span>
          </h2>
          <p className="text-white/75 mt-5 leading-relaxed">
            SafeHyre supports safer recruitment and workforce training across UK
            regulated care settings — helping providers standardise every hire and
            stay ready for inspection.
          </p>
        </div>

        <div className="lg:col-span-7 space-y-6">
          <ul className="grid sm:grid-cols-2 gap-3">
            {sectors.map((s) => (
              <li
                key={s}
                className="flex items-center gap-2.5 px-4 py-3 rounded-lg bg-white/5 border border-white/10 text-sm font-medium text-white"
              >
                <CheckCircle2 size={15} className="text-[#0AA5A0] shrink-0" />
                {s}
              </li>
            ))}
          </ul>

          <div className="rounded-xl bg-white/5 border border-white/15 p-6">
            <div className="text-xs uppercase tracking-widest text-[#0AA5A0] font-semibold mb-3">
              Ready out of the box
            </div>
            <ul className="space-y-2.5">
              {liveToday.map((item) => (
                <li key={item} className="flex items-start gap-2.5 text-sm text-white/90">
                  <Award size={15} className="text-[#0AA5A0] shrink-0 mt-0.5" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
            <p className="text-xs text-white/55 mt-4 leading-relaxed">
              SafeHyre provides structured workflows and audit trails to support your
              compliance processes; final regulatory responsibility remains with the
              registered provider.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}

function TrustAndCta() {
  return (
    <section className="bg-white">
      <div className="max-w-7xl mx-auto px-6 py-20">
        <div className="grid md:grid-cols-3 gap-4">
          {[
            [
              Lock,
              "UK GDPR & Data Protection",
              "Role-based access control, encrypted evidence storage, and Subject Access Request support.",
            ],
            [
              ClipboardCheck,
              "Complete Audit Trail",
              "Every verification, approval, sign-off, and certificate decision is timestamped and attributable.",
            ],
            [
              HeartHandshake,
              "Human-Led Decisions",
              "Automated alerts highlight what needs attention while HR and managers stay in control of every hire.",
            ],
          ].map(([Icon, title, desc]) => (
            <div key={title} className="card landing-trust-card p-6">
              <div className="w-10 h-10 rounded-lg bg-[#EAF8F7] text-[#0AA5A0] flex items-center justify-center mb-3">
                <Icon size={18} />
              </div>
              <h3 className="font-display font-bold text-[#0B1F35] text-base">{title}</h3>
              <p className="text-sm text-[#34465D] mt-2 leading-relaxed">{desc}</p>
            </div>
          ))}
        </div>

        <div className="mt-14 card p-8 bg-[#EAF8F7] border-[#0AA5A0]/25 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
          <div className="max-w-2xl">
            <h2 className="font-display font-extrabold text-2xl sm:text-3xl text-[#0B1F35]">
              Ready to streamline your recruitment &amp; training compliance?
            </h2>
            <p className="text-sm sm:text-base text-[#34465D] mt-2">
              Book a guided walkthrough with our team to see how SafeHyre
              supports safer recruitment and training compliance.
            </p>
          </div>
          <div className="flex flex-wrap gap-3 shrink-0">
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
      </div>
    </section>
  );
}

function Footer() {
  return (
    <footer
      id="contact"
      className="border-t border-[#DDE4E8] bg-[#F6F8FA] scroll-mt-24"
    >
      <div className="max-w-7xl mx-auto px-6 py-12 grid md:grid-cols-12 gap-8 text-sm">
        <div className="md:col-span-3">
          <BrandMark size="sm" />
          <p className="text-[#64748B] mt-3 max-w-md leading-relaxed">
            This website explains SafeHyre. The software keeps safer recruitment,
            Ready to Hire, and the training matrix for UK regulated care providers.
          </p>
        </div>

        <div className="md:col-span-2">
          <div className="text-xs uppercase tracking-widest text-[#64748B] font-semibold mb-3">
            This website
          </div>
          <ul className="space-y-2">
            {[
              ["/software", "The software"],
              ["/how-it-works", "How it works"],
              ["/roles", "Roles"],
              ["/sectors", "Sectors"],
            ].map(([to, label]) => (
              <li key={to}>
                <SiteLink to={to} className="text-[#34465D] hover:text-[#0AA5A0]">
                  {label}
                </SiteLink>
              </li>
            ))}
          </ul>
        </div>

        <div className="md:col-span-2">
          <div className="text-xs uppercase tracking-widest text-[#64748B] font-semibold mb-3">
            Company
          </div>
          <ul className="space-y-2">
            {[
              ["/team", "Our team"],
              ["/blog", "Blog"],
              ["/testimonials", "Testimonials"],
              ["/faq", "FAQ"],
              ["/contact", "Contact"],
            ].map(([to, label]) => (
              <li key={to}>
                <SiteLink to={to} className="text-[#34465D] hover:text-[#0AA5A0]">
                  {label}
                </SiteLink>
              </li>
            ))}
          </ul>
        </div>

        <div className="md:col-span-2">
          <div className="text-xs uppercase tracking-widest text-[#64748B] font-semibold mb-3">
            Opens the software
          </div>
          <ul className="space-y-2">
            <li>
              <a href={SOFTWARE_ROUTES.joinPool} className="text-[#34465D] hover:text-[#0AA5A0]">
                Candidate Pool
              </a>
            </li>
            <li>
              <a href={SOFTWARE_ROUTES.terms} className="text-[#34465D] hover:text-[#0AA5A0]">
                Terms &amp; Conditions
              </a>
            </li>
            <li>
              <a href={SOFTWARE_ROUTES.privacy} className="text-[#34465D] hover:text-[#0AA5A0]">
                Privacy Policy
              </a>
            </li>
          </ul>
        </div>

        <div className="md:col-span-3">
          <div className="text-xs uppercase tracking-widest text-[#64748B] font-semibold mb-3">
            Get in touch
          </div>
          <ul className="space-y-2">
            <li>
              <a
                href="mailto:sales@safehyre.co.uk"
                className="text-[#34465D] hover:text-[#0AA5A0]"
              >
                sales@safehyre.co.uk
              </a>
            </li>
            <li>
              <a
                href="mailto:support@safehyre.co.uk"
                className="text-[#34465D] hover:text-[#0AA5A0]"
              >
                support@safehyre.co.uk
              </a>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-[#DDE4E8]">
        <div className="max-w-7xl mx-auto px-6 py-4 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-[#64748B]">
          <div>© {new Date().getFullYear()} SafeHyre. All rights reserved.</div>
          <div className="flex items-center gap-2">
            <UsersRound size={12} /> Built for UK Regulated Care Providers
          </div>
        </div>
      </div>
    </footer>
  );
}
