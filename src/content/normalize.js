import { DEFAULT_CONTENT } from "./defaults.js";
import { migrateContentMedia } from "./media.js";
import { clone, mergeContent } from "./merge.js";

const TECHNICAL_FIELDS = [
  "title",
  "kicker",
  "defines",
  "belongs",
  "notOnPage",
  "articleDefines",
  "readLabel",
  "backLabel",
  "exampleLabel",
  "holdsLabel",
  "shotChrome",
  "shotLabel",
  "shotsKicker",
  "placesHeading",
  "closeTitle",
  "closeText",
];

function restoreTechnical(target, defaults) {
  if (!target || !defaults) return target;
  for (const field of TECHNICAL_FIELDS) {
    if (defaults[field] !== undefined) target[field] = clone(defaults[field]);
  }
  return target;
}

export function normalizeContent(saved) {
  const merged = mergeContent(DEFAULT_CONTENT, saved || {});
  const contactCalendly = merged.contact?.calendlyUrl || merged.site?.calendlyUrl || "";
  const salesEmail = merged.contact?.salesEmail || merged.site?.salesEmail || DEFAULT_CONTENT.site.salesEmail;
  const supportEmail = merged.contact?.supportEmail || merged.site?.supportEmail || DEFAULT_CONTENT.site.supportEmail;

  merged.site = {
    ...clone(DEFAULT_CONTENT.site),
    calendlyUrl: contactCalendly,
    salesEmail,
    supportEmail,
  };
  merged.howItWorks = clone(DEFAULT_CONTENT.howItWorks);
  merged.roles = clone(DEFAULT_CONTENT.roles);
  merged.sectors = clone(DEFAULT_CONTENT.sectors);
  merged.notFound = clone(DEFAULT_CONTENT.notFound);

  merged.home.title = DEFAULT_CONTENT.home.title;
  merged.home.intro = {
    ...merged.home.intro,
    kicker: DEFAULT_CONTENT.home.intro.kicker,
    secondaryCta: DEFAULT_CONTENT.home.intro.secondaryCta,
    secondaryHref: DEFAULT_CONTENT.home.intro.secondaryHref,
  };

  for (const key of ["software", "plansPage", "team", "blog", "testimonials", "faq", "contact"]) {
    restoreTechnical(merged[key], DEFAULT_CONTENT[key]);
  }

  merged.contact.calendlyUrl = contactCalendly;
  merged.contact.salesEmail = salesEmail;
  merged.contact.supportEmail = supportEmail;
  merged.testimonials.exampleLabel = DEFAULT_CONTENT.testimonials.exampleLabel;
  return migrateContentMedia(merged, DEFAULT_CONTENT);
}
