import { useEffect, useMemo, useState } from "react";
import { DEFAULT_CONTENT, PAGE_DEFAULT_KEYS } from "../content/defaults.js";
import { mergeContent, clone } from "../content/merge.js";
import { useRouter } from "../site/router.jsx";
import { FieldList } from "./Fields.jsx";
import { slugify } from "./paths.js";
import { ADMIN_PAGES, PLAN_CATALOGUE_SECTIONS } from "./schema.js";
import "./admin.css";

const PAGE_KEY = {
  site: "site",
  home: "home",
  software: "software",
  howItWorks: "howItWorks",
  roles: "roles",
  sectors: "sectors",
  plans: "plansPage",
  team: "team",
  blog: "blog",
  testimonials: "testimonials",
  faq: "faq",
  contact: "contact",
};

export default function AdminApp() {
  const { path, navigate } = useRouter();
  const [session, setSession] = useState({ loading: true, signedIn: false, authConfigured: false, storage: "" });
  const [content, setContent] = useState(() => clone(DEFAULT_CONTENT));
  const [saved, setSaved] = useState(() => clone(DEFAULT_CONTENT));
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");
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
        const next = mergeContent(DEFAULT_CONTENT, data?.content);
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
    navigate(to);
  };

  if (session.loading) {
    return (
      <div className="admin-app">
        <p className="admin-wrap">Checking sign-in…</p>
      </div>
    );
  }

  if (!session.signedIn) {
    return <LoginScreen session={session} onSignedIn={() => setSession((prev) => ({ ...prev, signedIn: true }))} />;
  }

  return (
    <div className="admin-app">
      <header className="admin-top">
        <div>
          <p className="admin-kicker">SafeHyre website</p>
          <h1>Website Admin</h1>
        </div>
        <div className="admin-top__actions">
          <a className="admin-btn admin-btn--ghost" href="/" target="_blank" rel="noreferrer">
            View website
          </a>
          <button
            type="button"
            className="admin-btn admin-btn--ghost"
            onClick={async () => {
              await fetch("/api/logout", { method: "POST", credentials: "same-origin" });
              setSession((prev) => ({ ...prev, signedIn: false }));
            }}
          >
            Sign out
          </button>
        </div>
      </header>

      <div className="admin-shell">
        <nav className="admin-nav" aria-label="Admin pages">
          {ADMIN_PAGES.map((item) => (
            <button
              key={item.id}
              type="button"
              className={`admin-nav__link${pageId === item.id ? " is-active" : ""}`}
              onClick={() => go(`/admin/${item.id}`)}
            >
              {item.label}
            </button>
          ))}
        </nav>

        <main className="admin-main">
          {session.storage === "unconfigured" ? (
            <p className="admin-banner">Saving is unavailable until storage is configured. The public site still shows the default content.</p>
          ) : null}
          {notice ? <p className="admin-banner admin-banner--ok">{notice}</p> : null}
          {error ? <p className="admin-banner admin-banner--bad">{error}</p> : null}

          {!page ? (
            <Dashboard onOpen={go} />
          ) : (
            <Editor
              page={page}
              content={content}
              dirty={dirty}
              onChange={setContent}
              onSave={async () => {
                setError("");
                setNotice("");
                const next = prepareContent(content);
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
                }
              }}
              onReset={() => {
                if (!window.confirm(`Reset ${page.label} to the original website content?`)) return;
                const key = PAGE_KEY[page.id] || PAGE_DEFAULT_KEYS[page.id];
                let next = { ...content, [key]: clone(DEFAULT_CONTENT[key]) };
                if (page.sharedPlans) next = { ...next, plans: clone(DEFAULT_CONTENT.plans) };
                setContent(next);
                setNotice("This page was reset in the editor. Save to publish the original content.");
              }}
            />
          )}
        </main>
      </div>
    </div>
  );
}

function Dashboard({ onOpen }) {
  return (
    <div>
      <h2>Choose a page to edit</h2>
      <p className="admin-muted">
        This Website Admin edits the public marketing website only. It has its own sign-in and storage.
        It is separate from the SafeHyre software admin dashboard, and it does not use software accounts.
      </p>
      <div className="admin-grid">
        {ADMIN_PAGES.map((item) => (
          <button key={item.id} type="button" className="admin-tile" onClick={() => onOpen(`/admin/${item.id}`)}>
            <strong>{item.label}</strong>
            <span>{item.description}</span>
          </button>
        ))}
      </div>
    </div>
  );
}

function Editor({ page, content, dirty, onChange, onSave, onReset }) {
  const key = PAGE_KEY[page.id];
  const pageData = content[key];

  return (
    <div>
      <div className="admin-editor__bar">
        <div>
          <h2>{page.label}</h2>
          <p className="admin-muted">{dirty ? "Unsaved changes" : "All changes saved"}</p>
          {page.sharedPlans ? (
            <p className="admin-muted">
              Plan edits here change only the marketing website. They do not change SafeHyre software billing or plans.
            </p>
          ) : null}
        </div>
        <div className="admin-top__actions">
          <a className="admin-btn admin-btn--ghost" href={page.path} target="_blank" rel="noreferrer">
            View page
          </a>
          <button type="button" className="admin-btn admin-btn--ghost" onClick={onReset}>
            Reset page
          </button>
          <button type="button" className="admin-btn" onClick={onSave}>
            Save
          </button>
        </div>
      </div>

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
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  return (
    <div className="admin-app admin-login">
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
        <p className="admin-kicker">SafeHyre website</p>
        <h1>Website Admin</h1>
        <p className="admin-muted">
          Sign in to edit this marketing website. This is not the SafeHyre software admin dashboard,
          and it is not organisation login.
        </p>
        {!session.authConfigured ? (
          <p className="admin-banner">Admin sign-in is not configured yet. Set the admin environment variables, then reload.</p>
        ) : null}
        <p className="admin-muted">There is no registration. Only the configured website admin can sign in.</p>
        <label className="admin-field">
          <span>Username</span>
          <input value={username} onChange={(event) => setUsername(event.target.value)} autoComplete="username" />
        </label>
        <label className="admin-field">
          <span>Password</span>
          <input type="password" value={password} onChange={(event) => setPassword(event.target.value)} autoComplete="current-password" />
        </label>
        {error ? <p className="admin-banner admin-banner--bad">{error}</p> : null}
        <button className="admin-btn" type="submit" disabled={busy || !session.authConfigured}>
          {busy ? "Signing in…" : "Sign in"}
        </button>
      </form>
    </div>
  );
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
  return next;
}
