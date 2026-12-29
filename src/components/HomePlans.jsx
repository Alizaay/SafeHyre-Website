import { useState } from "react";
import { ArrowRight, Calendar } from "lucide-react";
import { CALENDLY_URL } from "../config/software.js";
import { SiteLink } from "../site/router.jsx";
import { PlanCards, TermSelector } from "./OrganisationPlans.jsx";

export default function HomePlans() {
  const [term, setTerm] = useState("rolling");

  return (
    <section id="organisation-plans" className="site-section site-section--mint scroll-mt-24">
      <div className="site-wrap">
        <div className="site-heading plans-heading">
          <span className="site-kicker">Organisation plans</span>
          <h2>Smarter hiring. Simple pricing.</h2>
          <p>
            Choose the plan that fits your hiring needs. Start monthly with complete
            flexibility, or save more with a longer-term commitment.
          </p>
        </div>

        <p className="plans-save-banner">Save up to 23% with a 3-year contract</p>
        <TermSelector term={term} onChange={setTerm} idPrefix="home-term" />
        <PlanCards term={term} compact />

        <div className="plans-home-actions">
          <a href={CALENDLY_URL} target="_blank" rel="noopener noreferrer" className="btn-primary">
            <Calendar size={14} /> Book a Demo
          </a>
          <a href="mailto:sales@safehyre.co.uk" className="btn-secondary">
            Contact sales
          </a>
          <SiteLink to="/plans" className="plans-compare-link">
            Compare all plan details <ArrowRight size={14} />
          </SiteLink>
        </div>
        <p className="plans-tax-note">
          All prices shown are subject to applicable taxes. Enterprise pricing is available on request.
        </p>
      </div>
    </section>
  );
}
