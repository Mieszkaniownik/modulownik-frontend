import { Link } from "react-router-dom";

import "./Legal.css";

const CONTACT_EMAIL = "privacy@ksztabert.eu";

export function PrivacyPage() {
  return (
    <div className="legal-page">
      <div className="legal-topbar">
        <Link to="/" className="legal-brand">
          <img src={`${import.meta.env.BASE_URL}logo.png`} alt="" />
          <span>Modułownik</span>
        </Link>
      </div>
      <main className="legal-content">
        <h1>Privacy Policy</h1>
        <p className="legal-updated">Last updated: 29 November 2026</p>

        <p>
          Modułownik is a community platform for student dormitories. This
          policy explains what personal data we process, why, and the choices
          you have.
        </p>

        <h2>1. Who is responsible</h2>
        <p>
          The controller of your personal data is the operator of this service.
          For any privacy request, write to{" "}
          <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>.
        </p>

        <h2>2. What we collect and why</h2>
        <ul>
          <li>
            <strong>Account data:</strong> email address (used for
            verification and password reset), a unique nickname (the only name
            shown to other members) and a hash of your password.
          </li>
          <li>
            <strong>Optional profile data:</strong> an avatar image, a short
            bio, your faculty and year of study. You choose whether to fill
            these in and can remove them at any time.
          </li>
          <li>
            <strong>Location within the dorm:</strong> the campus, dorm, floor,
            module and room you choose during onboarding. It places you in the
            right module and is visible to other members of that module.
          </li>
          <li>
            <strong>Content you create:</strong> posts, comments, messages,
            listings, chores, expenses, invoices and uploaded images.
          </li>
          <li>
            <strong>Technical data:</strong> authentication tokens and server
            and network logs (including IP addresses) used to keep the service
            secure.
          </li>
        </ul>

        <h2>3. Legal basis</h2>
        <p>
          We process your data to run your account and provide the service you
          signed up for (GDPR art. 6(1)(b)), and to keep the service secure and
          protect it from abuse (GDPR art. 6(1)(f), our legitimate interest).
        </p>

        <h2>4. How long we keep it</h2>
        <ul>
          <li>Account data is kept until you delete your account.</li>
          <li>
            Content you post and uploaded images are kept until you delete them
            or your account.
          </li>
          <li>
            Email-verification and password-reset tokens expire automatically
            (24 hours and 1 hour) and are single-use. Used and expired tokens
            are removed by a daily cleanup job.
          </li>
          <li>
            Read notifications are deleted automatically after 90 days, and
            orphaned uploaded files are cleaned up daily.
          </li>
          <li>
            Network and access logs kept by our infrastructure providers are
            retained only for a limited time.
          </li>
        </ul>

        <h2>5. Who receives your data</h2>
        <p>
          We do not sell your data and we use no advertising or analytics. We
          use two processors:
        </p>
        <ul>
          <li>
            <strong>Resend</strong> delivers our emails (verification and
            password reset), so it receives your email address and the message.
          </li>
          <li>
            <strong>Cloudflare</strong> provides network, security and access
            services, and its logs contain IP addresses.
          </li>
        </ul>
        <p>
          The pages also load fonts from Google Fonts, which means your browser
          contacts Google and your IP address is visible to it.
        </p>

        <h2>6. Your rights</h2>
        <p>
          You have the right to access, rectify, erase, restrict the processing
          of, object to the processing of, and port your data. In your settings
          you can download an export of your data and delete your account;
          deleting it removes your profile, content and uploaded files. For
          anything else, email{" "}
          <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>. We aim to
          respond within 30 days.
        </p>
        <p>
          You also have the right to lodge a complaint with the Polish
          supervisory authority, the President of the Personal Data Protection
          Office (Prezes UODO), ul. Stawki 2, 00-193 Warszawa,{" "}
          <a href="https://uodo.gov.pl" target="_blank" rel="noreferrer">
            uodo.gov.pl
          </a>
          .
        </p>

        <h2>7. Security</h2>
        <p>
          Passwords are stored as one-way hashes. Uploaded images are re-encoded
          to strip metadata. Access to module data is limited to members of that
          module. No system is perfectly secure, so please use a unique
          password.
        </p>

        <h2>8. Cookies and local storage</h2>
        <p>
          We use only what is strictly necessary: your session tokens are kept
          in your browser&apos;s local storage to keep you logged in, and are
          removed when you log out. We use no analytics or advertising
          cookies, so no consent banner is needed.
        </p>

        <h2>9. Changes</h2>
        <p>
          If we make material changes to this policy we will announce them in
          the app before they take effect.
        </p>

        <Link to="/" className="legal-back">
          ← Back to Modułownik
        </Link>
      </main>
    </div>
  );
}
