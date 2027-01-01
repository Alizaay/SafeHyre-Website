import { useState } from "react";
import {
  AlertCircle,
  ArrowRight,
  Award,
  Calendar,
  CheckCircle2,
  ClipboardCheck,
  Lock,
  Menu,
  ShieldCheck,
  UsersRound,
  X,
} from "lucide-react";
import BrandMark from "./components/BrandMark.jsx";
import HeroPreview from "./components/HeroPreview.jsx";
import HomePlans from "./components/HomePlans.jsx";
import { ContentProvider, useContent } from "./content/ContentContext.jsx";
import { iconFor } from "./content/icons.js";
import OptionalExtras from "./content/OptionalExtras.jsx";
import { resolveHref, safeHref } from "./content/safe.js";
import { SOFTWARE_ROUTES } from "./config/software.js";
import AdminApp from "./admin/AdminApp.jsx";
import { Router, SiteLink, useRouter } from "./site/router.jsx";
import { ExploreStrip, renderRoute, usePageTitle } from "./site/pages.jsx";

function navIsCurrent(path, href) {
  if (href === "/blog") return path === "/blog" || path.startsWith("/blog/");
  if (href === "/plans") return path === "/plans" || path === "/pricing";
  return path === href;
}

export default function App() {
  return (
    <Router>
      <Root />
    </Router>
  );
}

function Root() {
  const { path } = useRouter();
  if (path === "/admin" || path.startsWith("/admin/")) {
    return <AdminApp />;
  }
  return (
    <ContentProvider>
      <Site />
    </ContentProvider>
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
            <HomeExtras />
          </>
        )}
      </main>
      <Footer />
    </div>
  );
}

function HomeExtras() {
  const { content } = useContent();
  return <OptionalExtras image={content.home.optionalImage} images={content.home.optionalImages} points={content.home.optionalPoints} />;
}

function TopNav() {
  const [menuOpen, setMenuOpen] = useState(false);
  const { path } = useRouter();
  const { content, calendlyUrl } = useContent();
  const nav = content.site.nav || [];

  return (
    <header className="site-header sticky top-0 z-40">
      <div className="max-w-7xl mx-auto px-6 py-3 flex items-center justify-between gap-4">
        <SiteLink to="/" className="flex items-center shrink-0" aria-label="SafeHyre home">
          <BrandMark />
        </SiteLink>

        <nav className="hidden xl:flex items-center gap-1" aria-label="Primary navigation">
          {nav.map((item) => (
            <SiteLink
              key={item.href}
              to={safeHref(item.href, "/")}
              className={`landing-nav-link${navIsCurrent(path, item.href) ? " text-[#0AA5A0]" : ""}`}
            >
              {item.label}
            </SiteLink>
          ))}
        </nav>

        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          <div className="hidden sm:flex items-center">
            <a href={calendlyUrl} target="_blank" rel="noopener noreferrer" className="btn-primary">
              <Calendar size={14} /> {content.site.demoLabel}
            </a>
          </div>
          <SiteLink to="/admin" className="website-admin-login">
            Website admin login
          </SiteLink>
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
            {nav.map((item) => (
              <SiteLink
                key={item.href}
                to={safeHref(item.href, "/")}
                onClick={() => setMenuOpen(false)}
                className="landing-nav-link py-2"
              >
                {item.label}
              </SiteLink>
            ))}
          </div>
          <div className="pt-3 border-t border-[#DDE4E8] flex flex-col gap-2">
            <a href={calendlyUrl} target="_blank" rel="noopener noreferrer" className="btn-primary w-full sm:hidden">
              <Calendar size={14} /> {content.site.demoLabel}
            </a>
            <SiteLink to="/admin" onClick={() => setMenuOpen(false)} className="website-admin-login website-admin-login--menu">
              Website admin login
            </SiteLink>
          </div>
        </div>
      )}
    </header>
  );
}

function Hero() {
  const { content, calendlyUrl } = useContent();
  const intro = content.home.intro;
  const badgeIcons = [ShieldCheck, Lock, ClipboardCheck];

  return (
    <section id="home-intro" className="site-section scroll-mt-24">
      <div className="site-wrap home-intro">
        <div>
          <span className="site-kicker">
            <ShieldCheck size={14} /> {intro.kicker}
          </span>
          <h2>{intro.heading}</h2>
          <p className="text-[#34465D] text-lg mt-5 max-w-xl leading-relaxed">{intro.body}</p>

          <div className="flex flex-wrap gap-3 mt-8">
            <a href={calendlyUrl} target="_blank" rel="noopener noreferrer" className="btn-primary">
              <Calendar size={14} /> {intro.primaryCta}
            </a>
            <SiteLink to={safeHref(intro.secondaryHref, "/software")} className="btn-secondary">
              {intro.secondaryCta} <ArrowRight size={14} />
            </SiteLink>
          </div>

          <ul className="flex flex-wrap gap-x-5 gap-y-2 mt-8 text-sm text-[#64748B]">
            {(intro.badges || []).map((label, index) => {
              const Icon = badgeIcons[index] || ShieldCheck;
              return (
                <li key={label} className="inline-flex items-center gap-1.5">
                  <Icon size={14} className="text-[#0AA5A0]" />
                  {label}
                </li>
              );
            })}
          </ul>
        </div>

        <aside className="home-panel">
          <p className="text-xs uppercase tracking-widest text-[#7ee0dc] font-semibold">{intro.panelKicker}</p>
          <h3 className="font-display font-bold text-2xl mt-3">{intro.panelHeading}</h3>
          <ul className="mt-5 space-y-3 text-sm">
            {(intro.panelPoints || []).map((item) => (
              <li key={item} className="flex items-start gap-2.5">
                <CheckCircle2 size={16} className="text-[#7ee0dc] shrink-0 mt-0.5" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
          <p className="text-sm mt-5 leading-relaxed">{intro.panelNote}</p>
        </aside>
      </div>
    </section>
  );
}

function HowItWorks() {
  const { content } = useContent();
  const how = content.home.how;

  return (
    <section id="how-it-works" className="site-section site-section--soft scroll-mt-24">
      <div className="site-wrap">
        <div className="site-heading">
          <span className="site-kicker">{how.kicker}</span>
          <h2>{how.heading}</h2>
          <p>{how.body}</p>
        </div>

        <ol className="grid md:grid-cols-2 lg:grid-cols-4 gap-4 mt-10">
          {(how.steps || []).map((step, i) => (
            <li key={`${step.title}-${i}`} className="step-card p-6">
              <span className="step-num">{String(i + 1).padStart(2, "0")}</span>
              <h3 className="font-display font-bold text-[#0B1F35] mt-4">{step.title}</h3>
              <p className="text-sm text-[#34465D] mt-2 leading-relaxed">{step.body}</p>
            </li>
          ))}
        </ol>
        <SiteLink to="/how-it-works" className="mt-8 inline-flex items-center gap-1.5 text-sm font-semibold text-[#0AA5A0]">
          {how.linkLabel} <ArrowRight size={14} />
        </SiteLink>
      </div>
    </section>
  );
}

function Problem() {
  const { content } = useContent();
  const problem = content.home.problem;

  return (
    <section className="site-section">
      <div className="site-wrap">
        <div className="site-heading">
          <span className="site-kicker">{problem.kicker}</span>
          <h2>{problem.heading}</h2>
          <p>{problem.body}</p>
        </div>

        <div className="problem-grid mt-10">
          {(problem.items || []).map((item) => (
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
  const { content } = useContent();
  const features = content.home.features;

  return (
    <section id="platform" className="site-section site-section--mint scroll-mt-24">
      <div className="site-wrap">
        <div className="site-heading">
          <span className="site-kicker">{features.kicker}</span>
          <h2>{features.heading}</h2>
          <p>{features.body}</p>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 mt-10">
          {(features.items || []).map((f) => {
            const Icon = iconFor(f.icon);
            return (
              <article key={f.title} className="feature-tile p-5 flex flex-col gap-3">
                <span className="icon-well">
                  <Icon size={18} />
                </span>
                <h3 className="font-display font-bold text-[#0B1F35] text-base leading-snug">{f.title}</h3>
                <p className="text-sm text-[#34465D] leading-relaxed">{f.desc}</p>
              </article>
            );
          })}
        </div>
        <SiteLink to="/software" className="mt-8 inline-flex items-center gap-1.5 text-sm font-semibold text-[#0AA5A0]">
          {features.linkLabel} <ArrowRight size={14} />
        </SiteLink>
      </div>
    </section>
  );
}

function RolesSection() {
  const { content } = useContent();
  const roles = content.home.roles;

  return (
    <section id="roles" className="site-section scroll-mt-24">
      <div className="site-wrap">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="site-heading">
            <span className="site-kicker">{roles.kicker}</span>
            <h2>{roles.heading}</h2>
            <p>{roles.body}</p>
          </div>
          <a href={SOFTWARE_ROUTES.joinPool} className="btn-secondary self-start md:self-auto">
            {roles.poolCta} <ArrowRight size={14} />
          </a>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 mt-10">
          {(roles.items || []).map((r) => {
            const Icon = iconFor(r.icon);
            const href = resolveHref(r.href, SOFTWARE_ROUTES);
            return (
              <article key={r.role} className="role-tile p-6 flex flex-col justify-between gap-5">
                <div>
                  <span className="icon-well mb-4">
                    <Icon size={18} />
                  </span>
                  <h3 className="font-display font-bold text-lg text-[#0B1F35]">{r.role}</h3>
                  <ul className="mt-3 space-y-2 text-sm text-[#34465D]">
                    {(r.points || []).map((pt) => (
                      <li key={pt} className="flex items-start gap-2">
                        <CheckCircle2 size={14} className="text-[#0AA5A0] shrink-0 mt-1" />
                        <span>{pt}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                {r.ctaLabel && href ? (
                  <a
                    href={href}
                    className="text-sm font-semibold text-[#0AA5A0] hover:text-[#088F8B] inline-flex items-center gap-1.5"
                  >
                    {r.ctaLabel} <ArrowRight size={14} />
                  </a>
                ) : null}
              </article>
            );
          })}
        </div>
        <SiteLink to="/roles" className="mt-8 inline-flex items-center gap-1.5 text-sm font-semibold text-[#0AA5A0]">
          {roles.linkLabel} <ArrowRight size={14} />
        </SiteLink>
      </div>
    </section>
  );
}

function Sectors() {
  const { content } = useContent();
  const sectors = content.home.sectors;

  return (
    <section id="sectors" className="site-section site-section--soft scroll-mt-24">
      <div className="site-wrap">
        <div className="grid lg:grid-cols-12 gap-10">
          <div className="lg:col-span-5">
            <span className="site-kicker">{sectors.kicker}</span>
            <h2 className="font-display font-extrabold text-3xl sm:text-4xl leading-tight text-[#0B1F35] mt-3">
              {sectors.heading}
            </h2>
            <p className="text-[#34465D] mt-5 leading-relaxed">{sectors.body}</p>
            <div className="mt-6 rounded-[1.25rem] bg-white border border-[#e4eeef] p-6">
              <p className="text-xs uppercase tracking-widest text-[#0AA5A0] font-semibold mb-3">{sectors.readyKicker}</p>
              <ul className="space-y-2.5">
                {(sectors.liveToday || []).map((item) => (
                  <li key={item} className="flex items-start gap-2.5 text-sm text-[#34465D]">
                    <Award size={15} className="text-[#0AA5A0] shrink-0 mt-0.5" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
              <p className="text-xs text-[#64748B] mt-4 leading-relaxed">{sectors.note}</p>
            </div>
          </div>

          <ul className="lg:col-span-7 grid sm:grid-cols-2 gap-3">
            {(sectors.items || []).map((item) => (
              <li key={item.name} className="sector-tile px-4 py-4 flex items-start justify-between gap-3">
                <span className="flex items-center gap-2.5 text-sm font-semibold text-[#0B1F35]">
                  <CheckCircle2 size={15} className="text-[#0AA5A0] shrink-0" />
                  {item.name}
                </span>
                <span className={item.status === "Ready now" ? "chip chip-brand" : "chip chip-neutral"}>{item.status}</span>
              </li>
            ))}
          </ul>
        </div>
        <SiteLink to="/sectors" className="mt-8 inline-flex items-center gap-1.5 text-sm font-semibold text-[#0AA5A0]">
          {sectors.linkLabel} <ArrowRight size={14} />
        </SiteLink>
      </div>
    </section>
  );
}

function TrustAndCta() {
  const { content, calendlyUrl } = useContent();
  const trust = content.home.trust;

  return (
    <section className="site-section">
      <div className="site-wrap">
        <div className="grid md:grid-cols-3 gap-4">
          {(trust.cards || []).map((card) => {
            const Icon = iconFor(card.icon, Lock);
            return (
              <article key={card.title} className="feature-tile p-6">
                <span className="icon-well mb-3">
                  <Icon size={18} />
                </span>
                <h3 className="font-display font-bold text-[#0B1F35] text-base">{card.title}</h3>
                <p className="text-sm text-[#34465D] mt-2 leading-relaxed">{card.desc}</p>
              </article>
            );
          })}
        </div>

        <div className="mt-10 rounded-[1.5rem] bg-[#0B1F35] px-8 py-10 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
          <div className="max-w-2xl">
            <h2 className="font-display font-extrabold text-2xl sm:text-3xl text-white">{trust.ctaHeading}</h2>
            <p className="text-sm sm:text-base text-[#d5e2ea] mt-3">{trust.ctaBody}</p>
          </div>
          <a href={calendlyUrl} target="_blank" rel="noopener noreferrer" className="btn-primary">
            <Calendar size={14} /> {trust.ctaLabel}
          </a>
        </div>
      </div>
    </section>
  );
}

function Footer() {
  const { content, salesEmail, supportEmail } = useContent();
  const site = content.site;

  return (
    <footer id="contact" className="site-footer scroll-mt-24">
      <div className="max-w-7xl mx-auto px-6 py-14 grid md:grid-cols-12 gap-8 text-sm">
        <div className="md:col-span-3">
          <SiteLink to="/" className="foot-logo" aria-label="SafeHyre home">
            <BrandMark size="sm" />
          </SiteLink>
          <p className="mt-4 max-w-md leading-relaxed">{site.footerBlurb}</p>
        </div>

        <div className="md:col-span-2">
          <h2 className="text-xs uppercase tracking-widest font-semibold mb-3">{site.footerWebsiteHeading}</h2>
          <ul className="space-y-2">
            {(site.footerWebsiteLinks || []).map((item) => (
              <li key={item.href}>
                <SiteLink to={safeHref(item.href, "/")} className="hover:text-white">
                  {item.label}
                </SiteLink>
              </li>
            ))}
          </ul>
        </div>

        <div className="md:col-span-2">
          <h2 className="text-xs uppercase tracking-widest font-semibold mb-3">{site.footerCompanyHeading}</h2>
          <ul className="space-y-2">
            {(site.footerCompanyLinks || []).map((item) => (
              <li key={item.href}>
                <SiteLink to={safeHref(item.href, "/")} className="hover:text-white">
                  {item.label}
                </SiteLink>
              </li>
            ))}
          </ul>
        </div>

        <div className="md:col-span-3">
          <h2 className="text-xs uppercase tracking-widest font-semibold mb-3">{site.footerSoftwareHeading}</h2>
          <ul className="space-y-2">
            {(site.footerSoftwareLinks || []).map((item) => (
              <li key={item.label}>
                <a href={resolveHref(item.href, SOFTWARE_ROUTES)} className="hover:text-white foot-nowrap">
                  {item.label}
                </a>
              </li>
            ))}
          </ul>
        </div>

        <div className="md:col-span-2">
          <h2 className="text-xs uppercase tracking-widest font-semibold mb-3">{site.footerContactHeading}</h2>
          <ul className="space-y-2">
            <li>
              <a href={`mailto:${salesEmail}`} className="hover:text-white">
                {salesEmail}
              </a>
            </li>
            <li>
              <a href={`mailto:${supportEmail}`} className="hover:text-white">
                {supportEmail}
              </a>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="max-w-7xl mx-auto px-6 py-4 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs">
          <div>
            © {new Date().getFullYear()} {site.copyright}
          </div>
          <div className="flex items-center gap-2">
            <UsersRound size={12} /> {site.footerTagline}
          </div>
        </div>
      </div>
    </footer>
  );
}
