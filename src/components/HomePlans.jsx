import { useState } from "react";
import { ArrowRight, Calendar } from "lucide-react";
import { useContent } from "../content/ContentContext.jsx";
import { SiteLink } from "../site/router.jsx";
import { PlanCards, TermSelector } from "./OrganisationPlans.jsx";

export default function HomePlans() {
  const { content, calendlyUrl, salesEmail } = useContent();
  const intro = content.home.plansIntro;
  const plans = content.plans;
  const [term, setTerm] = useState(plans.terms[0]?.id || "rolling");

  return (
    <section id="organisation-plans" className="site-section site-section--mint scroll-mt-24">
      <div className="site-wrap">
        <div className="site-heading plans-heading">
          <span className="site-kicker">{intro.kicker}</span>
          <h2>{intro.heading}</h2>
          <p>{intro.body}</p>
        </div>

        <p className="plans-save-banner">{intro.saveBanner}</p>
        <TermSelector term={term} onChange={setTerm} idPrefix="home-term" terms={plans.terms} />
        <PlanCards
          term={term}
          compact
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
            {intro.salesCta}
          </a>
          <SiteLink to="/plans" className="plans-compare-link">
            {intro.compareLabel} <ArrowRight size={14} />
          </SiteLink>
        </div>
        <p className="plans-tax-note">{intro.taxNote}</p>
      </div>
    </section>
  );
}
