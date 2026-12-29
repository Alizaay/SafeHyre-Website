import { useEffect, useState } from "react";
import {
  ArrowRight,
  BookOpen,
  Building2,
  Calendar,
  CheckCircle2,
  ClipboardCheck,
  FileCheck2,
  GraduationCap,
  HeartHandshake,
  Mail,
  ShieldCheck,
  UserCheck,
  Users,
} from "lucide-react";
import { CALENDLY_URL, SOFTWARE_ROUTES } from "../config/software.js";
import {
  APPLICANT_PACKS,
  CONTRACT_TERMS,
  ORGANISATION_PLANS,
  PlanCards,
  TermSelector,
  formatGbp,
} from "../components/OrganisationPlans.jsx";
import { SiteLink, useRouter } from "./router.jsx";

const POSTS = [
  {
    slug: "what-safehyre-is",
    image: "/images/blog/what-safehyre-is.webp",
    imageAlt: "A tidy desk with a navy folder, recruitment documents, and a laptop",
    title: "What SafeHyre is, in plain language",
    date: "4 March 2026",
    read: "5 min read",
    summary:
      "SafeHyre is the software a care organisation uses to recruit someone, keep their training record, and show an inspector the evidence.",
    sections: [
      {
        heading: "One sentence",
        paragraphs: [
          "SafeHyre is a workspace for UK regulated care providers. It holds the recruitment file, the staff record, and the training record for the people who work in the service.",
          "This public website explains that software. Organisation login and organisation registration are not on this website. They belong to the separate admin dashboard, which will be connected later.",
        ],
      },
      {
        heading: "What sits inside the software",
        paragraphs: [
          "An applicant completes a structured safer-recruitment application: personal details, qualifications, five years of addresses, five years of employment, declarations, identity, DBS details, Right to Work, and certificates.",
          "HR reviews that file, chases references, and records what was checked. A manager records Ready to Hire when the file is complete. After that, the person can become a staff record with a training matrix.",
        ],
      },
      {
        heading: "What SafeHyre does not do",
        paragraphs: [
          "SafeHyre does not decide that someone is suitable to work with children or adults. It shows what is present, what is missing, and who signed the file off. The registered provider remains responsible for the decision.",
        ],
      },
    ],
  },
  {
    slug: "application-to-ready-to-hire",
    image: "/images/blog/application-to-ready-to-hire.webp",
    imageAlt: "Hands completing an application form on a clipboard beside an ID badge",
    title: "From application to Ready to Hire",
    date: "18 March 2026",
    read: "6 min read",
    summary:
      "The path a candidate takes in SafeHyre, and the record each step leaves behind.",
    sections: [
      {
        heading: "The invitation starts the file",
        paragraphs: [
          "A care organisation invites a candidate. The candidate does not create the organisation. They open the application the organisation sent and complete it from any device.",
        ],
      },
      {
        heading: "The application is the evidence",
        paragraphs: [
          "Each part of the form has a job. Address history shows where the person has lived. Employment history shows where they have worked, including gaps. References ask previous employers to confirm that history. DBS and Right to Work capture the checks the service must hold.",
          "If a date, document, or reference is missing, SafeHyre marks it for HR. The mark is a prompt. HR still checks the file.",
        ],
      },
      {
        heading: "Ready to Hire is a recorded decision",
        paragraphs: [
          "Ready to Hire means HR and a manager have confirmed the checks they require are complete. The software stores who confirmed it and when. It does not replace the manager's judgement, and it does not replace the regulator.",
        ],
      },
    ],
  },
  {
    slug: "training-matrix-and-inspections",
    image: "/images/blog/training-matrix-and-inspections.webp",
    imageAlt: "Care staff in a training session with a trainer beside a flip chart",
    title: "Why the training matrix lives with the recruitment file",
    date: "2 April 2026",
    read: "5 min read",
    summary:
      "Recruitment evidence and training evidence answer different questions. Inspectors often ask for both.",
    sections: [
      {
        heading: "Two questions, one person",
        paragraphs: [
          "Recruitment asks: was this person safely recruited before they started? Training asks: are the courses and certificates for this person in date now?",
          "SafeHyre keeps both against the same person, so a manager does not rebuild the story from a spreadsheet and a folder.",
        ],
      },
      {
        heading: "What the training matrix shows",
        paragraphs: [
          "The matrix lists the courses the organisation requires, the certificate on file, the date it expires, and whether HR has accepted a certificate the person uploaded.",
          "An employee sees their own assignments. HR sees the service. An inspection view brings the recruitment file and the training record together.",
        ],
      },
    ],
  },
];

const SOFTWARE_PARTS = [
  {
    icon: FileCheck2,
    term: "Safer recruitment application",
    means: "The form a candidate completes before they can be considered for work.",
    holds: "Personal details, qualifications, five-year address history, five-year employment history, declarations, identity, DBS details, Right to Work, and uploaded certificates.",
  },
  {
    icon: Mail,
    term: "References",
    means: "The record of who was asked about the candidate, what came back, and any verbal check HR wrote down.",
    holds: "Referee requests, returned references, chases, and the note HR makes when a reference is taken by phone.",
  },
  {
    icon: ClipboardCheck,
    term: "HR review and Ready to Hire",
    means: "The point where people, not the software, confirm the file is complete enough to hire.",
    holds: "Check results, gaps still open, HR sign-off, manager sign-off, and the date Ready to Hire was recorded.",
  },
  {
    icon: GraduationCap,
    term: "Staff record and training matrix",
    means: "The ongoing record after someone is hired: who they are, and which training is in date.",
    holds: "Staff details, required courses, certificates, expiry dates, and HR approval of a certificate the employee uploaded.",
  },
  {
    icon: ShieldCheck,
    term: "Inspection evidence",
    means: "The pack you can open when an inspector asks how a person was recruited and how their training is kept.",
    holds: "The application, documents, references, sign-offs, audit history, and training record for that person.",
  },
  {
    icon: Users,
    term: "Candidate sharing pool",
    means: "A way for services in the same group to see a candidate who already has a file, instead of starting again.",
    holds: "The candidate's existing checks, shared only with the services the organisation allows.",
  },
];

const ROLES = [
  {
    icon: Building2,
    role: "Company Admin",
    definition: "The person who sets up the organisation inside SafeHyre and can see the whole service.",
    does: [
      "Sets organisation details, who is on the team, and what each person is allowed to do.",
      "Sets the training catalogue and watches recruitment and training across the organisation.",
      "Sees Ready to Hire and the records an inspection may ask for.",
    ],
    note: "Organisation login for this role will open from the separate admin dashboard. It is not a page on this website.",
  },
  {
    icon: ClipboardCheck,
    role: "HR team",
    definition: "The people who check the file before a manager confirms someone can be hired.",
    does: [
      "Reviews the application, identity, DBS, Right to Work, qualifications, and references.",
      "Accepts or queries training certificates.",
      "Turns an approved candidate into a staff record and exports the evidence pack.",
    ],
    note: "HR signs in on the software, not on this marketing website.",
  },
  {
    icon: FileCheck2,
    role: "Applicant",
    definition: "The person applying for work. They join from an invitation sent by the organisation.",
    does: [
      "Completes the application on a phone or computer.",
      "Uploads identity, qualifications, and training certificates.",
      "Sees what is still missing, including references.",
    ],
    note: "An applicant does not register an organisation.",
    href: SOFTWARE_ROUTES.login,
    cta: "Applicant sign in",
  },
  {
    icon: UserCheck,
    role: "Employee",
    definition: "A person who already works in the service and uses SafeHyre for their own training.",
    does: [
      "Sees the courses assigned to them and the dates they are due.",
      "Uploads a new or previous certificate for HR to accept.",
      "Sees whether their own record is in date.",
    ],
    note: "Employee sign-in opens the software workspace for that person.",
    href: SOFTWARE_ROUTES.login,
    cta: "Employee sign in",
  },
];

const SECTORS = [
  {
    name: "Children's homes",
    status: "Ready now",
    definition: "Residential care for children in England, inspected against the Children's Homes Regulations.",
    use: "SafeHyre holds Schedule 2 safer-recruitment evidence: application, history, references, DBS, identity, and the sign-off before a person starts.",
  },
  {
    name: "Domiciliary care",
    status: "Ready now",
    definition: "Care delivered in a person's home by a regulated provider.",
    use: "SafeHyre holds safer-recruitment best practice for home-care staff, plus the training matrix for courses that must stay in date.",
  },
  {
    name: "Supported living",
    status: "Same workspace",
    definition: "Support for people living in their own home or a shared home, with staff who need a clear recruitment and training file.",
    use: "Providers use the same application, reference, sign-off, and training records. A separate regulatory pack is not claimed for this sector yet.",
  },
  {
    name: "Residential care",
    status: "Same workspace",
    definition: "Care homes where staff files and training records are part of inspection preparation.",
    use: "The recruitment file and training matrix are available. Sector-specific forms are added as the software grows.",
  },
  {
    name: "Nursing",
    status: "Same workspace",
    definition: "Nursing services that still need a complete recruitment trail and a live training record.",
    use: "SafeHyre stores the checks and certificates the service uploads. It does not replace a professional register check carried out by the provider.",
  },
  {
    name: "Mental health services",
    status: "Same workspace",
    definition: "Services supporting people with mental health needs, where staff suitability and training must be evidenced.",
    use: "Use the same safer-recruitment and training workspace. Confirm the checks your own regulator expects before you rely on a file.",
  },
  {
    name: "Community care",
    status: "Same workspace",
    definition: "Care and support delivered in the community rather than in one building.",
    use: "Recruitment, references, Ready to Hire, and the training matrix work the same way across community teams.",
  },
  {
    name: "Social work teams",
    status: "Same workspace",
    definition: "Teams employing or contracting social workers who need a documented recruitment file.",
    use: "SafeHyre can hold the application and evidence the team uploads. Professional registration remains the provider's check.",
  },
];

const TEAM = [
  {
    icon: ShieldCheck,
    name: "Safer recruitment",
    image: "/images/team/safer-recruitment.webp",
    imageAlt: "A safer recruitment team reviewing checklists and documents together",
    definition: "The people who turn inspection expectations into fields, checks, and evidence packs inside the software.",
    does: "They make sure a children's home can see Schedule 2 items in the file, and that a domiciliary provider can follow one recruitment path for every hire.",
  },
  {
    icon: BookOpen,
    name: "Product",
    image: "/images/team/product.webp",
    imageAlt: "A product team discussing screen flows drawn on a whiteboard",
    definition: "The people who decide what each role sees, and keep the screens in everyday language.",
    does: "An applicant sees their application. HR sees the checks. A company admin sees the organisation. An employee sees their own training.",
  },
  {
    icon: HeartHandshake,
    name: "Customer support",
    image: "/images/team/customer-support.webp",
    imageAlt: "Two customer support specialists with headsets helping from a shared laptop",
    definition: "The people a provider talks to before and after they use SafeHyre.",
    does: "Sales conversations and demos go to sales@safehyre.co.uk. Questions about a workspace go to support@safehyre.co.uk.",
  },
];

const EXAMPLES = [
  {
    role: "Registered Manager, children's home",
    image: "/images/testimonials/registered-manager.webp",
    imageAlt: "Illustrative portrait of a registered manager holding a tablet in an office",
    situation: "An inspector asks for the recruitment file of someone who started last month.",
    outcome:
      "The manager opens that person's SafeHyre record: application, five-year histories, references, DBS, Right to Work, and the Ready to Hire sign-off, with the date and the name of the person who confirmed it.",
  },
  {
    role: "HR lead, domiciliary care",
    image: "/images/testimonials/hr-lead.webp",
    imageAlt: "Illustrative portrait of an HR lead at a desk with a laptop and folders",
    situation: "References are sitting in inboxes and the training spreadsheet is out of date.",
    outcome:
      "HR sends reference requests from the candidate's file and sees which ones are still outstanding. After Ready to Hire, the same person appears on the training matrix with the certificates HR has accepted.",
  },
  {
    role: "Responsible Individual, supported living",
    image: "/images/testimonials/responsible-individual.webp",
    imageAlt: "Illustrative portrait of a provider lead in a bright communal lounge",
    situation: "Two services in the group want to consider the same candidate.",
    outcome:
      "The candidate sharing pool lets the second service see the checks already held, instead of asking the candidate to build a second file from scratch.",
  },
];

const FAQS = [
  {
    q: "What is SafeHyre?",
    a: "SafeHyre is software for UK regulated care providers. It keeps safer recruitment, staff records, and the training matrix in one workspace, so a service can show how a person was hired and whether their training is in date.",
  },
  {
    q: "What is this website?",
    a: "This website explains the software. It is the public site: home, the software, how it works, sectors, our team, blog, testimonials, frequently asked questions, and contact.",
  },
  {
    q: "Where do organisations log in or register?",
    a: "Organisation login and organisation registration are not on this website. They belong to the separate admin dashboard, which will be connected later. This site does not create a care organisation.",
  },
  {
    q: "How does an applicant get in?",
    a: "The organisation invites them. The applicant completes the application in the software. They do not register the organisation.",
  },
  {
    q: "What does Ready to Hire mean?",
    a: "It is the recorded decision that HR and a manager have confirmed the required checks are complete. SafeHyre stores that decision. It does not make the decision for them.",
  },
  {
    q: "Which sectors is it for?",
    a: "Schedule 2 safer recruitment for children's homes in England, and safer-recruitment practice for domiciliary care, are ready now. The training matrix is ready for staff in the service. Other regulated care settings can use the same workspace while sector-specific packs are added.",
  },
  {
    q: "Does SafeHyre replace our regulatory responsibility?",
    a: "No. SafeHyre keeps the workflow and the audit trail. The registered provider remains responsible for recruitment decisions and for meeting the regulator.",
  },
];

export function usePageTitle() {
  const { path } = useRouter();
  useEffect(() => {
    document.title = titleFor(path);
  }, [path]);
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
  if (path.startsWith("/blog/")) {
    const post = POSTS.find((item) => item.slug === path.slice("/blog/".length));
    return post ? <ArticlePage post={post} /> : <NotFound />;
  }
  return <NotFound />;
}

export function ExploreStrip() {
  const cards = [
    ["/software", "The software", "What SafeHyre holds, and what this website is not."],
    ["/how-it-works", "How it works", "The path from invitation to Ready to Hire and training."],
    ["/roles", "Roles", "Admin, HR, applicants, and employees, defined separately."],
    ["/sectors", "Sectors", "What is ready now, and what uses the same workspace."],
    ["/team", "Our team", "The people behind SafeHyre. Not the roles inside a care organisation."],
    ["/blog", "Blog", "Articles on this website that explain one part of the software."],
    ["/testimonials", "Testimonials", "Example situations. Not quotes from named customers."],
    ["/faq", "FAQ", "Where each thing lives: this website, or the software."],
    ["/contact", "Contact", "Demo, sales, and support. Sending a message does not create an account."],
  ];

  return (
    <section className="site-section site-section--mint">
      <div className="site-wrap">
        <div className="site-heading">
          <span className="site-kicker">This website</span>
          <h2>Each page has one job.</h2>
          <p>
            This is the public SafeHyre website. It defines the software. Organisation
            login and registration stay on the admin dashboard.
          </p>
        </div>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 mt-10">
          {cards.map(([to, title, text], index) => (
            <SiteLink key={to} to={to} className="feature-tile site-link-card p-6">
              <span className="text-xs font-semibold tracking-widest text-[#0AA5A0]">
                0{index + 1}
              </span>
              <h3 className="font-display font-bold text-xl text-[#0B1F35] mt-3">{title}</h3>
              <p className="text-sm text-[#34465D] mt-2 leading-relaxed">{text}</p>
              <span className="mt-5 inline-flex items-center gap-1 text-sm font-semibold text-[#0AA5A0]">
                Open <ArrowRight size={14} />
              </span>
            </SiteLink>
          ))}
        </div>
      </div>
    </section>
  );
}

function PageHero({ kicker, title, lede, defines }) {
  return (
    <section className="page-banner">
      <div className="site-wrap">
        <span className="site-kicker">{kicker}</span>
        <h1>{title}</h1>
        <p className="page-lede">{lede}</p>
        <dl className="page-facts">
          <div className="page-fact">
            <dt><strong>Belongs to</strong></dt>
            <dd>
              <p>This SafeHyre website. It is not a screen inside the software.</p>
            </dd>
          </div>
          <div className="page-fact">
            <dt><strong>This page defines</strong></dt>
            <dd>
              <p>{defines}</p>
            </dd>
          </div>
          <div className="page-fact">
            <dt><strong>Not on this page</strong></dt>
            <dd>
              <p>Organisation login and organisation registration. Those stay on the separate admin dashboard.</p>
            </dd>
          </div>
        </dl>
      </div>
    </section>
  );
}

function PageClose({ title, text }) {
  return (
    <div className="page-close">
      <div>
        <h2 className="font-display font-bold">{title}</h2>
        <p className="muted text-sm">{text}</p>
      </div>
      <a href={CALENDLY_URL} target="_blank" rel="noopener noreferrer" className="btn-primary">
        <Calendar size={14} /> Book a Demo
      </a>
    </div>
  );
}

const SOFTWARE_SHOTS = [
  {
    src: "/images/software/recruitment-file.webp",
    title: "Safer recruitment file",
    caption: "Every applicant with Schedule 2 progress, DBS, references, and Right to Work on one list.",
    alt: "SafeHyre applicants screen listing safer recruitment progress, DBS, references, Right to Work, and status",
  },
  {
    src: "/images/software/checks-references.webp",
    title: "Checks and references",
    caption: "The Schedule 2 checklist for one applicant, with references, gap alerts, and Ready to Hire sign-off.",
    alt: "SafeHyre checks and references screen with a Schedule 2 checklist and reference status",
  },
  {
    src: "/images/software/onboarding-tracker.webp",
    title: "Applicant onboarding tracker",
    caption: "Where each applicant is, from the invitation to Ready to Hire.",
    alt: "SafeHyre onboarding tracker with columns for invited, application in progress, HR review, and Ready to Hire",
  },
  {
    src: "/images/software/training-matrix.webp",
    title: "Staff training matrix",
    caption: "Required courses for each staff member, marked in date, due soon, or expired.",
    alt: "SafeHyre staff training matrix showing course status for each staff member",
  },
];

function SoftwarePage() {
  return (
    <>
      <PageHero
        kicker="The software"
        title="SafeHyre is the workspace. This website explains it."
        lede="SafeHyre is the software a UK care organisation uses to recruit a person, record Ready to Hire, and keep their training matrix."
        defines="Each part of the software: what it is, and what record it holds."
      />
      <section className="page-body">
        <div className="site-wrap">
          <div className="feature-tile p-7 bg-[#EAF8F7]">
            <h2 className="font-display font-bold text-2xl text-[#0B1F35]">Two different places</h2>
            <ul className="mt-4 space-y-3 text-sm text-[#34465D] leading-relaxed max-w-3xl">
              <li>
                <strong className="text-[#0B1F35]">This website</strong> tells you what the
                software is, who it is for, and how a file moves from application to inspection evidence.
              </li>
              <li>
                <strong className="text-[#0B1F35]">The admin dashboard</strong> is a separate
                website. Organisation login and organisation registration will be connected there later. They are not forms on this site.
              </li>
            </ul>
          </div>
          <div className="software-shots mt-10">
            <div className="site-heading">
              <span className="site-kicker">Software screens</span>
              <h2>A look inside the workspace.</h2>
              <p>
                Illustrative software previews of the screens a care organisation uses.
                The sample records shown are examples, not real applicants or staff.
              </p>
            </div>
            <div className="software-shots__grid">
              {SOFTWARE_SHOTS.map((shot, index) => (
                <figure key={shot.src} className={index === 0 ? "shot-card shot-card--lead" : "shot-card"}>
                  <div className="shot-card__chrome" aria-hidden="true">
                    <span />
                    <span />
                    <span />
                    <em>SafeHyre workspace</em>
                  </div>
                  <img
                    src={shot.src}
                    alt={shot.alt}
                    width="2400"
                    height="1500"
                    loading={index === 0 ? "eager" : "lazy"}
                    decoding="async"
                  />
                  <figcaption>
                    <strong>{shot.title}</strong>
                    <span>{shot.caption}</span>
                    <small>Illustrative software preview</small>
                  </figcaption>
                </figure>
              ))}
            </div>
          </div>
          <div className="grid lg:grid-cols-2 gap-4 mt-8">
            {SOFTWARE_PARTS.map((part) => (
              <article key={part.term} className="feature-tile p-7">
                <span className="icon-well mb-4">
                  <part.icon size={18} />
                </span>
                <h2 className="font-display font-bold text-xl text-[#0B1F35]">{part.term}</h2>
                <p className="text-sm text-[#0B1F35] font-medium mt-3 leading-relaxed">{part.means}</p>
                <p className="text-sm text-[#34465D] mt-2 leading-relaxed">
                  <span className="font-semibold text-[#0B1F35]">What it holds. </span>
                  {part.holds}
                </p>
              </article>
            ))}
          </div>
          <PageClose
            title="See the workspace with the team"
            text="A demo walks through the application, the checks, and the training matrix."
          />
        </div>
      </section>
    </>
  );
}

function HowPage() {
  const steps = [
    ["The organisation invites", "A company admin or HR user asks a candidate to apply. The candidate receives the application. They do not create the care organisation."],
    ["The candidate completes the file", "They enter history, upload identity and certificates, and name referees. SafeHyre shows what is still missing."],
    ["HR checks, then a manager confirms", "HR reviews DBS, Right to Work, references, and gaps. Ready to Hire is recorded only when a person confirms the file."],
    ["The person becomes staff", "Training courses, certificate dates, and later inspection evidence stay on the same record."],
  ];
  return (
    <>
      <PageHero
        kicker="How it works"
        title="Four steps, and a record at each one."
        lede="SafeHyre follows one person from the invitation to the training matrix. Every step says who acts, and what the software stores."
        defines="The order of work: invite, application, Ready to Hire, then the staff training record."
      />
      <section className="page-body">
        <div className="site-wrap">
          <ol className="grid md:grid-cols-2 gap-4">
            {steps.map(([title, body], index) => (
              <li key={title} className="step-card p-7">
                <span className="step-num">0{index + 1}</span>
                <h2 className="font-display font-bold text-xl text-[#0B1F35] mt-4">{title}</h2>
                <p className="text-sm text-[#34465D] mt-2 leading-relaxed">{body}</p>
              </li>
            ))}
          </ol>
          <PageClose
            title="Walk through the four steps"
            text="A demo shows who acts at each step, and what the software stores."
          />
        </div>
      </section>
    </>
  );
}

function RolesPage() {
  return (
    <>
      <PageHero
        kicker="Roles"
        title="Each person sees a different job."
        lede="SafeHyre is one workspace with four kinds of user. This page defines who uses the software. Our team is a different page: the people who build and support SafeHyre."
        defines="Company admin, HR, applicant, and employee — the four users inside the software."
      />
      <section className="page-body">
        <div className="site-wrap grid lg:grid-cols-2 gap-4">
          {ROLES.map((role) => (
            <article key={role.role} className="role-tile p-7 flex flex-col gap-4">
              <div>
                <span className="icon-well mb-4">
                  <role.icon size={18} />
                </span>
                <h2 className="font-display font-bold text-xl text-[#0B1F35]">{role.role}</h2>
                <p className="text-sm text-[#0B1F35] font-medium mt-2 leading-relaxed">{role.definition}</p>
                <ul className="mt-4 space-y-2 text-sm text-[#34465D]">
                  {role.does.map((item) => (
                    <li key={item} className="flex items-start gap-2">
                      <CheckCircle2 size={14} className="text-[#0AA5A0] shrink-0 mt-1" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <p className="text-sm text-[#64748B] leading-relaxed">{role.note}</p>
              {role.href ? (
                <a href={role.href} className="text-sm font-semibold text-[#0AA5A0] inline-flex items-center gap-1.5">
                  {role.cta} <ArrowRight size={14} />
                </a>
              ) : null}
            </article>
          ))}
        </div>
        <div className="site-wrap">
          <PageClose
            title="See what each role sees"
            text="A demo can follow an applicant, HR, and the training record after hire."
          />
        </div>
      </section>
    </>
  );
}

function SectorsPage() {
  return (
    <>
      <PageHero
        kicker="Sectors"
        title="Where the software is ready, and where it is the same workspace."
        lede="SafeHyre is built for UK regulated care. Two recruitment paths are ready now. Other sectors use the same records while their own packs are added."
        defines="Which care settings can use SafeHyre today, and what “ready now” means for each one."
      />
      <section className="page-body">
        <div className="site-wrap grid md:grid-cols-2 gap-4">
          {SECTORS.map((sector) => (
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
          <PageClose
            title="Check the fit for your service"
            text="A demo can show which records are ready for your sector today."
          />
        </div>
      </section>
    </>
  );
}

function TeamPage() {
  return (
    <>
      <PageHero
        kicker="Our team"
        title="Who looks after SafeHyre."
        lede="Our team means the people behind this website and the software. It does not mean the admin, HR, applicant, or employee roles inside a care organisation."
        defines="The three jobs at SafeHyre: safer recruitment, product, and customer support. Named profiles are added when they are ready to publish."
      />
      <section className="page-body">
        <div className="site-wrap grid lg:grid-cols-3 gap-4">
          {TEAM.map((group) => (
            <article key={group.name} className="team-card media-card">
              <img
                src={group.image}
                alt={group.imageAlt}
                className="media-card__image"
                width="1152"
                height="864"
                loading="lazy"
                decoding="async"
              />
              <div className="media-card__body p-7">
              <span className="icon-well mb-4">
                <group.icon size={18} />
              </span>
              <h2 className="font-display font-bold text-xl text-[#0B1F35]">{group.name}</h2>
              <p className="text-sm text-[#0B1F35] font-medium mt-3 leading-relaxed">{group.definition}</p>
              <p className="text-sm text-[#34465D] mt-2 leading-relaxed">{group.does}</p>
              </div>
            </article>
          ))}
        </div>
        <div className="site-wrap">
          <PageClose
            title="Talk to the team"
            text="Book a demo, or write to sales@safehyre.co.uk."
          />
        </div>
      </section>
    </>
  );
}

function TestimonialsPage() {
  return (
    <>
      <PageHero
        kicker="Testimonials"
        title="How a care team uses the software."
        lede="A testimonial on this website is a situation a provider can recognise. Each card below is an example written by SafeHyre. It is not a quote from a named customer."
        defines="What the software is for in a real working day: an inspection file, outstanding references, and a candidate shared across services."
      />
      <section className="page-body">
        <div className="site-wrap grid lg:grid-cols-3 gap-4">
          {EXAMPLES.map((item) => (
            <article key={item.role} className="story-card media-card">
              <div className="story-card__media">
                <img
                  src={item.image}
                  alt={item.imageAlt}
                  width="1152"
                  height="864"
                  loading="lazy"
                  decoding="async"
                />
                <span className="chip chip-neutral story-card__chip">Example situation</span>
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
          <PageClose
            title="See the same situations in the software"
            text="These cards are examples. A demo shows the live file."
          />
        </div>
      </section>
    </>
  );
}

function BlogPage() {
  return (
    <>
      <PageHero
        kicker="Blog"
        title="Plain explanations of the software."
        lede="The blog belongs to this website. Each article defines one part of SafeHyre in plain language. It is not a news feed, and it is not a page inside the software."
        defines="What SafeHyre is, the path to Ready to Hire, and why the training matrix sits with the recruitment file."
      />
      <section className="page-body">
        <div className="site-wrap grid md:grid-cols-3 gap-4">
          {POSTS.map((post) => (
            <SiteLink key={post.slug} to={`/blog/${post.slug}`} className="blog-card site-link-card media-card">
              <img
                src={post.image}
                alt={post.imageAlt}
                className="media-card__image media-card__image--wide"
                width="1280"
                height="720"
                loading="lazy"
                decoding="async"
              />
              <div className="media-card__body p-7">
              <div className="h-1.5 w-16 rounded-full bg-[#0AA5A0] mb-5" />
              <div className="text-xs text-[#64748B]">{post.date} · {post.read}</div>
              <h2 className="font-display font-bold text-xl text-[#0B1F35] mt-3">{post.title}</h2>
              <p className="text-sm text-[#34465D] mt-3 leading-relaxed">{post.summary}</p>
              <span className="mt-5 inline-flex items-center gap-1 text-sm font-semibold text-[#0AA5A0]">
                Read <ArrowRight size={14} />
              </span>
              </div>
            </SiteLink>
          ))}
        </div>
      </section>
    </>
  );
}

function ArticlePage({ post }) {
  return (
    <>
      <PageHero
        kicker="Blog"
        title={post.title}
        lede={post.summary}
        defines="One part of the software, written so a care provider can see what the record is for."
      />
      <article className="page-body">
        <div className="site-wrap article-shell">
          <img
            src={post.image}
            alt={post.imageAlt}
            className="article-cover"
            width="1280"
            height="720"
            decoding="async"
          />
          <p className="text-sm text-[#64748B] mt-6">{post.date} · {post.read} · SafeHyre</p>
          {post.sections.map((section) => (
            <section key={section.heading}>
              <h2 className="font-display font-bold">{section.heading}</h2>
              {section.paragraphs.map((paragraph) => (
                <p key={paragraph}>{paragraph}</p>
              ))}
            </section>
          ))}
          <SiteLink to="/blog" className="inline-flex items-center gap-1 text-sm font-semibold text-[#0AA5A0] mt-10">
            Back to the blog <ArrowRight size={14} />
          </SiteLink>
        </div>
      </article>
    </>
  );
}

function FaqPage() {
  return (
    <>
      <PageHero
        kicker="FAQ"
        title="Straight answers."
        lede="Each answer says whether the thing you are asking about lives on this website or in the software."
        defines="What SafeHyre is, what this website is, and where organisation login will be connected later."
      />
      <section className="page-body">
        <div className="site-wrap max-w-3xl space-y-3">
          {FAQS.map((item) => (
            <details key={item.q} className="faq-item" open>
              <summary>{item.q}</summary>
              <p>{item.a}</p>
            </details>
          ))}
        </div>
      </section>
    </>
  );
}

function ContactPage() {
  return (
    <>
      <PageHero
        kicker="Contact"
        title="Who to write to."
        lede="Contact is a page on this website. Use it to book a demo or write to SafeHyre. Sending a message does not create an organisation account."
        defines="The three ways to reach SafeHyre: a demo, sales, and support for an existing workspace."
      />
      <section className="page-body">
        <div className="site-wrap grid md:grid-cols-3 gap-4">
          <article className="feature-tile p-7">
            <span className="icon-well mb-4">
              <Calendar size={18} />
            </span>
            <h2 className="font-display font-bold text-xl text-[#0B1F35]">Book a demo</h2>
            <p className="text-sm text-[#34465D] mt-2 leading-relaxed">
              A walkthrough of recruitment, Ready to Hire, and the training matrix.
            </p>
            <a href={CALENDLY_URL} target="_blank" rel="noopener noreferrer" className="btn-primary mt-5">
              <Calendar size={14} /> Book a Demo
            </a>
          </article>
          <article className="feature-tile p-7">
            <span className="icon-well mb-4">
              <Mail size={18} />
            </span>
            <h2 className="font-display font-bold text-xl text-[#0B1F35]">Sales</h2>
            <p className="text-sm text-[#34465D] mt-2 leading-relaxed">
              For a provider that wants to understand whether SafeHyre fits the service.
            </p>
            <a href="mailto:sales@safehyre.co.uk" className="mt-5 inline-flex text-sm font-semibold text-[#0AA5A0]">
              sales@safehyre.co.uk
            </a>
          </article>
          <article className="feature-tile p-7">
            <span className="icon-well mb-4">
              <HeartHandshake size={18} />
            </span>
            <h2 className="font-display font-bold text-xl text-[#0B1F35]">Support</h2>
            <p className="text-sm text-[#34465D] mt-2 leading-relaxed">
              For a question about a workspace that already exists in the software.
            </p>
            <a href="mailto:support@safehyre.co.uk" className="mt-5 inline-flex text-sm font-semibold text-[#0AA5A0]">
              support@safehyre.co.uk
            </a>
          </article>
        </div>
      </section>
    </>
  );
}


const PLAN_FAQS = [
  {
    q: "How are the contract terms billed?",
    a: "Every term is billed monthly. A rolling monthly plan keeps complete flexibility. A 1-year, 2-year, or 3-year contract lowers the monthly price: about 8%, 16%, and 23% less than rolling monthly.",
  },
  {
    q: "What is included in the monthly applicant allowance?",
    a: "Each plan includes a monthly applicant allowance: 5 on Basic, 10 on Business, and 15 on Pro. Unused monthly applicants do not roll over.",
  },
  {
    q: "What if we need more applicants in a month?",
    a: "Additional applicants are sold in packs only, with a minimum purchase of 5 applicants. Packs are bought inside the SafeHyre platform by an organisation with an active paid account.",
  },
  {
    q: "Do additional applicant packs carry over?",
    a: "No. A pack expires at the earlier of 30 days after purchase or the end of the current plan or contract. Unused applicants are removed at expiry, and a renewal does not restore an expired pack.",
  },
  {
    q: "Are the prices inclusive of tax?",
    a: "All prices shown are subject to applicable taxes. Enterprise pricing is available on request.",
  },
  {
    q: "How do we start an organisation plan?",
    a: "Organisation login and registration stay on the separate SafeHyre admin dashboard. Book a demo, or contact sales at sales@safehyre.co.uk, and the team can talk through the right plan.",
  },
];

function PlansPage() {
  const [term, setTerm] = useState("rolling");

  return (
    <>
      <PageHero
        kicker="Organisation plans"
        title="Smarter hiring. Simple pricing."
        lede="Choose the plan that fits your hiring needs. Start monthly with complete flexibility, or save more with a longer-term commitment."
        defines="The organisation plans for SafeHyre: Basic, Business, Pro, and Enterprise, with monthly prices for rolling, 1-year, 2-year, and 3-year terms."
      />

      <section className="site-section">
        <div className="site-wrap">
          <div className="site-heading">
            <span className="site-kicker">Choose your plan</span>
            <h2>Four organisation plans.</h2>
            <p>
              Basic, Business, and Pro include a monthly applicant allowance. Enterprise is built around your organisation and is priced on request.
            </p>
          </div>

          <p className="plans-save-banner">Save up to 23% with a 3-year contract</p>
          <TermSelector term={term} onChange={setTerm} idPrefix="plans-term" />
          <PlanCards term={term} />

          <div className="plans-home-actions">
            <a href={CALENDLY_URL} target="_blank" rel="noopener noreferrer" className="btn-primary">
              <Calendar size={14} /> Book a Demo
            </a>
            <a href="mailto:sales@safehyre.co.uk" className="btn-secondary">
              Contact sales
            </a>
            <SiteLink to="/contact" className="plans-compare-link">
              Contact the team <ArrowRight size={14} />
            </SiteLink>
          </div>
          <p className="plans-tax-note">
            All prices shown are subject to applicable taxes. Enterprise pricing is available on request.
            Additional applicant packs are subject to the minimum purchase of 5 applicants.
          </p>
        </div>
      </section>

      <section className="site-section site-section--soft">
        <div className="site-wrap">
          <div className="site-heading">
            <span className="site-kicker">Compare plans</span>
            <h2>Plan comparison.</h2>
            <p>Monthly prices in pounds sterling, by contract term. All terms are billed monthly.</p>
          </div>

          <div className="plan-table-wrap">
            <table className="plan-table">
              <caption className="sr-only">SafeHyre organisation plan comparison</caption>
              <thead>
                <tr>
                  <th scope="col">Plan</th>
                  <th scope="col">Applicants / month</th>
                  <th scope="col">Rolling monthly</th>
                  <th scope="col">1-year contract</th>
                  <th scope="col">2-year contract</th>
                  <th scope="col">3-year contract</th>
                </tr>
              </thead>
              <tbody>
                {ORGANISATION_PLANS.map((plan) => (
                  <tr key={plan.id}>
                    <th scope="row">{plan.name}</th>
                    <td>{plan.contactSales ? "Custom" : plan.applicants.replace(" applicants / month", "")}</td>
                    {CONTRACT_TERMS.map((t) => (
                      <td key={t.id} className={t.id === "3y" ? "is-best" : undefined}>
                        {plan.contactSales ? "Contact Sales" : formatGbp(plan.prices[t.id]) + "/mo"}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="plan-savings">
            <h3>Your maximum saving</h3>
            <div className="plan-savings__grid">
              <div>
                <span>1-year</span>
                <strong>Approx. 8%</strong>
              </div>
              <div>
                <span>2-year</span>
                <strong>Approx. 16%</strong>
              </div>
              <div>
                <span>3-year</span>
                <strong>Approx. 23%</strong>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="site-section">
        <div className="site-wrap">
          <div className="site-heading">
            <span className="site-kicker">Additional applicants</span>
            <h2>Additional applicant packs.</h2>
            <p>
              All plans include a monthly applicant allowance. If you use it all, purchase an additional applicant pack. Packs are sold in-platform only, with a minimum purchase of 5 applicants.
            </p>
          </div>
          <div className="plan-table-wrap">
            <table className="plan-table">
              <caption className="sr-only">Additional applicant pack prices</caption>
              <thead>
                <tr>
                  <th scope="col">Contract</th>
                  <th scope="col">5 applicants</th>
                  <th scope="col">10 applicants</th>
                  <th scope="col">15 applicants</th>
                  <th scope="col">Custom</th>
                </tr>
              </thead>
              <tbody>
                {CONTRACT_TERMS.map((t) => (
                  <tr key={t.id}>
                    <th scope="row">{t.label}</th>
                    {APPLICANT_PACKS.map((pack) => (
                      <td key={pack.id}>{formatGbp(pack.prices[t.id])}</td>
                    ))}
                    <td>Contact Sales</td>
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
            <span className="site-kicker">Included</span>
            <h2>What the organisation plans cover.</h2>
            <p>
              Plans differ by monthly applicant allowance and the features listed on each card. Enterprise is tailored by arrangement.
            </p>
          </div>
          <div className="grid md:grid-cols-3 gap-4 mt-8">
            {[
              ["Monthly applicant allowance", "Basic includes 5 applicants a month, Business 10, and Pro 15. Enterprise uses a custom applicant volume."],
              ["Longer contracts, lower monthly price", "Rolling monthly, 1-year, 2-year, and 3-year terms are all billed monthly. The longer the commitment, the lower the monthly price."],
              ["Top up inside the platform", "Additional applicant packs can be bought in the SafeHyre platform while the organisation has an active paid account."],
            ].map(([title, text]) => (
              <article key={title} className="card p-6">
                <h3 className="font-display font-bold text-lg text-[#0B1F35]">{title}</h3>
                <p className="text-sm text-[#34465D] mt-2 leading-relaxed">{text}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="site-section">
        <div className="site-wrap">
          <div className="site-heading">
            <span className="site-kicker">Plans FAQ</span>
            <h2>Questions about organisation plans.</h2>
          </div>
          <div className="mt-8 space-y-3">
            {PLAN_FAQS.map((item) => (
              <details key={item.q} className="faq-item">
                <summary>{item.q}</summary>
                <p>{item.a}</p>
              </details>
            ))}
          </div>
          <PageClose
            title="Talk through the right organisation plan."
            text="Book a demo, or email sales@safehyre.co.uk. Organisation registration stays on the separate admin dashboard."
          />
        </div>
      </section>
    </>
  );
}

function NotFound() {
  return (
    <>
      <PageHero
        kicker="Page not found"
        title="That page is not on this website."
        lede="The address does not match a page on the SafeHyre website. Open one of the pages below."
        defines="Which pages exist on this website, so you can get back to one of them."
      />
      <ExploreStrip />
    </>
  );
}

function titleFor(path) {
  const titles = {
    "/": "SafeHyre — Safer Recruitment & Compliance for UK Care Providers",
    "/software": "The software — SafeHyre",
    "/how-it-works": "How it works — SafeHyre",
    "/roles": "Roles — SafeHyre",
    "/sectors": "Sectors — SafeHyre",
    "/team": "Our team — SafeHyre",
    "/testimonials": "Testimonials — SafeHyre",
    "/blog": "Blog — SafeHyre",
    "/faq": "FAQ — SafeHyre",
    "/contact": "Contact — SafeHyre",
    "/plans": "Organisation plans — SafeHyre",
    "/pricing": "Organisation plans — SafeHyre",
  };
  if (titles[path]) return titles[path];
  const post = POSTS.find((item) => path === `/blog/${item.slug}`);
  return post ? `${post.title} — SafeHyre` : "Page not found — SafeHyre";
}
