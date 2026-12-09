
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ChevronDown, Orbit, X } from 'lucide-react';
import './Navbar.css';

const PAGE_TARGET = 'nexora-pages';

function readStoredUser() {
  try {
    const raw =
      localStorage.getItem('nexora-user') ||
      sessionStorage.getItem('nexora-user');

    if (!raw) return null;

    const user = JSON.parse(raw);
    return user && typeof user === 'object' ? user : null;
  } catch {
    return null;
  }
}

function Navbar() {
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);
  const [activeMobileDropdown, setActiveMobileDropdown] = useState(null);
  const [currentUser, setCurrentUser] = useState(readStoredUser);

  useEffect(() => {
    const syncUser = () => setCurrentUser(readStoredUser());

    window.addEventListener('storage', syncUser);
    window.addEventListener('nexora-auth-changed', syncUser);

    return () => {
      window.removeEventListener('storage', syncUser);
      window.removeEventListener('nexora-auth-changed', syncUser);
    };
  }, []);

  const closeMenu = () => {
    setMenuOpen(false);
    setActiveMobileDropdown(null);
  };

  const toggleDropdown = (name) => {
    setActiveMobileDropdown((current) =>
      current === name ? null : name
    );
  };

  const getPageTarget = () =>
    window.matchMedia('(max-width: 768px)').matches
      ? '_self'
      : PAGE_TARGET;

  const pageLinkProps = {
    target: getPageTarget(),
    onClick: closeMenu,
  };

  const handleSignOut = () => {
    localStorage.removeItem('nexora-token');
    sessionStorage.removeItem('nexora-token');
    localStorage.removeItem('nexora-user');
    sessionStorage.removeItem('nexora-user');

    setCurrentUser(null);
    closeMenu();
    window.dispatchEvent(new Event('nexora-auth-changed'));
    navigate('/', { replace: true });
  };

  const dashboardPath =
    currentUser?.role === 'ADMIN' ? '/admin' : '/dashboard';

  const displayName =
    currentUser?.name ||
    currentUser?.fullName ||
    currentUser?.email ||
    'My Account';

  return (
    <header className="navbar">
      <a
        href="/"
        className="nav-logo"
        target={window.matchMedia('(max-width: 768px)').matches ? '_self' : 'nexora-home'}
        onClick={closeMenu}
      >
        NEXORA<span>.</span>
      </a>

      <button
        className={`mobile-menu-toggle ${menuOpen ? 'active' : ''}`}
        onClick={() => {
          setMenuOpen((current) => !current);
          setActiveMobileDropdown(null);
        }}
        aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
        aria-expanded={menuOpen}
        aria-controls="nexora-navigation"
        type="button"
      >
        <span className={`toggle-orb ${menuOpen ? 'orb-open' : ''}`} aria-hidden="true">
          <span className="toggle-orbit toggle-orbit-one" />
          <span className="toggle-orbit toggle-orbit-two" />
          <span className="toggle-icon-stack">
            <Orbit className="toggle-icon toggle-icon-orbit" size={20} strokeWidth={1.8} />
            <X className="toggle-icon toggle-icon-close" size={20} strokeWidth={2} />
          </span>
        </span>
        <span className="toggle-label">{menuOpen ? 'CLOSE' : 'EXPLORE'}</span>
      </button>

      <nav
        id="nexora-navigation"
        className={`nav-links ${menuOpen ? 'mobile-open' : ''}`}
        onClick={(e) => {
          if (e.target.closest('a')) closeMenu();
        }}
      >
        <a href="/" target={window.matchMedia('(max-width: 768px)').matches ? '_self' : 'nexora-home'} onClick={closeMenu}>Home</a>

        <div className="nav-item">
          <button className="nav-dropdown-trigger" type="button" onClick={() => toggleDropdown('product')} aria-expanded={activeMobileDropdown === 'product'}>
            Product <ChevronDown size={15} strokeWidth={1.8} />
          </button>
          <div className={`nav-dropdown ${activeMobileDropdown === 'product' ? 'mobile-dropdown-open' : ''}`}>
            <a href="/features" {...pageLinkProps}>Features</a>
            <a href="/ai-studio" {...pageLinkProps}>AI Studio</a>
            <a href="/dashboard" {...pageLinkProps}>Dashboard</a>
          </div>
        </div>

        <div className="nav-item">
          <button className="nav-dropdown-trigger" type="button" onClick={() => toggleDropdown('solutions')} aria-expanded={activeMobileDropdown === 'solutions'}>
            Solutions <ChevronDown size={15} strokeWidth={1.8} />
          </button>
          <div className={`nav-dropdown ${activeMobileDropdown === 'solutions' ? 'mobile-dropdown-open' : ''}`}>
            <a href="/solutions/freelancers" {...pageLinkProps}>For Freelancers</a>
            <a href="/solutions/startups" {...pageLinkProps}>For Startups</a>
            <a href="/solutions/agencies" {...pageLinkProps}>For Agencies</a>
            <a href="/solutions/businesses" {...pageLinkProps}>For Businesses</a>
          </div>
        </div>

        <div className="nav-item">
          <button className="nav-dropdown-trigger" type="button" onClick={() => toggleDropdown('resources')} aria-expanded={activeMobileDropdown === 'resources'}>
            Resources <ChevronDown size={15} strokeWidth={1.8} />
          </button>
          <div className={`nav-dropdown ${activeMobileDropdown === 'resources' ? 'mobile-dropdown-open' : ''}`}>
            <a href="/testimonials" {...pageLinkProps}>Testimonials</a>
            <a href="/contact" {...pageLinkProps}>Contact &amp; Support</a>
          </div>
        </div>

        <a href="/pricing" {...pageLinkProps}>Pricing</a>
        <a href="/about" {...pageLinkProps}>About</a>
      </nav>

      <div className={`nav-actions ${menuOpen ? 'mobile-actions-open' : ''}`}>
        {currentUser ? (
          <>
            <a href={dashboardPath} target={getPageTarget()} className="nav-login" onClick={closeMenu}>
              {displayName}
            </a>
            <button type="button" className="nav-signup" onClick={handleSignOut}>
              Sign Out
            </button>
          </>
        ) : (
          <>
            <a href="/login" target={getPageTarget()} className="nav-login" onClick={closeMenu}>
              Log in
            </a>
            <a href="/signup" target={getPageTarget()} className="nav-signup" onClick={closeMenu}>
              Get Started
            </a>
          </>
        )}
      </div>
    </header>
  );
}

export default Navbar;
