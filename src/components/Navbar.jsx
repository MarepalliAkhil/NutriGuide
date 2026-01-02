import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { User, Menu, X, FileText, Calculator } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const Navbar = () => {
  const navigate = useNavigate();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = React.useState(false);

  // Only Profile link, Home via Logo
  const navItems = [
    { name: 'Profile', path: '/profile', icon: User },
    { name: 'BMI Calc', path: '/bmi', icon: Calculator }
  ];

  return (
    <>
      {/* Desktop Navigation */}
      <motion.nav
        initial={{ y: -100 }}
        animate={{ y: 0 }}
        transition={{ duration: 0.5 }}
        className="desktop-nav glass-panel"
      >
        <div className="container nav-container">
          {/* Logo Container: Explicitly styled for visibility */}
          <div className="logo-container" onClick={() => navigate('/')}>
            <span className="logo-text">NutriGuide</span>
          </div>

          <div className="nav-links">
            {navItems.map((item) => (
              <NavLink
                key={item.name}
                to={item.path}
                className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
              >
                {item.name}
                {({ isActive }) => isActive && (
                  <motion.div className="active-dot" layoutId="navDot" />
                )}
              </NavLink>
            ))}
          </div>
        </div>
      </motion.nav>

      {/* Mobile Navigation */}
      <nav className="mobile-nav glass-panel">
        <div className="mobile-header">
          <div className="logo-container mobile-logo" onClick={() => navigate('/')}>
            <span className="logo-text">NutriGuide</span>
          </div>
          <button className="menu-btn" onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}>
            {isMobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>

        <AnimatePresence>
          {isMobileMenuOpen && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="mobile-menu"
            >
              {navItems.map((item) => (
                <NavLink
                  key={item.name}
                  to={item.path}
                  className={({ isActive }) => `mobile-link ${isActive ? 'active' : ''}`}
                  onClick={() => setIsMobileMenuOpen(false)}
                >
                  <item.icon size={20} />
                  {item.name}
                </NavLink>
              ))}
            </motion.div>
          )}
        </AnimatePresence>
      </nav>

      <style>{`
        /* Desktop styles */
        .desktop-nav {
          display: none;
          height: 80px;
          background: #000000; /* Pure Black Nav Background */
          border-bottom: 1px solid rgba(255, 255, 255, 0.1);
          position: sticky;
          top: 0;
          z-index: 100;
        }

        .nav-container {
          display: flex;
          align-items: center;
          justify-content: space-between;
          height: 100%;
          max-width: 1280px;
          margin: 0 auto;
          padding: 0 2rem;
        }

        /* 
          STRICT INSTRUCTION: 
          - Light Black Container 
          - Green Text 
          - Shadow 
        */
        .logo-container {
          background-color: #2c2c2c; /* distinct light black/dark grey */
          padding: 0.6rem 1.5rem;
          border-radius: 12px;
          box-shadow: 0 4px 15px rgba(0,0,0,0.8); /* Strong shadow */
          cursor: pointer;
          border: 1px solid rgba(255,255,255,0.1);
          transition: transform 0.2s;
          display: flex;
          align-items: center;
          justify-content: center;
        }
        .logo-container:hover {
            background-color: #333333;
            transform: scale(1.05);
            border-color: #10b981;
        }

        .logo-text {
          font-family: 'Outfit', sans-serif;
          font-weight: 800;
          font-size: 1.6rem;
          color: #10b981; /* Bright Emerald Green */
          letter-spacing: -0.5px;
          text-shadow: 0 2px 5px rgba(0,0,0,0.5);
        }

        .nav-links {
          display: flex;
          gap: 2.5rem;
        }

        .nav-link {
          position: relative;
          font-weight: 600;
          color: #cccccc;
          transition: color 0.2s;
          padding: 0.5rem 0;
          font-size: 1.1rem;
        }
        .nav-link:hover { color: #ffffff; }
        .nav-link.active { color: #ffffff; }

        .active-dot {
          position: absolute;
          bottom: -4px;
          left: 0;
          right: 0;
          height: 3px;
          background: var(--primary);
          border-radius: 2px;
          box-shadow: 0 0 10px var(--primary);
        }

        /* Mobile styles */
        .mobile-nav {
          display: block;
          position: fixed;
          top: 0; 
          left: 0;
          right: 0;
          background: #000000;
          z-index: 100;
          border-bottom: 1px solid rgba(255,255,255,0.1);
        }
        
        .mobile-header {
           display: flex;
           justify-content: space-between;
           align-items: center;
           padding: 1rem 1.5rem;
           height: 70px;
        }

        .menu-btn {
           background: transparent;
           color: white;
           padding: 0.5rem;
        }

        .mobile-menu {
           border-top: 1px solid rgba(255,255,255,0.1);
           overflow: hidden;
           background: #111111;
        }

        .mobile-link {
           display: flex;
           align-items: center;
           gap: 1rem;
           padding: 1.2rem 2rem;
           color: #cbd5e1;
           border-bottom: 1px solid rgba(255,255,255,0.05);
           font-size: 1.1rem;
           font-weight: 600;
        }
        .mobile-link.active {
           color: var(--primary);
           background: rgba(255, 255, 255, 0.05);
        }

        @media (min-width: 768px) {
          .desktop-nav { display: block; }
          .mobile-nav { display: none; }
        }
      `}</style>
    </>
  );
};

export default Navbar;
