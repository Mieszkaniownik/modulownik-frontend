import { Link } from "react-router-dom";

import "./Legal.css";

const CONTACT_EMAIL = "kontakt@modulownik.local";

export function TermsPage() {
  return (
    <div className="legal-page">
      <div className="legal-topbar">
        <Link to="/" className="legal-brand">
          <img src={`${import.meta.env.BASE_URL}logo.png`} alt="" />
          <span>Modułownik</span>
        </Link>
      </div>
      <main className="legal-content">
        <h1>Terms of Service</h1>
        <p className="legal-updated">Last updated: 27 November 2026</p>

        <p>
          These terms govern your use of Modułownik, a community platform for
          student dormitories. By creating an account you agree to them.
        </p>

        <h2>1. Eligibility</h2>
        <p>
          Modułownik is intended for students living in the dormitories it
          covers. You must use a valid email address that you control and verify
          it before using the service.
        </p>

        <h2>2. Your account</h2>
        <p>
          You are responsible for keeping your password secure and for activity
          on your account. Do not share your account or impersonate another
          person. Notify us promptly if you suspect unauthorised access.
        </p>

        <h2>3. Acceptable use</h2>
        <p>You agree not to:</p>
        <ul>
          <li>
            post spam, harassment, threats, hate speech or illegal content;
          </li>
          <li>
            upload malware or attempt to break the service or other users&apos;
            accounts;
          </li>
          <li>
            scrape, harvest or misuse other residents&apos; personal data;
          </li>
          <li>use the marketplace for prohibited or fraudulent items.</li>
        </ul>
        <p>
          Content can be reported by other users. We may remove content or
          suspend accounts that violate these rules.
        </p>

        <h2>4. Your content</h2>
        <p>
          You keep ownership of the content you post. You grant us a limited
          licence to store and display it to the members of your module and,
          where you choose a wider scope, to the wider community, solely to
          operate the service. You can delete your content at any time.
        </p>

        <h2>5. Expenses and payments</h2>
        <p>
          Modułownik only records expenses and settlements between residents. We
          do not process payments and are not a party to any agreement between
          residents. Always confirm amounts with the people involved.
        </p>

        <h2>6. Availability and liability</h2>
        <p>
          The service is provided &quot;as is&quot; for a student community. We
          aim to keep it available but do not guarantee uninterrupted access. To
          the extent permitted by law, we are not liable for indirect losses
          arising from use of the service.
        </p>

        <h2>7. Termination</h2>
        <p>
          You can delete your account at any time from your settings. We may
          suspend or terminate accounts that breach these terms or put other
          residents at risk.
        </p>

        <h2>8. Changes</h2>
        <p>
          We may update these terms. Material changes will be announced in the
          app before they take effect.
        </p>

        <h2>9. Contact</h2>
        <p>
          Questions about these terms? Email{" "}
          <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>.
        </p>

        <Link to="/" className="legal-back">
          ← Back to Modułownik
        </Link>
      </main>
    </div>
  );
}
