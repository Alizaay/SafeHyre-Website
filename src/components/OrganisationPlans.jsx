import { ArrowRight, Calendar, CheckCircle2, Sparkles } from "lucide-react";
import { CALENDLY_URL } from "../config/software.js";

/**
 * Organisation plans — copied from the SafeHyre app catalogue
 * (backend/subscriptions_v2.py DEFAULT_PLANS, backend/applicant_packs.py,
 * and SafeHyre_Pricing_Guide.pdf). Prices are GBP, billed monthly.
 * There is no separate annual price: longer commitments are contract terms
 * that lower the monthly rate.
 */
export const CONTRACT_TERMS = [
  { id: "rolling", label: "Rolling monthly", short: "Rolling", savings: 0 },
  { id: "1y", label: "1-year contract", short: "1 year", savings: 8 },
  { id: "2y", label: "2-year contract", short: "2 years", savings: 16 },
  { id: "3y", label: "3-year contract", short: "3 years", savings: 23 },
];

export const ORGANISATION_PLANS = [
  {
    id: "basic",
    name: "Basic",
    description: "Individuals and small teams getting started with SafeHyre.",
    applicants: "5 applicants / month",
    prices: { rolling: 129, "1y": 119, "2y": 109, "3y": 99 },
    features: [
      "5 applicants / month",
      "Full safer recruitment workflow",
      "AI document validation",
      "Compliance tracking & audit reporting",
      "Additional applicant packs available in-platform",
    ],
  },
  {
    id: "business",
    name: "Business",
    description: "Growing businesses with regular recruitment needs.",
    applicants: "10 applicants / month",
    popular: true,
    prices: { rolling: 258, "1y": 238, "2y": 218, "3y": 198 },
    features: [
      "10 applicants / month",
      "Everything in Basic",
      "Priority support",
      "Advanced reporting",
      "Additional applicant packs available in-platform",
    ],
  },
  {
    id: "pro",
    name: "Pro",
    description: "High-volume recruitment teams hiring regularly.",
    applicants: "15 applicants / month",
    prices: { rolling: 387, "1y": 357, "2y": 327, "3y": 297 },
    features: [
      "15 applicants / month",
      "Everything in Business",
      "Multi-site support",
      "Enhanced analytics",
      "Additional applicant packs available in-platform",
    ],
  },
  {
    id: "enterprise",
    name: "Enterprise",
    description:
      "Built around your organisation. Tailor applicant volume, users, integrations and support.",
    applicants: "Custom volume",
    contactSales: true,
    features: [
      "Custom applicant volume",
      "Tailored recruitment requirements",
      "Users, integrations and support by arrangement",
      "Contact sales@safehyre.co.uk",
    ],
  },
];

export const APPLICANT_PACKS = [
  { id: "pack_5", name: "5 applicants", prices: { rolling: 104, "1y": 96, "2y": 88, "3y": 80 } },
  { id: "pack_10", name: "10 applicants", prices: { rolling: 207, "1y": 191, "2y": 175, "3y": 159 } },
  { id: "pack_15", name: "15 applicants", prices: { rolling: 310, "1y": 286, "2y": 262, "3y": 238 } },
];

export function formatGbp(amount) {
  return `£${amount}`;
}

export function TermSelector({ term, onChange, idPrefix = "term", terms = CONTRACT_TERMS }) {
  return (
    <div className="plan-terms" role="group" aria-label="Contract term">
      {terms.map((t) => (
        <button
          key={t.id}
          type="button"
          aria-pressed={term === t.id}
          onClick={() => onChange(t.id)}
          className={`plan-terms__btn${term === t.id ? " is-active" : ""}`}
          data-testid={`${idPrefix}-${t.id}`}
        >
          {t.label}
          {Number(t.savings) > 0 && <span className="plan-terms__save">−{t.savings}%</span>}
        </button>
      ))}
    </div>
  );
}

export function PlanCards({
  term,
  compact = false,
  plans = ORGANISATION_PLANS,
  terms = CONTRACT_TERMS,
  copy = {},
  calendlyUrl = CALENDLY_URL,
  salesEmail = "sales@safehyre.co.uk",
}) {
  const termLabel = terms.find((t) => t.id === term)?.label;
  const salesHref = `mailto:${salesEmail}`;
  return (
    <div className="plan-grid">
      {plans.map((plan) => (
        <article
          key={plan.id || plan.name}
          className={`plan-card${plan.popular ? " plan-card--popular" : ""}${
            plan.contactSales ? " plan-card--enterprise" : ""
          }`}
        >
          <div className="plan-card__badge">
            {plan.popular && (
              <span className="chip chip-brand">
                <Sparkles size={12} /> {copy.popularLabel || "Most popular"}
              </span>
            )}
          </div>
          <h3 className="plan-card__name">{plan.name}</h3>
          <p className="plan-card__desc">{plan.description}</p>
          <p className="plan-card__limit">{plan.applicants}</p>
          <div className="plan-card__price">
            {plan.contactSales ? (
              <>
                <strong>{copy.contactSalesLabel || "Contact Sales"}</strong>
                <span>{copy.contactSalesNote || "Enterprise pricing on request"}</span>
              </>
            ) : (
              <>
                <strong>
                  {formatGbp(plan.prices?.[term] ?? "")}
                  <small> {copy.priceSuffix || "/ month"}</small>
                </strong>
                <span>{termLabel}</span>
              </>
            )}
          </div>
          <ul className="plan-card__features">
            {(plan.features || []).map((feature) => (
              <li key={feature}>
                <CheckCircle2 size={15} />
                <span>{feature}</span>
              </li>
            ))}
          </ul>
          <div className="plan-card__cta">
            {plan.contactSales ? (
              <a href={salesHref} className="btn-secondary">
                {copy.contactSalesCta || "Contact sales"} <ArrowRight size={14} />
              </a>
            ) : (
              <a
                href={calendlyUrl}
                target="_blank"
                rel="noopener noreferrer"
                className={plan.popular ? "btn-primary" : "btn-secondary"}
              >
                <Calendar size={14} /> {copy.bookDemoLabel || "Book a Demo"}
              </a>
            )}
          </div>
          {compact ? null : (
            <p className="plan-card__note">
              {plan.contactSales
                ? copy.enterpriseNote || "Tailored applicant volume, users, integrations and support."
                : copy.billedNote || "Billed monthly. Organisation accounts are set up in the SafeHyre software."}
            </p>
          )}
        </article>
      ))}
    </div>
  );
}
