/**
 * SafeHyre software links.
 * Point VITE_SOFTWARE_URL in .env to your local or production SafeHyre app.
 */
const DEFAULT_SOFTWARE_URL = "http://localhost:3000";
const DEFAULT_CALENDLY_URL = "https://calendly.com/safehyre";

export const SOFTWARE_BASE_URL = (
  import.meta.env.VITE_SOFTWARE_URL || DEFAULT_SOFTWARE_URL
)
  .trim()
  .replace(/\/+$/, "");

export const CALENDLY_URL = (
  import.meta.env.VITE_CALENDLY_URL || DEFAULT_CALENDLY_URL
).trim();

/** Build a full URL into the SafeHyre software app. */
export function softwareUrl(path = "/") {
  const clean = path.startsWith("/") ? path : `/${path}`;
  return `${SOFTWARE_BASE_URL}${clean}`;
}

/** Exact SafeHyre software routes linked from the landing website. */
export const SOFTWARE_ROUTES = {
  login: softwareUrl("/login"),
  registerOrg: softwareUrl("/register-org"),
  joinPool: softwareUrl("/join"),
  dashboard: softwareUrl("/dash"),
  privacy: softwareUrl("/legal/privacy"),
  terms: softwareUrl("/legal/terms"),
};
