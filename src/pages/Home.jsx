import { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence, useScroll, useTransform, useReducedMotion } from 'framer-motion';
import Modal from '../components/Modal';
import Loader from '../components/Loader';
import Globe from '../components/Globe';
import {
  Reveal, SplitHeadline, ScrollHighlight, CountUp, Magnetic,
  DragCarousel, Tile, SectionHead, EASE_OUT,
} from '../components/ed/primitives';
import profileImage from '../assets/banner.png';
import ResumeFile from '../assets/resumes/resume_1.pdf';
import {
  defaultTechnologies, defaultInterpersonalSkills, defaultEducation,
  defaultAchievements, defaultExperiences, defaultFaqs,
} from '../utils/defaultData';
import { mapProfileData } from '../mappers/profileMapper.js';
import { fetchProfile } from '../fetches/fetchProfile';
import { fetchFaqs } from '../fetches/fetchFaqs';
import { fetchExperiences } from '../fetches/fetchExperiences';
import { fetchTechnologies } from '../fetches/fetchTechnologies';
import { fetchEducation } from '../fetches/fetchEducation';
import { fetchAchievements } from '../fetches/fetchAchievements';

const HERO_STATEMENT = 'I design and ship reliable, intelligent software, from real-time fraud-prevention systems to clean, fast interfaces, and I turn complex problems into products people trust.';

const STEPS = [
  { t: 'Understand the problem', d: 'Start with the people and the constraints. I map requirements, failure modes and what “done” actually means before a line of code exists.' },
  { t: 'Design the system', d: 'Service boundaries, data flow and contracts first-gRPC, Kafka streams and state machines drawn out so the architecture holds up at scale.' },
  { t: 'Build in small steps', d: 'Spring Boot microservices and React interfaces shipped in thin, reviewable slices, with AI tools as a pair-never as a substitute for judgment.' },
  { t: 'Test what matters', d: 'JUnit coverage on the logic that can hurt you, plus realistic data so fraud, edge cases and race conditions surface early.' },
  { t: 'Ship and containerize', d: 'Docker-based, repeatable deployments on AWS so what runs on my laptop is what runs in production.' },
  { t: 'Observe and improve', d: 'Metrics, tracing and dashboards with Micrometer close the loop-every release teaches the next one.' },
];

const Hero = ({ profileData, roles }) => {
  const reduce = useReducedMotion();
  const [roleIndex, setRoleIndex] = useState(0);
  const heroRef = useRef(null);
  const { scrollYProgress: heroProgress } = useScroll({ target: heroRef, offset: ['start start', 'end start'] });
  const mediaScale = useTransform(heroProgress, [0, 1], [1.3, 1.5]);
  const mediaRadius = useTransform(heroProgress, [0, 0.6], [40, 12]);
  const titleY = useTransform(heroProgress, [0, 1], [0, reduce ? 0 : -120]);
  const blobY = useTransform(heroProgress, [0, 1], [0, reduce ? 0 : 200]);

  useEffect(() => {
    if (roles.length < 2) return;
    const id = setInterval(() => setRoleIndex((i) => (i + 1) % roles.length), 2600);
    return () => clearInterval(id);
  }, [roles.length]);

  return (
    <>
      {/* ───────── HERO ───────── */}
      <section ref={heroRef} className="relative" style={{ minHeight: '100svh', paddingTop: 'clamp(7rem, 14vh, 10rem)' }}>
        <motion.div className="ed-blob" style={{ width: 460, height: 460, background: 'var(--accent-a)', top: '4%', left: '-8%', y: blobY }} />
        <motion.div className="ed-blob" style={{ width: 380, height: 380, background: 'var(--accent-b)', top: '30%', right: '-6%', y: blobY, animationDelay: '-6s' }} />

        <div className="ed-wrap relative">
          <motion.p
            className="ed-eyebrow mb-6 flex items-center gap-3"
            initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, ease: EASE_OUT }}
          >
            <span className="relative flex h-2.5 w-2.5">
              <span className="absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-70 animate-ping" />
              <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-emerald-500" />
            </span>
            Available for freelance &amp; full-time
          </motion.p>

          <motion.div style={{ y: titleY }}>
            <h1 className="ed-display" style={{ fontSize: 'clamp(3.2rem, 11.5vw, 11rem)' }}>
              {['Software', 'that', 'makes'].map((w, i) => (
                <span key={w} style={{ display: 'inline-block', overflow: 'hidden', verticalAlign: 'top', paddingBottom: '0.1em', marginBottom: '-0.1em' }}>
                  <motion.span
                    style={{ display: 'inline-block' }}
                    initial={{ y: reduce ? 0 : '110%', opacity: reduce ? 0 : 1 }} animate={{ y: 0, opacity: 1 }}
                    transition={{ duration: 1, delay: 0.15 + i * 0.09, ease: EASE_OUT }}
                  >{w}&nbsp;</motion.span>
                </span>
              ))}
              <br />
              <span style={{ display: 'inline-block', overflow: 'hidden', verticalAlign: 'top', paddingBottom: '0.1em', marginBottom: '-0.1em' }}>
                <motion.span
                  style={{ display: 'inline-block', fontStyle: 'italic', fontFamily: "'Getaway Car', 'Inter Tight', sans-serif", background: 'linear-gradient(90deg,var(--accent-a),var(--accent-b),var(--accent-a))', backgroundSize: '200% auto', WebkitBackgroundClip: 'text', backgroundClip: 'text', color: 'transparent', animation: 'shine 6s linear infinite' }}
                  initial={{ y: reduce ? 0 : '110%', opacity: reduce ? 0 : 1 }} animate={{ y: 0, opacity: 1 }}
                  transition={{ duration: 1, delay: 0.45, ease: EASE_OUT }}
                >ideas real.</motion.span>
              </span>
            </h1>
          </motion.div>

          <div className="mt-10 md:mt-14 grid gap-8 md:grid-cols-[1.1fr_1fr] items-end">
            <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.9, delay: 0.7, ease: EASE_OUT }}>
              <p style={{ fontSize: 'clamp(1.1rem, 1.8vw, 1.5rem)', color: 'var(--muted)', maxWidth: 560, lineHeight: 1.45 }}>
                {HERO_STATEMENT}
              </p>
              <p className="mt-5 flex items-center gap-3" style={{ fontSize: '1.05rem' }} aria-live="polite">
                <span style={{ color: 'var(--muted)' }}>I work as a</span>
                <span className="relative inline-block" style={{ height: '1.5em', minWidth: 220, overflow: 'hidden', verticalAlign: 'bottom' }}>
                  <AnimatePresence mode="wait">
                    <motion.span
                      key={roles[roleIndex % roles.length]}
                      className="absolute left-0 font-semibold"
                      initial={{ y: reduce ? 0 : '100%', opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: reduce ? 0 : '-100%', opacity: 0 }}
                      transition={{ duration: 0.45, ease: EASE_OUT }}
                    >{roles[roleIndex % roles.length]}</motion.span>
                  </AnimatePresence>
                </span>
              </p>
            </motion.div>
            <motion.div className="flex flex-wrap gap-3 md:justify-end" initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.9, delay: 0.85, ease: EASE_OUT }}>
              <Magnetic><Link to="/project" className="ed-pill">See my work <span className="ed-arrow">→</span></Link></Magnetic>
              <Magnetic><Link to="/contact" className="ed-pill ed-pill--ghost">Get in touch</Link></Magnetic>
              <Magnetic><a href={ResumeFile} download="latest_resume.pdf" className="ed-pill ed-pill--ghost">Resume</a></Magnetic>
            </motion.div>
          </div>

          {/* Hero media */}
          <motion.div
            className="relative mt-14 md:mt-20 overflow-hidden ed-grain"
            style={{ borderRadius: mediaRadius, height: 'clamp(320px, 62vh, 720px)', background: 'linear-gradient(135deg, rgba(68,188,255,0.28), rgba(153,237,195,0.28)), var(--bg-soft)' }}
            initial={{ opacity: 0, y: 80, scale: 0.96 }} animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 1.3, delay: 0.5, ease: EASE_OUT }}
          >
            <motion.img
              src={profileData.banner || profileImage}
              alt={`${profileData.fullName} portrait`}
              className="absolute inset-0 w-full h-full object-contain"
              style={{ scale: mediaScale, transformOrigin: '50% 42%' }}
            />
            <div className="absolute inset-0" style={{ background: 'linear-gradient(to top, rgba(0,0,0,0.35), transparent 30%)' }} />
            <div className="absolute left-5 right-5 bottom-5 md:left-8 md:right-8 md:bottom-8 flex flex-wrap items-end justify-between gap-4">
              <div className="flex flex-wrap gap-2">
                {roles.map((r, i) => (
                  <motion.span
                    key={r}
                    className="px-4 py-2 rounded-full text-sm font-medium"
                    style={{ background: 'rgba(255,255,255,0.18)', backdropFilter: 'blur(14px)', WebkitBackdropFilter: 'blur(14px)', color: '#fff', border: '1px solid rgba(255,255,255,0.28)' }}
                    initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 1.2 + i * 0.12, duration: 0.7, ease: EASE_OUT }}
                  >{r}</motion.span>
                ))}
              </div>
              <motion.span className="hidden md:block text-white/80 text-sm" animate={{ y: [0, 6, 0] }} transition={{ repeat: Infinity, duration: 2.2, ease: 'easeInOut' }}>
                Scroll ↓
              </motion.span>
            </div>
          </motion.div>
        </div>
      </section>
    </>
  );
};

const Home = () => {
  const [openFAQ, setOpenFAQ] = useState(0);
  const [loading, setLoading] = useState(true);
  const [profile, setProfile] = useState(null);
  const [faqs, setFaqs] = useState([]);
  const [experiences, setExperiences] = useState([]);
  const [technologies, setTechnologies] = useState([]);
  const [interpersonalSkills, setInterpersonalSkills] = useState([]);
  const [education, setEducation] = useState([]);
  const [achievements, setAchievements] = useState([]);
  const [selectedModalData, setSelectedModalData] = useState(null);
  const [showLoadingScreen, setShowLoadingScreen] = useState(() => {
    const last = localStorage.getItem('portfolioLoaderLastShown');
    if (!last) return true;
    const cache = parseInt(import.meta.env.VITE_LOADER_CACHE_DURATION) || 180000;
    return Date.now() - parseInt(last) > cache;
  });

  const profileData = mapProfileData(profile);
  const roles = profileData.roleTitles.length ? profileData.roleTitles : ['Software Engineer'];

  const handleLoadingComplete = () => {
    setShowLoadingScreen(false);
    localStorage.setItem('portfolioLoaderLastShown', Date.now().toString());
  };

  useEffect(() => {
    (async () => {
      const [p, f, e, t, edu, a] = await Promise.all([
        fetchProfile(), fetchFaqs(), fetchExperiences(), fetchTechnologies(), fetchEducation(), fetchAchievements(),
      ]);
      setProfile(p); setFaqs(f); setExperiences(e);
      setTechnologies(t.technicalSkills); setInterpersonalSkills(t.interpersonalSkills);
      setEducation(edu); setAchievements(a);
      setLoading(false);
    })();
  }, []);

  if (showLoadingScreen) return <Loader onLoadingComplete={handleLoadingComplete} />;
  if (loading) {
    return (
      <div className="loading-container">
        <div className="loading-text">Loading...</div>
      </div>
    );
  }

  const exps = experiences.length ? experiences : defaultExperiences;
  const edus = education.length ? education : defaultEducation;
  const achs = achievements.length ? achievements : defaultAchievements;
  const techs = technologies.length ? technologies : defaultTechnologies;
  const softs = interpersonalSkills.length ? interpersonalSkills : defaultInterpersonalSkills;
  const faqList = faqs.length ? faqs : defaultFaqs;

  const stats = [
    { to: 0.2, decimals: 1, prefix: 'Top ', suffix: '%', label: 'GATE 2023 CS & IT-AIR 370' },
    { to: 8.9, decimals: 2, suffix: '', label: 'CGPA at IIT Hyderabad (M.Tech, AI & ML)' },
    { to: techs.length, suffix: '+', label: 'Technologies in my toolbox' },
    { to: achs.length, suffix: '', label: 'Awards & publications worldwide' },
  ];

  return (
    <div className="ed-page min-h-screen overflow-x-clip">
      <Hero profileData={profileData} roles={roles} />

      {/* ───────── STATS ───────── */}
      <section className="ed-section">
        <div className="ed-wrap">
          <Reveal><p className="ed-eyebrow mb-10 text-center">A few numbers I’m proud of</p></Reveal>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-y-12 gap-x-6">
            {stats.map((s, i) => (
              <Reveal key={s.label} delay={i * 0.1} className="text-center">
                <div className="ed-display" style={{ fontSize: 'clamp(2.2rem, 5.2vw, 4.8rem)', whiteSpace: 'nowrap' }}>
                  <CountUp to={s.to} decimals={s.decimals} prefix={s.prefix} suffix={s.suffix} />
                </div>
                <p className="mt-3 mx-auto" style={{ color: 'var(--muted)', maxWidth: 220, fontSize: '0.95rem' }}>{s.label}</p>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ───────── ABOUT ───────── */}
      <section id="about" className="ed-section" style={{ background: 'var(--bg-soft)' }}>
        <div className="ed-wrap grid gap-12 lg:grid-cols-[1fr_1.6fr] items-start">
          <div className="lg:sticky lg:top-28">
            <SplitHeadline text={`Hi, I’m ${profileData.firstName}.`} className="ed-display" style={{ fontSize: 'clamp(2.8rem, 6vw, 5.5rem)' }} />
          </div>
          <div>
            <ScrollHighlight
              className="ed-display"
              style={{ fontSize: 'clamp(1.6rem, 3.2vw, 2.8rem)', lineHeight: 1.18, letterSpacing: '-0.025em' }}
              text={`${profileData.bio} ${HERO_STATEMENT}`}
            />
            <Reveal delay={0.1} className="mt-10"><Link to="/contact" className="ed-link">Let’s talk <span className="ed-arrow">→</span></Link></Reveal>
          </div>
        </div>
      </section>

      {/* ───────── EXPERIENCE ───────── */}
      <section className="ed-section">
        <div className="ed-wrap">
          <SectionHead eyebrow="Experience" title="Build things that matter." sub="Production systems where real money, real users and real risk are on the line." />
          <DragCarousel>
            {exps.map((e, i) => <Tile key={i} item={e} index={i} onOpen={setSelectedModalData} width={440} />)}
          </DragCarousel>
        </div>
      </section>

      {/* ───────── SKILLS UNIVERSE (dark stage) ───────── */}
      <section className="relative overflow-hidden" style={{ background: '#050505', color: '#f5f5f2', paddingTop: 'clamp(4.5rem,9vw,8rem)', paddingBottom: 'clamp(3rem,6vw,5rem)' }}>
        <div className="ed-blob" style={{ width: 520, height: 520, background: '#44bcff', top: '-10%', left: '10%', opacity: 0.25 }} />
        <div className="ed-blob" style={{ width: 420, height: 420, background: '#99edc3', bottom: '-10%', right: '5%', opacity: 0.18, animationDelay: '-7s' }} />
        <div className="ed-wrap relative">
          <div className="mb-8 md:mb-12" style={{ maxWidth: 900 }}>
            <Reveal><p className="ed-eyebrow mb-5" style={{ color: '#9a9a9a' }}>Skills universe</p></Reveal>
            <SplitHeadline text="Everything you need on one engineer." className="ed-display" style={{ fontSize: 'clamp(2.6rem, 7vw, 6rem)' }} />
          </div>
          <Reveal y={60} style={{ position: 'relative', zIndex: 0, isolation: 'isolate' }}><Globe skills={[...techs, ...softs]} title="" /></Reveal>
        </div>
      </section>

      {/* ───────── PROCESS ───────── */}
      <section className="ed-section">
        <div className="ed-wrap">
          <SectionHead title="How I build software." sub="Six steps from a blank page to a system you can trust." />
          <div>
            {STEPS.map((s, i) => (
              <motion.div
                key={s.t}
                className="grid gap-4 md:grid-cols-[120px_1fr_1.3fr] items-baseline py-8 md:py-10 group"
                style={{ borderTop: '1px solid var(--line)', borderBottom: i === STEPS.length - 1 ? '1px solid var(--line)' : 'none' }}
                initial={{ opacity: 0, x: -30 }} whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true, amount: 0.5 }} transition={{ duration: 0.7, delay: 0.05, ease: EASE_OUT }}
              >
                <span className="ed-display" style={{ fontSize: '1.2rem', color: 'var(--muted)' }}>{String(i + 1).padStart(2, '0')}</span>
                <h3 className="ed-display" style={{ fontSize: 'clamp(1.6rem, 3vw, 2.5rem)', lineHeight: 1.05 }}>{s.t}</h3>
                <p style={{ color: 'var(--muted)', lineHeight: 1.6, fontSize: '1.02rem' }}>{s.d}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ───────── EDUCATION ───────── */}
      <section className="ed-section" style={{ background: 'var(--bg-soft)' }}>
        <div className="ed-wrap">
          <SectionHead eyebrow="Education" title="Always learning, formally and otherwise." />
          <DragCarousel>
            {edus.map((e, i) => <Tile key={i} item={e} index={i + 2} onOpen={setSelectedModalData} width={420} />)}
          </DragCarousel>
        </div>
      </section>

      {/* ───────── ACHIEVEMENTS ───────── */}
      <section className="ed-section">
        <div className="ed-wrap">
          <SectionHead eyebrow="Recognition" title="Moments worth celebrating." sub="Research, competitions and exchange programs that shaped how I work." />
          <div className="grid gap-6 md:grid-cols-2">
            {achs.map((a, i) => (
              <motion.a
                key={i}
                href={a.link}
                target="_blank"
                rel="noopener noreferrer"
                className="ed-tile ed-grain relative p-8 md:p-10 no-underline"
                style={{ color: 'var(--fg)', minHeight: 320, background: i % 3 === 0 ? 'linear-gradient(135deg, rgba(68,188,255,0.18), rgba(153,237,195,0.18))' : 'var(--card)', justifyContent: 'space-between' }}
                initial={{ opacity: 0, y: 40 }} whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.25 }} transition={{ duration: 0.8, delay: (i % 2) * 0.12, ease: EASE_OUT }}
              >
                <div>
                  <p className="ed-eyebrow mb-4">{a.subtitle}</p>
                  <h3 className="ed-display" style={{ fontSize: 'clamp(1.8rem, 3vw, 2.6rem)', lineHeight: 1.05 }}>{a.title}</h3>
                </div>
                <div>
                  <p className="mt-6" style={{ color: 'var(--muted)', lineHeight: 1.55, display: '-webkit-box', WebkitLineClamp: 4, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>{a.description}</p>
                  <span className="ed-link mt-6 ed-arrow-link">Read more <span className="ed-arrow">→</span></span>
                </div>
              </motion.a>
            ))}
          </div>
        </div>
      </section>

      {/* ───────── FAQ ───────── */}
      <section className="ed-section" style={{ background: 'var(--bg-soft)' }}>
        <div className="ed-wrap grid gap-12 lg:grid-cols-[1fr_1.5fr]">
          <div>
            <Reveal><p className="ed-eyebrow mb-5">FAQ</p></Reveal>
            <SplitHeadline text="Questions, answered." className="ed-display" style={{ fontSize: 'clamp(2.6rem, 6vw, 5rem)' }} />
          </div>
          <div>
            {faqList.map((f, i) => {
              const open = openFAQ === i;
              return (
                <Reveal key={i} delay={i * 0.05} y={20} style={{ borderTop: '1px solid var(--line)' }}>
                  <button
                    className="w-full flex items-center justify-between gap-6 text-left py-6"
                    style={{ color: 'var(--fg)' }}
                    aria-expanded={open}
                    onClick={() => setOpenFAQ(open ? null : i)}
                  >
                    <span className="ed-display" style={{ fontSize: 'clamp(1.2rem, 2vw, 1.6rem)', lineHeight: 1.15 }}>{f.question}</span>
                    <motion.span
                      animate={{ rotate: open ? 45 : 0 }} transition={{ duration: 0.3, ease: EASE_OUT }}
                      className="flex-shrink-0 flex items-center justify-center rounded-full"
                      style={{ width: 40, height: 40, border: '1px solid var(--line)', fontSize: '1.4rem', lineHeight: 1 }}
                    >+</motion.span>
                  </button>
                  <AnimatePresence initial={false}>
                    {open && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.4, ease: EASE_OUT }} style={{ overflow: 'hidden' }}
                      >
                        <p className="pb-7 pr-12" style={{ color: 'var(--muted)', lineHeight: 1.65, maxWidth: 680 }}>{f.answer}</p>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </Reveal>
              );
            })}
            <div style={{ borderTop: '1px solid var(--line)' }} />
          </div>
        </div>
      </section>

      {/* ───────── CLOSING CTA ───────── */}
      <section className="relative overflow-hidden text-center ed-grain" style={{ background: '#050505', color: '#f5f5f2', padding: 'clamp(6rem,14vw,12rem) 0' }}>
        <div className="ed-blob" style={{ width: 600, height: 600, background: '#44bcff', top: '-20%', left: '-10%', opacity: 0.3 }} />
        <div className="ed-blob" style={{ width: 500, height: 500, background: '#99edc3', bottom: '-25%', right: '-5%', opacity: 0.25, animationDelay: '-8s' }} />
        <div className="ed-wrap relative">
          <Reveal><p className="ed-eyebrow mb-6" style={{ color: '#9a9a9a' }}>Let’s work together</p></Reveal>
          <SplitHeadline text="Start your project today." className="ed-display" style={{ fontSize: 'clamp(3rem, 10vw, 9rem)' }} />
          <Reveal delay={0.3} className="mt-12 flex flex-wrap justify-center gap-3">
            <Magnetic strength={0.35}><Link to="/inquire" className="ed-pill" style={{ background: '#f5f5f2', color: '#0a0a0a', borderColor: '#f5f5f2' }}>Make an inquiry <span className="ed-arrow">→</span></Link></Magnetic>
            <Magnetic strength={0.35}><Link to="/contact" className="ed-pill" style={{ background: 'transparent', color: '#f5f5f2', borderColor: 'rgba(255,255,255,0.3)' }}>Contact details</Link></Magnetic>
          </Reveal>
          <Reveal delay={0.45}><p className="mt-20" style={{ color: '#7a7a7a', fontSize: '0.85rem' }}>© {new Date().getFullYear()} {profileData.fullName}. Designed &amp; built with React, Framer Motion and Three.js.</p></Reveal>
        </div>
      </section>

      {selectedModalData && (
        <Modal
          isOpen
          onClose={() => setSelectedModalData(null)}
          title={selectedModalData.title}
          subtitle={selectedModalData.subtitle}
          duration={selectedModalData.duration}
          description={selectedModalData.description}
          image={selectedModalData.image}
          icon={selectedModalData.icon}
          metric={selectedModalData.metric}
          label={selectedModalData.label}
          link={selectedModalData.link}
          technologies={selectedModalData.technologies}
          points={selectedModalData.points}
        />
      )}
    </div>
  );
};

export default Home;
