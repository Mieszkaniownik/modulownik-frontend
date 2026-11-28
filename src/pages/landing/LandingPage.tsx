import {
  ArrowRight,
  CalendarDays,
  ListChecks,
  Mail,
  MapPin,
  ShieldCheck,
  Store,
  Wallet,
} from "lucide-react";
import { Link } from "react-router-dom";

import "./Landing.css";

const screenshots = [
  {
    src: `${import.meta.env.BASE_URL}screenshots/module-space.png`,
    alt: "Module space with chores, shopping and shared finances",
    label: "Your module — chores, shopping and money in one place",
  },
  {
    src: `${import.meta.env.BASE_URL}screenshots/marketplace.png`,
    alt: "Dorm marketplace with listings",
    label: "A marketplace for the dorm",
  },
  {
    src: `${import.meta.env.BASE_URL}screenshots/events.png`,
    alt: "Dorm events feed",
    label: "Events and announcements",
  },
];

const features = [
  {
    icon: <ListChecks size={22} />,
    title: "Chores & shopping",
    text: "Rotate cleaning duty and keep one shared shopping list instead of three group chats.",
  },
  {
    icon: <Wallet size={22} />,
    title: "Shared expenses",
    text: "Split rent, bills and groceries, see who owes whom, and settle up in one tap.",
  },
  {
    icon: <Store size={22} />,
    title: "Dorm marketplace",
    text: "Sell, trade or give away furniture, books and kitchen gear to people next door.",
  },
  {
    icon: <CalendarDays size={22} />,
    title: "Events & alerts",
    text: "Dorm events, floor announcements and local alerts in a single feed.",
  },
];

const steps = [
  {
    icon: <Mail size={20} />,
    title: "Verify your email",
    text: "Sign up with your student address and confirm it.",
  },
  {
    icon: <MapPin size={20} />,
    title: "Pick your room",
    text: "Choose your campus, dorm, floor and room in a few taps.",
  },
  {
    icon: <ShieldCheck size={20} />,
    title: "Join your module",
    text: "Land straight into your floor's shared space — nothing else to set up.",
  },
];

export function LandingPage() {
  return (
    <div className="landing">
      <header className="landing-nav">
        <Link to="/" className="landing-brand">
          <img
            src={`${import.meta.env.BASE_URL}logo.png`}
            alt=""
            className="landing-brand-logo"
          />
          <span>Modułownik</span>
        </Link>
        <nav className="landing-nav-actions">
          <Link to="/login" className="landing-btn landing-btn-ghost">
            Log in
          </Link>
          <Link to="/register" className="landing-btn landing-btn-primary">
            Get started
          </Link>
        </nav>
      </header>

      <main>
        <section className="landing-hero">
          <div className="landing-hero-copy">
            <span className="landing-badge">For dorm communities</span>
            <h1>Your dorm, finally organized.</h1>
            <p>
              Modułownik brings chores, shared bills, a dorm marketplace and
              events into one place — built around your floor, not another group
              chat.
            </p>
            <div className="landing-cta-row">
              <Link to="/register" className="landing-btn landing-btn-primary">
                Create your module <ArrowRight size={18} />
              </Link>
              <Link to="/login" className="landing-btn landing-btn-ghost">
                I already have an account
              </Link>
            </div>
            <p className="landing-trust">
              Runs on your student email. You only see your own module.
            </p>
          </div>

          <div className="landing-preview">
            <div className="landing-shot-frame">
              <img
                src={`${import.meta.env.BASE_URL}screenshots/dashboard.png`}
                alt="The Modułownik dashboard"
              />
            </div>
          </div>
        </section>

        <section className="landing-features">
          <h2>Everything a floor actually shares</h2>
          <div className="landing-grid">
            {features.map((feature) => (
              <article key={feature.title} className="landing-feature">
                <div className="landing-feature-icon">{feature.icon}</div>
                <h3>{feature.title}</h3>
                <p>{feature.text}</p>
              </article>
            ))}
          </div>
        </section>

        <section className="landing-steps">
          <h2>Up and running in a minute</h2>
          <ol className="landing-steps-list">
            {steps.map((step, index) => (
              <li key={step.title} className="landing-step">
                <div className="landing-step-icon">{step.icon}</div>
                <div>
                  <span className="landing-step-number">
                    Step {String(index + 1)}
                  </span>
                  <h3>{step.title}</h3>
                  <p>{step.text}</p>
                </div>
              </li>
            ))}
          </ol>
          <Link to="/register" className="landing-btn landing-btn-primary">
            Get started <ArrowRight size={18} />
          </Link>
        </section>

        <section className="landing-gallery">
          <h2>A look inside</h2>
          <div className="landing-gallery-grid">
            {screenshots.map((shot) => (
              <figure key={shot.src} className="landing-gallery-item">
                <div className="landing-shot-frame">
                  <img src={shot.src} alt={shot.alt} loading="lazy" />
                </div>
                <figcaption>{shot.label}</figcaption>
              </figure>
            ))}
          </div>
        </section>
      </main>

      <footer className="landing-footer">
        <span>© {new Date().getFullYear()} Modułownik</span>
        <nav>
          <Link to="/privacy">Privacy</Link>
          <Link to="/terms">Terms</Link>
          <a href="mailto:kontakt@modulownik.local">Contact</a>
        </nav>
      </footer>
    </div>
  );
}
