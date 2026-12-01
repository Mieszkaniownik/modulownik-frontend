import { Link } from "react-router-dom";

import "./Footer.css";

export function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="footer">
      <div className="footer-container">
        {/* Main Footer Content */}
        <div className="footer-content">
          {/* Brand Section */}
          <div className="footer-brand">
            <Link to="/" className="footer-logo">
              <img
                src={`${import.meta.env.BASE_URL}logo.png`}
                alt="Modułownik"
                className="footer-logo-img"
              />
              <span className="footer-logo-text">MODUŁOWNIK</span>
            </Link>
            <p className="footer-tagline">
              A community app for student dormitories.
            </p>
          </div>

          {/* Quick Links */}
          <div className="footer-links">
            <h4>Navigate</h4>
            <nav>
              <Link to="/">Home</Link>
              <Link to="/posts">Feed</Link>
              <Link to="/events">Events</Link>
              <Link to="/marketplace">Catalogue</Link>
              <Link to="/leaderboard">Rankings</Link>
            </nav>
          </div>

          {/* About */}
          <div className="footer-links">
            <h4>About</h4>
            <nav>
              <Link to="/about">About Us</Link>
              <Link to="/contact">Contact</Link>
              <Link to="/privacy">Privacy Policy</Link>
              <Link to="/terms">Terms of Service</Link>
            </nav>
          </div>

          {/* Decorative */}
          <div className="footer-decoration">
            <div className="atomic-decoration">
              <div className="atom-ring ring-1"></div>
              <div className="atom-ring ring-2"></div>
              <div className="atom-ring ring-3"></div>
              <div className="atom-nucleus"></div>
            </div>
          </div>
        </div>

        {/* Footer Bottom */}
        <div className="footer-bottom">
          <p className="copyright">
            © {currentYear} Modułownik. Made with ★ for students.
          </p>
          <p className="disclaimer">
            Beta version. A student and hobby project with no uptime or continuity guarantees. Data may be deleted and features changed without notice.
          </p>
          <p className="credit">
            A{" "}
            <a
              href="https://solvro.pwr.edu.pl"
              target="_blank"
              rel="noopener noreferrer"
            >
              Solvro
            </a>{" "}
            Project
          </p>
        </div>
      </div>

      {/* Decorative Wave */}
      <div className="footer-wave">
        <svg viewBox="0 0 1200 120" preserveAspectRatio="none">
          <path
            d="M0,0V46.29c47.79,22.2,103.59,32.17,158,28,70.36-5.37,136.33-33.31,206.8-37.5C438.64,32.43,512.34,53.67,583,72.05c69.27,18,138.3,24.88,209.4,13.08,36.15-6,69.85-17.84,104.45-29.34C989.49,25,1113-14.29,1200,52.47V0Z"
            opacity=".15"
            fill="currentColor"
          />
          <path
            d="M0,0V15.81C13,36.92,27.64,56.86,47.69,72.05,99.41,111.27,165,111,224.58,91.58c31.15-10.15,60.09-26.07,89.67-39.8,40.92-19,84.73-46,130.83-49.67,36.26-2.85,70.9,9.42,98.6,31.56,31.77,25.39,62.32,62,103.63,73,40.44,10.79,81.35-6.69,119.13-24.28s75.16-39,116.92-43.05c59.73-5.85,113.28,22.88,168.9,38.84,30.2,8.66,59,6.17,87.09-7.5,22.43-10.89,48-26.93,60.65-49.24V0Z"
            opacity=".3"
            fill="currentColor"
          />
          <path
            d="M0,0V5.63C149.93,59,314.09,71.32,475.83,42.57c43-7.64,84.23-20.12,127.61-26.46,59-8.63,112.48,12.24,165.56,35.4C827.93,77.22,886,95.24,951.2,90c86.53-7,172.46-45.71,248.8-84.81V0Z"
            fill="currentColor"
          />
        </svg>
      </div>
    </footer>
  );
}
