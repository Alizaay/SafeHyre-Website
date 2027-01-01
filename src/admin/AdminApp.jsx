import { useEffect, useMemo, useRef, useState } from "react";
import {
  BookOpen,
  CircleHelp,
  FileText,
  HelpCircle,
  Home,
  LayoutDashboard,
  LogOut,
  Mail,
  Menu,
  MessageSquareQuote,
  Newspaper,
  Users,
  Eye,
  EyeOff,
  LogIn,
} from "lucide-react";
import { DEFAULT_CONTENT, PAGE_DEFAULT_KEYS } from "../content/defaults.js";
import { migrateContentMedia } from "../content/media.js";
import { clone } from "../content/merge.js";
import { normalizeContent } from "../content/normalize.js";
import { useRouter } from "../site/router.jsx";
import { FieldList } from "./Fields.jsx";
import { slugify } from "./paths.js";
import { ADMIN_PAGES, PLAN_CATALOGUE_SECTIONS } from "./schema.js";
import "./admin.css";

const PAGE_KEY = {
  home: "home",
  software: "software",
  plans: "plansPage",
  team: "team",
  blog: "blog",
  testimonials: "testimonials",
  faq: "faq",
  contact: "contact",
};

const PAGE_ICONS = {
  home: Home,
  software: FileText,
  plans: BookOpen,
  team: Users,
  blog: Newspaper,
  testimonials: MessageSquareQuote,
  faq: CircleHelp,
  contact: Mail,
};

export default function AdminApp() {
  const { path, navigate } = useRouter();
  const [session, setSession] = useState({ loading: true, signedIn: false, authConfigured: false, storage: "" });
  const [content, setContent] = useState(() => clone(DEFAULT_CONTENT));
  const [saved, setSaved] = useState(() => clone(DEFAULT_CONTENT));
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const savingRef = useRef(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const pageId = path === "/admin" ? "" : path.replace("/admin/", "");
  const page = ADMIN_PAGES.find((item) => item.id === pageId);
  const dirty = useMemo(() => JSON.stringify(content) !== JSON.stringify(saved), [content, saved]);

  useEffect(() => {
    document.title = "Website Admin — SafeHyre";
    let robots = document.querySelector('meta[name="robots"]');
    if (!robots) {
      robots = document.createElement("meta");
      robots.setAttribute("name", "robots");
      document.head.appendChild(robots);
    }
    robots.setAttribute("content", "noindex, nofollow");
  }, []);

  useEffect(() => {
    fetch("/api/session", { credentials: "same-origin" })
      .then((response) => response.json())
      .then((data) => setSession({ loading: false, ...data }))
      .catch(() => setSession({ loading: false, signedIn: false, authConfigured: false, storage: "" }));
  }, []);

  useEffect(() => {
    if (!session.signedIn) return;
    fetch("/api/content", { credentials: "same-origin" })
      .then((response) => (response.ok ? response.json() : null))
      .then((data) => {
        const next = normalizeContent(data?.content);
        setContent(next);
        setSaved(clone(next));
      })
      .catch(() => {
        setContent(clone(DEFAULT_CONTENT));
        setSaved(clone(DEFAULT_CONTENT));
      });
  }, [session.signedIn]);

  useEffect(() => {
    const onLeave = (event) => {
      if (!dirty) return;
      event.preventDefault();
      event.returnValue = "";
    };
    window.addEventListener("beforeunload", onLeave);
    return () => window.removeEventListener("beforeunload", onLeave);
  }, [dirty]);

  const go = (to) => {
    if (dirty && !window.confirm("You have unsaved changes. Leave this page without saving?")) return;
    setMenuOpen(false);
    navigate(to);
  };

  if (session.loading) {
    return (
      <div className="admin-app admin-login">
        <p className="admin-muted">Checking sign-in…</p>
      </div>
    );
  }

  if (!session.signedIn) {
    return <LoginScreen session={session} onSignedIn={() => setSession((prev) => ({ ...prev, signedIn: true }))} />;
  }

  const title = page ? page.label : "Overview";
  const subtitle = page
    ? page.description
    : "Edit the public marketing website. This is separate from the SafeHyre software dashboard.";

  return (
    <div className={`admin-app${menuOpen ? " is-menu-open" : ""}`}>
      {menuOpen ? <button type="button" className="admin-backdrop" aria-label="Close menu" onClick={() => setMenuOpen(false)} /> : null}
      <aside className="admin-sidebar">
        <div className="admin-sidebar__brand">
          <a href="/" className="admin-logo-chip" aria-label="SafeHyre home">
            <img src="/brand/safehyre-logo.png" alt="SafeHyre" />
          </a>
        </div>
        <div className="admin-sidebar__body">
          <div className="admin-sidebar__label">Menu</div>
          <nav className="admin-nav" aria-label="Website Admin pages">
            <button type="button" className={`admin-nav__link${!pageId ? " is-active" : ""}`} onClick={() => go("/admin")}>
              <LayoutDashboard size={16} />
              <span>Overview</span>
            </button>
            <div className="admin-nav__section">Website pages</div>
            {ADMIN_PAGES.map((item) => {
              const Icon = PAGE_ICONS[item.id] || FileText;
              return (
                <button
                  key={item.id}
                  type="button"
                  className={`admin-nav__link${pageId === item.id ? " is-active" : ""}`}
                  onClick={() => go(`/admin/${item.id}`)}
                >
                  <Icon size={16} />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>
          <div className="admin-sidebar__user">
            <div className="admin-sidebar__name">Website Admin</div>
            <div className="admin-sidebar__meta">Marketing website only</div>
            <button
              type="button"
              className="admin-nav__link"
              onClick={async () => {
                if (dirty && !window.confirm("You have unsaved changes. Sign out without saving?")) return;
                await fetch("/api/logout", { method: "POST", credentials: "same-origin" });
                setSession((prev) => ({ ...prev, signedIn: false }));
              }}
            >
              <LogOut size={16} /> Sign out
            </button>
          </div>
        </div>
      </aside>

      <main className="admin-main">
        <header className="admin-top">
          <div className="admin-top__title">
            <button type="button" className="admin-menu-btn" aria-label="Open menu" onClick={() => setMenuOpen(true)}>
              <Menu size={18} />
            </button>
            <div>
              <h1>{title}</h1>
              <p>{subtitle}</p>
            </div>
          </div>
          <div className="admin-top__actions">
            {page ? (
              <>
                <a className="admin-btn admin-btn--ghost" href={page.path} target="_blank" rel="noreferrer">
                  View page
                </a>
                <button
                  type="button"
                  className="admin-btn admin-btn--ghost"
                  onClick={() => {
                    if (!window.confirm(`Reset ${page.label} to the original website content?`)) return;
                    const key = PAGE_KEY[page.id] || PAGE_DEFAULT_KEYS[page.id];
                    let next = { ...content, [key]: clone(DEFAULT_CONTENT[key]) };
                    if (page.sharedPlans) next = { ...next, plans: clone(DEFAULT_CONTENT.plans) };
                    setContent(normalizeContent(next));
                    setNotice("This page was reset in the editor. Save to publish the original content.");
                  }}
                >
                  Reset page
                </button>
                <button
                  type="button"
                  className="admin-btn"
                  disabled={saving}
                  onClick={async () => {
                    if (savingRef.current) return;
                    setError("");
                    setNotice("");
                    const next = prepareContent(normalizeContent(content));
                    const blank = blankRequiredField(page, next);
                    if (blank) {
                      setError(blank);
                      return;
                    }
                    savingRef.current = true;
                    setSaving(true);
                    try {
                      const response = await fetch("/api/content", {
                        method: "PUT",
                        credentials: "same-origin",
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify({ content: next }),
                      });
                      const payload = await response.json().catch(() => ({}));
                      if (!response.ok) {
                        setError(payload.error || "The changes could not be saved.");
                        return;
                      }
                      setContent(next);
                      setSaved(clone(next));
                      setNotice("Saved. Visitors will see these changes after they reload the website.");
                    } catch {
                      setError("The changes could not be saved.");
                    } finally {
                      savingRef.current = false;
                      setSaving(false);
                    }
                  }}
                >
                  {saving ? "Saving…" : "Save"}
                </button>
              </>
            ) : (
              <a className="admin-btn admin-btn--ghost" href="/" target="_blank" rel="noreferrer">
                View website
              </a>
            )}
          </div>
        </header>

        <div className="admin-content">
          {session.storage === "unconfigured" ? (
            <p className="admin-banner">Saving is unavailable until storage is configured. The public site still shows the default content.</p>
          ) : null}
          {notice ? <p className="admin-banner admin-banner--ok">{notice}</p> : null}
          {error ? <p className="admin-banner admin-banner--bad">{error}</p> : null}
          {dirty ? <p className="admin-banner">Unsaved changes</p> : null}

          {!page ? (
            <Dashboard content={content} onOpen={go} />
          ) : (
            <Editor page={page} content={content} onChange={setContent} />
          )}
        </div>
      </main>
    </div>
  );
}

function Dashboard({ content, onOpen }) {
  const counts = [
    { label: "Editable sections", value: ADMIN_PAGES.length, icon: Home },
    { label: "Organisation plans", value: content.plans?.items?.length || 0, icon: BookOpen },
    { label: "Software screenshots", value: content.software?.shots?.length || 0, icon: FileText },
    { label: "Team cards", value: content.team?.members?.length || 0, icon: Users },
    { label: "Blog posts", value: content.blog?.posts?.length || 0, icon: Newspaper },
    { label: "Example situations", value: content.testimonials?.items?.length || 0, icon: MessageSquareQuote },
    { label: "FAQ answers", value: content.faq?.items?.length || 0, icon: HelpCircle },
    { label: "Contact cards", value: content.contact?.cards?.length || 0, icon: Mail },
  ];

  return (
    <div className="admin-overview">
      <section className="admin-kpis">
        {counts.map((item) => (
          <article key={item.label} className="admin-kpi">
            <div className="admin-kpi__top">
              <p>{item.label}</p>
              <item.icon size={16} />
            </div>
            <strong>{item.value}</strong>
          </article>
        ))}
      </section>
      <section className="admin-section">
        <h2>Choose a page to edit</h2>
        <p className="admin-muted">
          Counts above come from the current website content. Plan edits change only what this marketing website displays.
        </p>
        <div className="admin-grid">
          {ADMIN_PAGES.map((item) => (
            <button key={item.id} type="button" className="admin-tile" onClick={() => onOpen(`/admin/${item.id}`)}>
              <strong>{item.label}</strong>
              <span>{item.description}</span>
            </button>
          ))}
        </div>
      </section>
    </div>
  );
}

function Editor({ page, content, onChange }) {
  const key = PAGE_KEY[page.id];
  const pageData = content[key];

  return (
    <div>
      {page.sharedPlans
        ? PLAN_CATALOGUE_SECTIONS.map((section) => (
            <section className="admin-section" key={section.title}>
              <h3>{section.title}</h3>
              {section.note ? <p className="admin-muted">{section.note}</p> : null}
              <FieldList data={content.plans} fields={section.fields} onChange={(plans) => onChange({ ...content, plans })} />
            </section>
          ))
        : null}

      {page.sections.map((section) => (
        <section className="admin-section" key={section.title}>
          <h3>{section.title}</h3>
          {section.note ? <p className="admin-muted">{section.note}</p> : null}
          <FieldList
            data={pageData}
            fields={section.fields}
            onChange={(nextPage) => onChange({ ...content, [key]: nextPage })}
          />
        </section>
      ))}
    </div>
  );
}

function LoginScreen({ session, onSignedIn }) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [visible, setVisible] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  return (
    <div className="admin-app admin-login">
      <div className="admin-login__brand">
        <a href="/" className="admin-logo-chip" aria-label="SafeHyre home">
          <img src="/brand/safehyre-logo.png" alt="SafeHyre" />
        </a>
        <div>
          <span className="admin-login__chip">Website Admin · Marketing website</span>
          <h2>Edit the public SafeHyre website.</h2>
          <p>This sign-in is only for website content. It is not the SafeHyre software dashboard, and it is not organisation login.</p>
        </div>
        <p className="admin-login__copy">© {new Date().getFullYear()} SafeHyre</p>
      </div>

      <div className="admin-login__panel">
        <form
          className="admin-login__card"
          onSubmit={async (event) => {
            event.preventDefault();
            setBusy(true);
            setError("");
            try {
              const response = await fetch("/api/login", {
                method: "POST",
                credentials: "same-origin",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ username, password }),
              });
              const payload = await response.json().catch(() => ({}));
              if (!response.ok) {
                setError(payload.error || "Sign-in failed.");
                return;
              }
              onSignedIn();
            } catch {
              setError("Sign-in failed.");
            } finally {
              setBusy(false);
            }
          }}
        >
          <a href="/" className="admin-login__mobile-logo" aria-label="SafeHyre home">
            <img src="/brand/safehyre-logo.png" alt="SafeHyre" />
          </a>
          <h1>Sign in</h1>
          <p className="admin-muted">Website Admin. Only the configured website admin can sign in. There is no registration.</p>
          {!session.authConfigured ? (
            <p className="admin-banner">Admin sign-in is not configured yet. Set the admin environment variables, then reload.</p>
          ) : null}
          <label className="admin-field">
            <span>Username</span>
            <input value={username} onChange={(event) => setUsername(event.target.value)} autoComplete="username" />
          </label>
          <label className="admin-field">
            <span>Password</span>
            <span className="admin-password">
              <input
                type={visible ? "text" : "password"}
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                autoComplete="current-password"
              />
              <button type="button" onClick={() => setVisible((value) => !value)} aria-label={visible ? "Hide password" : "Show password"}>
                {visible ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </span>
          </label>
          {error ? <p className="admin-banner admin-banner--bad">{error}</p> : null}
          <button className="admin-btn admin-btn--block" type="submit" disabled={busy || !session.authConfigured}>
            <LogIn size={16} /> {busy ? "Signing in…" : "Sign in"}
          </button>
        </form>
      </div>
    </div>
  );
}

function blankRequiredField(page, content) {
  const checks = {
    home: content.home?.intro?.heading,
    plans: content.plansPage?.heading,
    software: content.software?.heading,
    team: content.team?.heading,
    blog: content.blog?.heading,
    testimonials: content.testimonials?.heading,
    faq: content.faq?.heading,
    contact: content.contact?.heading,
  };
  if (!String(checks[page.id] || "").trim()) return "Add a heading before saving this page.";
  return "";
}

function prepareContent(content) {
  const next = clone(content);
  next.blog.posts = (next.blog.posts || []).map((post, index) => {
    const slug = slugify(post.slug || post.title) || `article-${index + 1}`;
    return { ...post, slug };
  });
  next.plans.items = (next.plans.items || []).map((plan, index) => ({
    ...plan,
    id: slugify(plan.id || plan.name) || `plan-${index + 1}`,
    prices: plan.contactSales ? plan.prices : plan.prices || {},
  }));
  next.plans.terms = (next.plans.terms || []).map((term, index) => ({
    ...term,
    id: slugify(term.id || term.label) || `term-${index + 1}`,
    savings: Number(term.savings) || 0,
  }));
  next.plans.packs = (next.plans.packs || []).map((pack, index) => ({
    ...pack,
    id: slugify(pack.id || pack.name) || `pack-${index + 1}`,
  }));
  return migrateContentMedia(next, DEFAULT_CONTENT);
}
