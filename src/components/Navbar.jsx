import { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { motion, AnimatePresence, useScroll, useSpring, useMotionValueEvent } from 'framer-motion';
import ThemeToggle from './ThemeToggle';
import PortfolioIcon from '../assets/logo.png';
import ResumeFile from '../assets/resumes/resume_1.pdf';

const LINKS = [
  { to: '/', label: 'Home' },
  { to: '/project', label: 'Projects' },
  { to: '/contact', label: 'Contact' },
  { to: '/inquire', label: 'Inquire' },
];

const Navbar = () => {
  const { pathname } = useLocation();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [hidden, setHidden] = useState(false);
  const { scrollY, scrollYProgress } = useScroll();
  const solid = scrolled || open || pathname !== '/';
  const progress = useSpring(scrollYProgress, { stiffness: 140, damping: 28, restDelta: 0.001 });

  useMotionValueEvent(scrollY, 'change', (y) => {
    const prev = scrollY.getPrevious() ?? 0;
    setScrolled(y > 24);
    setHidden(y > 480 && y > prev && !open);
  });

  useEffect(() => { setOpen(false); }, [pathname]);

  return (
    <motion.header
      className="fixed top-0 inset-x-0 z-50"
      animate={{ y: hidden ? '-110%' : 0 }}
      transition={{ duration: 0.4, ease: [0.23, 1, 0.32, 1] }}
      style={{ fontFamily: "'Inter', sans-serif" }}
    >
      <div
        style={{
          background: solid ? 'color-mix(in srgb, var(--bg) 78%, transparent)' : 'transparent',
          backdropFilter: solid ? 'blur(18px) saturate(160%)' : 'none',
          WebkitBackdropFilter: solid ? 'blur(18px) saturate(160%)' : 'none',
          borderBottom: `1px solid ${solid ? 'var(--line)' : 'transparent'}`,
          transition: 'background 300ms ease, border-color 300ms ease',
        }}
      >
        <div className="ed-wrap flex items-center justify-between" style={{ height: 72 }}>
          <Link to="/" className="flex items-center gap-3 no-underline" style={{ color: 'var(--fg)' }}>
            <span className="flex items-center justify-center overflow-hidden rounded-full" style={{ width: 40, height: 40, background: 'linear-gradient(135deg,var(--accent-a),var(--accent-b))' }}>
              <img src={PortfolioIcon} alt="" style={{ width: 28, height: 24, objectFit: 'contain' }} />
            </span>
            <span className="ed-display" style={{ fontSize: '1.25rem', letterSpacing: '-0.03em' }}>Pratik Yawalkar</span>
          </Link>

          <nav className="hidden md:flex items-center gap-1" aria-label="Primary">
            {LINKS.map((l) => {
              const active = pathname === l.to;
              return (
                <Link
                  key={l.to}
                  to={l.to}
                  className="relative no-underline"
                  style={{ padding: '0.55rem 1.1rem', color: 'var(--fg)', fontSize: '0.95rem', fontWeight: active ? 600 : 500, opacity: active ? 1 : 0.7, transition: 'opacity 160ms ease' }}
                >
                  {active && (
                    <motion.span
                      layoutId="nav-pill"
                      className="absolute inset-0 rounded-full"
                      style={{ background: 'var(--bg-soft)', border: '1px solid var(--line)', zIndex: -1 }}
                      transition={{ type: 'spring', duration: 0.5, bounce: 0.2 }}
                    />
                  )}
                  {l.label}
                </Link>
              );
            })}
          </nav>

          <div className="hidden md:flex items-center gap-4">
            <ThemeToggle />
            <a href={ResumeFile} download="latest_resume.pdf" className="ed-pill" style={{ padding: '0.65rem 1.3rem' }}>Resume</a>
          </div>

          <button
            className="md:hidden flex flex-col items-center justify-center gap-[6px]"
            style={{ width: 44, height: 44, color: 'var(--fg)' }}
            onClick={() => setOpen((o) => !o)}
            aria-label={open ? 'Close menu' : 'Open menu'}
            aria-expanded={open}
          >
            <motion.span animate={{ rotate: open ? 45 : 0, y: open ? 4 : 0 }} style={{ width: 24, height: 2, background: 'currentColor', display: 'block' }} />
            <motion.span animate={{ rotate: open ? -45 : 0, y: open ? -4 : 0 }} style={{ width: 24, height: 2, background: 'currentColor', display: 'block' }} />
          </button>
        </div>

        <AnimatePresence>
          {open && (
            <motion.div
              className="md:hidden overflow-hidden"
              initial={{ height: 0 }} animate={{ height: 'auto' }} exit={{ height: 0 }}
              transition={{ duration: 0.4, ease: [0.77, 0, 0.175, 1] }}
            >
              <div className="ed-wrap flex flex-col pb-8 pt-2">
                {LINKS.map((l, i) => (
                  <motion.div key={l.to} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 + i * 0.06, duration: 0.5, ease: [0.23, 1, 0.32, 1] }}>
                    <Link to={l.to} className="ed-display block no-underline py-3" style={{ fontSize: '2.4rem', color: 'var(--fg)', opacity: pathname === l.to ? 1 : 0.6 }}>{l.label}</Link>
                  </motion.div>
                ))}
                <div className="flex items-center justify-between mt-6">
                  <ThemeToggle />
                  <a href={ResumeFile} download="latest_resume.pdf" className="ed-pill">Resume</a>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
      <motion.div style={{ scaleX: progress, transformOrigin: 'left', height: 2, background: 'linear-gradient(90deg,var(--accent-a),var(--accent-b))' }} />
    </motion.header>
  );
};

export default Navbar;
