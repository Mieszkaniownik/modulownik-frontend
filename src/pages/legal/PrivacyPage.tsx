import { Link } from "react-router-dom";

import "./Legal.css";

const CONTACT_EMAIL = "kontakt@modulownik.local";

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
          you have. It is a student project, not a commercial service.
        </p>

        <h2>1. Who is the data controller</h2>
        <p>
          The data controller is the Modułownik project team. For any privacy
          request you can reach us at{" "}
          <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>.
        </p>

        <h2>2. What we collect</h2>
        <ul>
          <li>
            <strong>Account data:</strong> email address (used for
            verification and password reset), a unique nickname (the only name
            shown to other members) and a hash of your password.
          </li>
          <li>
            <strong>Optional profile data:</strong> an avatar image, a short
            bio, your faculty and year of study. You choose whether to fill
            these in.
          </li>
          <li>
            <strong>Location within the dorm:</strong> the campus, dorm, floor,
            module and room you choose during onboarding. This is used to place
            you in the right module and is visible to other members of that
            module.
          </li>
          <li>
            <strong>Content you create:</strong> posts, comments, messages,
            listings, chores, expenses, invoices and uploaded images.
          </li>
          <li>
            <strong>Technical data:</strong> authentication tokens and basic
            request logs needed to keep the service secure.
          </li>
        </ul>

        <h2>3. Why we process it</h2>
        <p>
          We process this data to provide the service: to authenticate you, to
          show you your module&apos;s content, to let your flatmates split costs
          and coordinate chores, and to keep the community safe. Our legal basis
          is the performance of the service you signed up for and our legitimate
          interest in keeping it secure.
        </p>

        <h2>4. What is optional</h2>
        <p>
          Room-level location and invoice/expense data are sensitive in a dorm
          context. The bio, faculty, year of study and avatar are optional
          and can be left empty or removed at any time, and you can leave a module at any time. You can
          also remove your room assignment from your profile.
        </p>

        <h2>5. How long we keep it</h2>
        <ul>
          <li>Account data is kept until you delete your account.</li>
          <li>
            Email-verification and password-reset tokens expire automatically
            (24 hours and 1 hour respectively) and are single-use.
          </li>
          <li>
            Content you post and uploaded images are kept until you delete them
            or your account.
          </li>
        </ul>

        <h2>6. Your rights</h2>
        <p>
          You have the right to access, correct, export and delete your data.
          You can delete your account from your settings, which removes your
          profile, content and uploaded files. To request an export or exercise
          any other right, email{" "}
          <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>. We aim to
          respond within 30 days.
        </p>

        <h2>7. Security</h2>
        <p>
          Passwords are stored as one-way hashes. Uploaded images are re-encoded
          to strip metadata. Access to module data is limited to members of that
          module. No system is perfectly secure, so please use a unique
          password.
        </p>

        <h2>8. Cookies and analytics</h2>
        <p>
          We use only essential storage: a session token kept in your
          browser&apos;s local storage to keep you logged in. We do not use
          third-party analytics or advertising cookies.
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
