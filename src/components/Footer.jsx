

import "./Footer.css";

const pageLinkProps = {
  target: "nexora-pages",
  onClick: (e) => {
    if (window.matchMedia("(max-width: 768px)").matches) {
      e.preventDefault();
      window.location.href = e.currentTarget.href;
    }
  },
};

function Footer() {
  const currentYear = new Date().getFullYear();

  const scrollToTop = () => {
    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  return (
    <footer className="nexora-footer">
      <div className="footer-glow footer-glow-one"></div>
      <div className="footer-glow footer-glow-two"></div>

      <div className="footer-container">

        {/* Main Footer */}
        <div className="footer-main">

          {/* Brand */}
          <div className="footer-brand">
            <a href="/" className="footer-logo" target="nexora-home">
              <span className="footer-logo-icon">N</span>
              NEXORA<span className="footer-dot">.</span>
            </a>

            <p>
              One intelligent workspace.
              Endless possibilities. Build,
              create and grow with everything
              connected in one place.
            </p>

            <span className="footer-brand-tag">
              <span className="footer-status-dot"></span>
              Built for what's next
            </span>
          </div>

          {/* Product Links */}
          <div className="footer-column">
            <h3>Product</h3>

            <a href="/features" {...pageLinkProps}>
              Features <span>↗</span>
            </a>

            <a href="/pricing" {...pageLinkProps}>
              Pricing <span>↗</span>
            </a>

            <a href="/dashboard" {...pageLinkProps}>
              Dashboard <span>↗</span>
            </a>

            <a href="/ai-studio" {...pageLinkProps}>
              AI Studio <span>↗</span>
            </a>
          </div>

          {/* Company Links */}
          <div className="footer-column">
            <h3>Company</h3>

            <a href="/about" {...pageLinkProps}>
              About Us <span>↗</span>
            </a>

            <a href="/contact" {...pageLinkProps}>
              Contact <span>↗</span>
            </a>

            <a href="/testimonials" {...pageLinkProps}>
              Testimonials <span>↗</span>
            </a>
          </div>

          {/* Solutions Links */}
          <div className="footer-column">
            <h3>Solutions</h3>

            <a href="/solutions/startups" {...pageLinkProps}>
              For Startups <span>↗</span>
            </a>

            <a href="/solutions/agencies" {...pageLinkProps}>
              For Agencies <span>↗</span>
            </a>

            <a href="/solutions/businesses" {...pageLinkProps}>
              For Businesses <span>↗</span>
            </a>

            <a href="/solutions/freelancers" {...pageLinkProps}>
              For Freelancers <span>↗</span>
            </a>
          </div>

        </div>

        {/* Newsletter Information */}
        <div className="footer-newsletter">
          <div>
            <span className="footer-label">
              STAY CONNECTED
            </span>

            <h2>
              Something great starts here.
            </h2>

            <p>
              Explore smarter ways to work,
              create and grow with NEXORA.
            </p>
          </div>

          <a
            href="/contact"
            className="footer-contact-button"
            {...pageLinkProps}
          >
            Get in Touch <span>↗</span>
          </a>
        </div>

        {/* Footer Bottom */}
        <div className="footer-bottom">

          <p>
            © {currentYear} NEXORA. All rights reserved.
          </p>

          {/* <div className="footer-bottom-links">
            <a href="/about" {...pageLinkProps}>
              About
            </a>

            <a href="/contact" {...pageLinkProps}>
              Contact
            </a>
          </div> */}

          <span className="footer-bottom-credit">
            Crafted for what's next ✦
          </span>

        </div>

      </div>

      {/* Back To Top */}
      <button
        type="button"
        className="back-to-top"
        onClick={scrollToTop}
        aria-label="Back to top"
        title="Back to top"
      >
        ↑
      </button>

    </footer>
  );
}

export default Footer;
