import { useEffect, useState } from "react";
import { ArrowRight, Calendar, CheckCircle2 } from "lucide-react";
import { SOFTWARE_ROUTES } from "../config/software.js";
import MediaGallery from "../components/MediaGallery.jsx";
import { PlanCards, TermSelector, formatGbp } from "../components/OrganisationPlans.jsx";
import { useContent } from "../content/ContentContext.jsx";
import { iconFor } from "../content/icons.js";
import { galleryFromImages, galleryFromShot } from "../content/media.js";
import OptionalExtras from "../content/OptionalExtras.jsx";
import { resolveHref, safeHref } from "../content/safe.js";
import { SiteLink, useRouter } from "./router.jsx";

export function usePageTitle() {
  const { path } = useRouter();
  const { content } = useContent();
  useEffect(() => {
    document.title = titleFor(path, content);
  }, [path, content]);
}

export function renderRoute(path) {
  if (path === "/") return null;
  if (path === "/software") return <SoftwarePage />;
  if (path === "/how-it-works") return <HowPage />;
  if (path === "/roles") return <RolesPage />;
  if (path === "/sectors") return <SectorsPage />;
  if (path === "/team") return <TeamPage />;
  if (path === "/testimonials") return <TestimonialsPage />;
  if (path === "/blog") return <BlogPage />;
  if (path === "/faq") return <FaqPage />;
  if (path === "/contact") return <ContactPage />;
  if (path === "/plans" || path === "/pricing") return <PlansPage />;
  if (path.startsWith("/blog/")) return <ArticleRoute slug={path.slice("/blog/".length)} />;
  return <NotFound />;
}

export function ExploreStrip() {
  const { content } = useContent();
  const explore = content.home.explore;

  return (
    <section className="site-section site-section--mint">
      <div className="site-wrap">
        <div className="site-heading">
          <span className="site-kicker">{explore.kicker}</span>
          <h2>{explore.heading}</h2>
          <p>{explore.body}</p>
        </div>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 mt-10">
          {(explore.cards || []).map((card, index) => (
            <SiteLink key={card.href || card.title} to={safeHref(card.href, "/")} className="feature-tile site-link-card p-6">
              <span className="text-xs font-semibold tracking-widest text-[#0AA5A0]">
                {String(index + 1).padStart(2, "0")}
              </span>
              <h3 className="font-display font-bold text-xl text-[#0B1F35] mt-3">{card.title}</h3>
              <p className="text-sm text-[#34465D] mt-2 leading-relaxed">{card.text}</p>
              <span className="mt-5 inline-flex items-center gap-1 text-sm font-semibold text-[#0AA5A0]">
                {explore.openLabel} <ArrowRight size={14} />
              </span>
            </SiteLink>
          ))}
        </div>
      </div>
    </section>
  );
}

function PageHero({ kicker, title, lede, defines, belongs, notOnPage }) {
  return (
    <section className="page-banner">
      <div className="site-wrap">
        <span className="site-kicker">{kicker}</span>
        <h1>{title}</h1>
        <p className="page-lede">{lede}</p>
        <dl className="page-facts">
          <div className="page-fact">
            <dt>
              <strong>Belongs to</strong>
            </dt>
            <dd>
              <p>{belongs}</p>
            </dd>
          </div>
          <div className="page-fact">
            <dt>
              <strong>This page defines</strong>
            </dt>
            <dd>
              <p>{defines}</p>
            </dd>
          </div>
          <div className="page-fact">
            <dt>
              <strong>Not on this page</strong>
            </dt>
            <dd>
              <p>{notOnPage}</p>
            </dd>
          </div>
        </dl>
      </div>
    </section>
  );
}

function PageClose({ title, text }) {
  const { calendlyUrl, content } = useContent();
  return (
    <div className="page-close">
      <div>
        <h2 className="font-display font-bold">{title}</h2>
        <p className="muted text-sm">{text}</p>
      </div>
      <a href={calendlyUrl} target="_blank" rel="noopener noreferrer" className="btn-primary">
        <Calendar size={14} /> {content.site.demoLabel}
      </a>
    </div>
  );
}

function pageHeroProps(page) {
  return {
    kicker: page.kicker,
    title: page.heading,
    lede: page.lede,
    defines: page.defines,
    belongs: page.belongs,
    notOnPage: page.notOnPage,
  };
}

function SoftwarePage() {
  const { content } = useContent();
  const page = content.software;
  return (
    <>
      <PageHero {...pageHeroProps(page)} />
      <section className="page-body">
        <div className="site-wrap">
          <div className="feature-tile p-7 bg-[#EAF8F7]">
            <h2 className="font-display font-bold text-2xl text-[#0B1F35]">{page.placesHeading}</h2>
            <ul className="mt-4 space-y-3 text-sm text-[#34465D] leading-relaxed max-w-3xl">
              {(page.places || []).map((item) => (
                <li key={item.title}>
                  <strong className="text-[#0B1F35]">{item.title}</strong> {item.text}
                </li>
              ))}
            </ul>
          </div>
          <div className="software-shots mt-10">
            <div className="site-heading">
              <span className="site-kicker">{page.shotsKicker}</span>
              <h2>{page.shotsHeading}</h2>
              <p>{page.shotsBody}</p>
            </div>
            <div className="software-shots__grid">
              {(page.shots || []).map((shot, index) => (
                <figure key={shot.src || shot.title} className={index === 0 ? "shot-card shot-card--lead" : "shot-card"}>
                  <div className="shot-card__chrome" aria-hidden="true">
                    <span />
                    <span />
                    <span />
                    <em>{page.shotChrome}</em>
                  </div>
                  <MediaGallery
                    items={galleryFromShot(shot)}
                    variant="software"
                    lazy={index !== 0}
                    label={shot.title || "Software screenshots and videos"}
                  />
                  <figcaption>
                    <strong>{shot.title}</strong>
                    <span>{shot.caption}</span>
                    <small>{page.shotLabel}</small>
                  </figcaption>
                </figure>
              ))}
            </div>
          </div>
          <div className="grid lg:grid-cols-2 gap-4 mt-8">
            {(page.parts || []).map((part) => {
              const Icon = iconFor(part.icon);
              return (
                <article key={part.term} className="feature-tile p-7">
                  <span className="icon-well mb-4">
                    <Icon size={18} />
                  </span>
                  <h2 className="font-display font-bold text-xl text-[#0B1F35]">{part.term}</h2>
                  <p className="text-sm text-[#0B1F35] font-medium mt-3 leading-relaxed">{part.means}</p>
                  <p className="text-sm text-[#34465D] mt-2 leading-relaxed">
                    <span className="font-semibold text-[#0B1F35]">{page.holdsLabel}</span>
                    {part.holds}
                  </p>
                </article>
              );
            })}
          </div>
          <PageClose title={page.closeTitle} text={page.closeText} />
        </div>
      </section>
      <OptionalExtras image={page.optionalImage} images={page.optionalImages} points={page.optionalPoints} />
    </>
  );
}

function HowPage() {
  const { content } = useContent();
  const page = content.howItWorks;
  return (
    <>
      <PageHero {...pageHeroProps(page)} />
      <section className="page-body">
        <div className="site-wrap">
          <ol className="grid md:grid-cols-2 gap-4">
            {(page.steps || []).map((step, index) => (
              <li key={`${step.title}-${index}`} className="step-card p-7">
                <span className="step-num">{String(index + 1).padStart(2, "0")}</span>
                <h2 className="font-display font-bold text-xl text-[#0B1F35] mt-4">{step.title}</h2>
                <p className="text-sm text-[#34465D] mt-2 leading-relaxed">{step.body}</p>
              </li>
            ))}
          </ol>
          <PageClose title={page.closeTitle} text={page.closeText} />
        </div>
      </section>
      <OptionalExtras image={page.optionalImage} images={page.optionalImages} points={page.optionalPoints} />
    </>
  );
}

function RolesPage() {
  const { content } = useContent();
  const page = content.roles;
  return (
    <>
      <PageHero {...pageHeroProps(page)} />
      <section className="page-body">
        <div className="site-wrap grid lg:grid-cols-2 gap-4">
          {(page.items || []).map((role) => {
            const Icon = iconFor(role.icon);
            const href = resolveHref(role.href, SOFTWARE_ROUTES);
            return (
              <article key={role.role} className="role-tile p-7 flex flex-col gap-4">
                <div>
                  <span className="icon-well mb-4">
                    <Icon size={18} />
                  </span>
                  <h2 className="font-display font-bold text-xl text-[#0B1F35]">{role.role}</h2>
                  <p className="text-sm text-[#0B1F35] font-medium mt-2 leading-relaxed">{role.definition}</p>
                  <ul className="mt-4 space-y-2 text-sm text-[#34465D]">
                    {(role.does || []).map((item) => (
                      <li key={item} className="flex items-start gap-2">
                        <CheckCircle2 size={14} className="text-[#0AA5A0] shrink-0 mt-1" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <p className="text-sm text-[#64748B] leading-relaxed">{role.note}</p>
                {href ? (
                  <a href={href} className="text-sm font-semibold text-[#0AA5A0] inline-flex items-center gap-1.5">
                    {role.cta} <ArrowRight size={14} />
                  </a>
                ) : null}
              </article>
            );
          })}
        </div>
        <div className="site-wrap">
          <PageClose title={page.closeTitle} text={page.closeText} />
        </div>
      </section>
      <OptionalExtras image={page.optionalImage} images={page.optionalImages} points={page.optionalPoints} />
    </>
  );
}

function SectorsPage() {
  const { content } = useContent();
  const page = content.sectors;
  return (
    <>
      <PageHero {...pageHeroProps(page)} />
      <section className="page-body">
        <div className="site-wrap grid md:grid-cols-2 gap-4">
          {(page.items || []).map((sector) => (
            <article key={sector.name} className="sector-tile p-7">
              <div className="flex items-center justify-between gap-3">
                <h2 className="font-display font-bold text-xl text-[#0B1F35]">{sector.name}</h2>
                <span className={sector.status === "Ready now" ? "chip chip-brand" : "chip chip-neutral"}>
                  {sector.status}
                </span>
              </div>
              <p className="text-sm text-[#0B1F35] font-medium mt-3 leading-relaxed">{sector.definition}</p>
              <p className="text-sm text-[#34465D] mt-2 leading-relaxed">{sector.use}</p>
            </article>
          ))}
        </div>
        <div className="site-wrap">
          <PageClose title={page.closeTitle} text={page.closeText} />
        </div>
      </section>
      <OptionalExtras image={page.optionalImage} images={page.optionalImages} points={page.optionalPoints} />
    </>
  );
}

function TeamPage() {
  const { content } = useContent();
  const page = content.team;
  return (
    <>
      <PageHero {...pageHeroProps(page)} />
      <section className="page-body">
        <div className="site-wrap grid lg:grid-cols-3 gap-4">
          {(page.members || []).map((group) => {
            const Icon = iconFor(group.icon);
            return (
              <article key={group.name} className="team-card media-card">
                <MediaGallery
                  items={galleryFromImages(group.images, group.image, group.imageAlt)}
                  variant="card"
                  label={group.name}
                />
                <div className="media-card__body p-7">
                  <span className="icon-well mb-4">
                    <Icon size={18} />
                  </span>
                  <h2 className="font-display font-bold text-xl text-[#0B1F35]">{group.name}</h2>
                  <p className="text-sm text-[#0B1F35] font-medium mt-3 leading-relaxed">{group.definition}</p>
                  <p className="text-sm text-[#34465D] mt-2 leading-relaxed">{group.does}</p>
                </div>
              </article>
            );
          })}
        </div>
        <div className="site-wrap">
          <PageClose title={page.closeTitle} text={page.closeText} />
        </div>
      </section>
      <OptionalExtras image={page.optionalImage} images={page.optionalImages} points={page.optionalPoints} />
    </>
  );
}

function TestimonialsPage() {
  const { content } = useContent();
  const page = content.testimonials;
  return (
    <>
      <PageHero {...pageHeroProps(page)} />
      <section className="page-body">
        <div className="site-wrap grid lg:grid-cols-3 gap-4">
          {(page.items || []).map((item) => (
            <article key={item.role} className="story-card media-card">
              <div className="story-card__media">
                <MediaGallery
                  items={galleryFromImages(item.images, item.image, item.imageAlt)}
                  variant="card"
                  label={item.role}
                />
                <span className="chip chip-neutral story-card__chip">{page.exampleLabel}</span>
              </div>
              <div className="media-card__body p-7">
                <div className="quote-mark">“</div>
                <h2 className="font-display font-bold text-lg text-[#0B1F35] mt-4">{item.role}</h2>
                <p className="text-sm text-[#0B1F35] font-medium mt-3 leading-relaxed">{item.situation}</p>
                <p className="text-sm text-[#34465D] mt-3 leading-relaxed">{item.outcome}</p>
              </div>
            </article>
          ))}
        </div>
        <div className="site-wrap">
          <PageClose title={page.closeTitle} text={page.closeText} />
        </div>
      </section>
      <OptionalExtras image={page.optionalImage} images={page.optionalImages} points={page.optionalPoints} />
    </>
  );
}

function BlogPage() {
  const { content } = useContent();
  const page = content.blog;
  return (
    <>
      <PageHero {...pageHeroProps(page)} />
      <section className="page-body">
        <div className="site-wrap grid md:grid-cols-3 gap-4">
          {(page.posts || []).map((post) => (
            <article key={post.slug} className="blog-card media-card">
              <MediaGallery
                items={galleryFromImages(post.images, post.image, post.imageAlt)}
                variant="wide"
                label={post.title}
              />
              <div className="media-card__body p-7">
                <div className="h-1.5 w-16 rounded-full bg-[#0AA5A0] mb-5" />
                <div className="text-xs text-[#64748B]">
                  {post.date} · {post.read}
                </div>
                <h2 className="font-display font-bold text-xl text-[#0B1F35] mt-3">{post.title}</h2>
                <p className="text-sm text-[#34465D] mt-3 leading-relaxed">{post.summary}</p>
                <SiteLink to={`/blog/${post.slug}`} className="mt-5 inline-flex items-center gap-1 text-sm font-semibold text-[#0AA5A0]">
                  {page.readLabel} <ArrowRight size={14} />
                </SiteLink>
              </div>
            </article>
          ))}
        </div>
      </section>
      <OptionalExtras image={page.optionalImage} images={page.optionalImages} points={page.optionalPoints} />
    </>
  );
}

function ArticleRoute({ slug }) {
  const { content } = useContent();
  const post = (content.blog.posts || []).find((item) => item.slug === slug);
  return post ? <ArticlePage post={post} page={content.blog} /> : <NotFound />;
}

function ArticlePage({ post, page }) {
  return (
    <>
      <PageHero
        kicker={page.kicker}
        title={post.title}
        lede={post.summary}
        defines={page.articleDefines}
        belongs={page.belongs}
        notOnPage={page.notOnPage}
      />
      <article className="page-body">
        <div className="site-wrap article-shell">
          {galleryFromImages(post.images, post.image, post.imageAlt).length ? (
            <MediaGallery
              items={galleryFromImages(post.images, post.image, post.imageAlt)}
              variant="article"
              lazy={false}
              label={post.title}
            />
          ) : null}
          <p className="text-sm text-[#64748B] mt-6">
            {post.date} · {post.read} · SafeHyre
          </p>
          {(post.sections || []).map((section) => (
            <section key={section.heading}>
              <h2 className="font-display font-bold">{section.heading}</h2>
              {(section.paragraphs || []).map((paragraph) => (
                <p key={paragraph}>{paragraph}</p>
              ))}
            </section>
          ))}
          <SiteLink to="/blog" className="inline-flex items-center gap-1 text-sm font-semibold text-[#0AA5A0] mt-10">
            {page.backLabel} <ArrowRight size={14} />
          </SiteLink>
        </div>
      </article>
    </>
  );
}

function FaqPage() {
  const { content } = useContent();
  const page = content.faq;
  return (
    <>
      <PageHero {...pageHeroProps(page)} />
      <section className="page-body">
        <div className="site-wrap max-w-3xl space-y-3">
          {(page.items || []).map((item) => (
            <details key={item.q} className="faq-item" open>
              <summary>{item.q}</summary>
              <p>{item.a}</p>
            </details>
          ))}
        </div>
      </section>
      <OptionalExtras image={page.optionalImage} images={page.optionalImages} points={page.optionalPoints} />
    </>
  );
}

function ContactPage() {
  const { content, calendlyUrl, salesEmail, supportEmail } = useContent();
  const page = content.contact;
  return (
    <>
      <PageHero {...pageHeroProps(page)} />
      <section className="page-body">
        <div className="site-wrap grid md:grid-cols-3 gap-4">
          {(page.cards || []).map((card) => {
            const Icon = iconFor(card.icon, Calendar);
            return (
              <article key={card.title} className="feature-tile p-7">
                <span className="icon-well mb-4">
                  <Icon size={18} />
                </span>
                <h2 className="font-display font-bold text-xl text-[#0B1F35]">{card.title}</h2>
                <p className="text-sm text-[#34465D] mt-2 leading-relaxed">{card.text}</p>
                {card.kind === "demo" ? (
                  <a href={calendlyUrl} target="_blank" rel="noopener noreferrer" className="btn-primary mt-5">
                    <Calendar size={14} /> {card.cta || content.site.demoLabel}
                  </a>
                ) : null}
                {card.kind === "sales" ? (
                  <a href={`mailto:${salesEmail}`} className="mt-5 inline-flex text-sm font-semibold text-[#0AA5A0]">
                    {salesEmail}
                  </a>
                ) : null}
                {card.kind === "support" ? (
                  <a href={`mailto:${supportEmail}`} className="mt-5 inline-flex text-sm font-semibold text-[#0AA5A0]">
                    {supportEmail}
                  </a>
                ) : null}
              </article>
            );
          })}
        </div>
      </section>
      <OptionalExtras image={page.optionalImage} images={page.optionalImages} points={page.optionalPoints} />
    </>
  );
}

function PlansPage() {
  const { content, calendlyUrl, salesEmail } = useContent();
  const page = content.plansPage;
  const plans = content.plans;
  const [term, setTerm] = useState(plans.terms[0]?.id || "rolling");

  return (
    <>
      <PageHero {...pageHeroProps(page)} />

      <section className="site-section">
        <div className="site-wrap">
          <div className="site-heading">
            <span className="site-kicker">{page.chooseKicker}</span>
            <h2>{page.chooseHeading}</h2>
            <p>{page.chooseBody}</p>
          </div>

          <p className="plans-save-banner">{page.saveBanner}</p>
          <TermSelector term={term} onChange={setTerm} idPrefix="plans-term" terms={plans.terms} />
          <PlanCards
            term={term}
            plans={plans.items}
            terms={plans.terms}
            copy={plans}
            calendlyUrl={calendlyUrl}
            salesEmail={salesEmail}
          />

          <div className="plans-home-actions">
            <a href={calendlyUrl} target="_blank" rel="noopener noreferrer" className="btn-primary">
              <Calendar size={14} /> {content.site.demoLabel}
            </a>
            <a href={`mailto:${salesEmail}`} className="btn-secondary">
              {page.salesCta}
            </a>
            <SiteLink to="/contact" className="plans-compare-link">
              {page.contactTeamLabel} <ArrowRight size={14} />
            </SiteLink>
          </div>
          <p className="plans-tax-note">{page.taxNote}</p>
        </div>
      </section>

      <section className="site-section site-section--soft">
        <div className="site-wrap">
          <div className="site-heading">
            <span className="site-kicker">{page.compareKicker}</span>
            <h2>{page.compareHeading}</h2>
            <p>{page.compareBody}</p>
          </div>

          <div className="plan-table-wrap">
            <table className="plan-table">
              <caption className="sr-only">SafeHyre organisation plan comparison</caption>
              <thead>
                <tr>
                  <th scope="col">{page.tablePlan}</th>
                  <th scope="col">{page.tableApplicants}</th>
                  {(plans.terms || []).map((t) => (
                    <th scope="col" key={t.id}>
                      {t.label}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {(plans.items || []).map((plan) => (
                  <tr key={plan.id || plan.name}>
                    <th scope="row">{plan.name}</th>
                    <td>
                      {plan.contactSales
                        ? page.customApplicants
                        : String(plan.applicants || "").replace(" applicants / month", "")}
                    </td>
                    {(plans.terms || []).map((t) => (
                      <td key={t.id} className={t.id === "3y" ? "is-best" : undefined}>
                        {plan.contactSales ? page.contactSalesCell : `${formatGbp(plan.prices?.[t.id] ?? "")}/mo`}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="plan-savings">
            <h3>{page.savingsHeading}</h3>
            <div className="plan-savings__grid">
              {(page.savings || []).map((item) => (
                <div key={item.label}>
                  <span>{item.label}</span>
                  <strong>{item.value}</strong>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="site-section">
        <div className="site-wrap">
          <div className="site-heading">
            <span className="site-kicker">{page.packsKicker}</span>
            <h2>{page.packsHeading}</h2>
            <p>{page.packsBody}</p>
          </div>
          <div className="plan-table-wrap">
            <table className="plan-table">
              <caption className="sr-only">Additional applicant pack prices</caption>
              <thead>
                <tr>
                  <th scope="col">{page.packsContract}</th>
                  {(plans.packs || []).map((pack) => (
                    <th scope="col" key={pack.id || pack.name}>
                      {pack.name}
                    </th>
                  ))}
                  <th scope="col">{page.packsCustom}</th>
                </tr>
              </thead>
              <tbody>
                {(plans.terms || []).map((t) => (
                  <tr key={t.id}>
                    <th scope="row">{t.label}</th>
                    {(plans.packs || []).map((pack) => (
                      <td key={pack.id || pack.name}>{formatGbp(pack.prices?.[t.id] ?? "")}</td>
                    ))}
                    <td>{page.contactSalesCell}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      <section className="site-section site-section--mint">
        <div className="site-wrap">
          <div className="site-heading">
            <span className="site-kicker">{page.includedKicker}</span>
            <h2>{page.includedHeading}</h2>
            <p>{page.includedBody}</p>
          </div>
          <div className="grid md:grid-cols-3 gap-4 mt-8">
            {(page.included || []).map((item) => (
              <article key={item.title} className="card p-6">
                <h3 className="font-display font-bold text-lg text-[#0B1F35]">{item.title}</h3>
                <p className="text-sm text-[#34465D] mt-2 leading-relaxed">{item.text}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="site-section">
        <div className="site-wrap">
          <div className="site-heading">
            <span className="site-kicker">{page.faqKicker}</span>
            <h2>{page.faqHeading}</h2>
          </div>
          <div className="mt-8 space-y-3">
            {(page.faqs || []).map((item) => (
              <details key={item.q} className="faq-item">
                <summary>{item.q}</summary>
                <p>{item.a}</p>
              </details>
            ))}
          </div>
          <PageClose title={page.closeTitle} text={page.closeText} />
        </div>
      </section>
      <OptionalExtras image={page.optionalImage} images={page.optionalImages} points={page.optionalPoints} />
    </>
  );
}

function NotFound() {
  const { content } = useContent();
  const page = content.notFound;
  return (
    <>
      <PageHero {...pageHeroProps(page)} />
      <ExploreStrip />
      <OptionalExtras image={page.optionalImage} images={page.optionalImages} points={page.optionalPoints} />
    </>
  );
}

function titleFor(path, content) {
  const titles = {
    "/": content.home.title,
    "/software": content.software.title,
    "/how-it-works": content.howItWorks.title,
    "/roles": content.roles.title,
    "/sectors": content.sectors.title,
    "/team": content.team.title,
    "/testimonials": content.testimonials.title,
    "/blog": content.blog.title,
    "/faq": content.faq.title,
    "/contact": content.contact.title,
    "/plans": content.plansPage.title,
    "/pricing": content.plansPage.title,
  };
  if (titles[path]) return titles[path];
  const post = (content.blog.posts || []).find((item) => path === `/blog/${item.slug}`);
  return post ? `${post.title} — SafeHyre` : content.notFound.title;
}
