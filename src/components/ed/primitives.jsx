import { useRef, useState, useEffect } from 'react';
import {
  motion, useInView, useScroll, useTransform, useSpring, useMotionValue,
  useReducedMotion, animate,
} from 'framer-motion';
import { processImageUrl } from '../../utils/helper';

export const EASE_OUT = [0.23, 1, 0.32, 1];

/** Fade + rise on scroll into view (plays once). */
export const Reveal = ({ children, delay = 0, y = 32, className = '', as = 'div', ...rest }) => {
  const reduce = useReducedMotion();
  const Tag = motion[as];
  return (
    <Tag
      className={className}
      initial={{ opacity: 0, y: reduce ? 0 : y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.8, delay, ease: EASE_OUT }}
      {...rest}
    >
      {children}
    </Tag>
  );
};

/** Headline whose words slide up out of a mask, staggered. */
export const SplitHeadline = ({ text, className = '', delay = 0, stagger = 0.05, as = 'h2', style }) => {
  const reduce = useReducedMotion();
  const Tag = motion[as];
  const words = text.split(' ');
  return (
    <Tag
      className={className}
      style={style}
      initial="hidden"
      whileInView="show"
      viewport={{ once: true, amount: 0.4 }}
      transition={{ staggerChildren: stagger, delayChildren: delay }}
      aria-label={text}
    >
      {words.map((w, i) => (
        <span key={i} aria-hidden style={{ display: 'inline-block', overflow: 'hidden', verticalAlign: 'top', paddingBottom: '0.12em', marginBottom: '-0.12em' }}>
          <motion.span
            style={{ display: 'inline-block' }}
            variants={{ hidden: { y: reduce ? 0 : '110%', opacity: reduce ? 0 : 1 }, show: { y: 0, opacity: 1 } }}
            transition={{ duration: 0.9, ease: EASE_OUT }}
          >
            {w}&nbsp;
          </motion.span>
        </span>
      ))}
    </Tag>
  );
};

/** Paragraph whose words light up as you scroll through it. */
export const ScrollHighlight = ({ text, className = '', style }) => {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 0.85', 'end 0.45'] });
  const words = text.split(' ');
  return (
    <p ref={ref} className={className} style={{ display: 'flex', flexWrap: 'wrap', columnGap: '0.28em', ...style }}>
      {words.map((w, i) => {
        const start = i / words.length;
        const end = start + 1 / words.length;
        return <Word key={i} progress={scrollYProgress} range={[start, end]}>{w}</Word>;
      })}
    </p>
  );
};
const Word = ({ children, progress, range }) => {
  const opacity = useTransform(progress, range, [0.18, 1]);
  return <motion.span style={{ opacity }}>{children}</motion.span>;
};

/** Number that counts up when scrolled into view. */
export const CountUp = ({ to, decimals = 0, prefix = '', suffix = '' }) => {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, amount: 0.6 });
  const [val, setVal] = useState(0);
  useEffect(() => {
    if (!inView) return;
    const c = animate(0, to, { duration: 2, ease: EASE_OUT, onUpdate: (v) => setVal(v) });
    return () => c.stop();
  }, [inView, to]);
  return <span ref={ref}>{prefix}{val.toFixed(decimals)}{suffix}</span>;
};

/** Infinite marquee; items duplicated for a seamless loop. */
export const Marquee = ({ items, className = '' }) => (
  <div className={`overflow-hidden ${className}`} aria-hidden>
    <div className="ed-marquee">
      {[...items, ...items].map((t, i) => (
        <span key={i} className="ed-display flex items-center whitespace-nowrap" style={{ fontSize: 'clamp(2.2rem, 6vw, 5rem)', paddingRight: '2.5rem', gap: '2.5rem' }}>
          {t}
          <span style={{ width: '0.4em', height: '0.4em', borderRadius: '50%', background: 'linear-gradient(135deg,var(--accent-a),var(--accent-b))', display: 'inline-block' }} />
        </span>
      ))}
    </div>
  </div>
);

/** Pill button / link that gently follows the cursor. */
export const Magnetic = ({ children, strength = 0.25 }) => {
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const sx = useSpring(x, { stiffness: 220, damping: 18 });
  const sy = useSpring(y, { stiffness: 220, damping: 18 });
  const onMove = (e) => {
    if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
    const r = e.currentTarget.getBoundingClientRect();
    x.set((e.clientX - (r.left + r.width / 2)) * strength);
    y.set((e.clientY - (r.top + r.height / 2)) * strength);
  };
  const reset = () => { x.set(0); y.set(0); };
  return (
    <motion.div style={{ x: sx, y: sy, display: 'inline-block' }} onMouseMove={onMove} onMouseLeave={reset}>
      {children}
    </motion.div>
  );
};

/** Tile image with graceful fallback when the remote URL fails. */
export const TileImage = ({ src, alt, seed = 0 }) => {
  const [failed, setFailed] = useState(false);
  const url = processImageUrl(src);
  const hue = (seed * 67 + 190) % 360;
  if (!url || failed) {
    return (
      <div
        className="ed-tile-img flex items-center justify-center"
        style={{ background: `linear-gradient(135deg, hsl(${hue} 80% 70%), hsl(${(hue + 60) % 360} 80% 55%))` }}
      >
        <span className="ed-display" style={{ fontSize: '4rem', color: 'rgba(255,255,255,0.9)' }}>
          {(alt || '?').trim().charAt(0).toUpperCase()}
        </span>
      </div>
    );
  }
  return <img className="ed-tile-img" src={url} alt={alt} loading="lazy" onError={() => setFailed(true)} />;
};

/** Draggable carousel with prev/next controls and progress. */
export const DragCarousel = ({ children }) => {
  const trackRef = useRef(null);
  const wrapRef = useRef(null);
  const x = useMotionValue(0);
  const [maxDrag, setMaxDrag] = useState(0);

  useEffect(() => {
    const measure = () => {
      if (!trackRef.current || !wrapRef.current) return;
      setMaxDrag(Math.max(0, trackRef.current.scrollWidth - wrapRef.current.clientWidth));
    };
    measure();
    window.addEventListener('resize', measure);
    return () => window.removeEventListener('resize', measure);
  }, [children]);

  const progress = useTransform(x, [0, -maxDrag || -1], [0, 1]);
  const go = (dir) => {
    const step = Math.min(wrapRef.current?.clientWidth ?? 400, 420) * dir;
    const next = Math.max(-maxDrag, Math.min(0, x.get() - step));
    animate(x, next, { type: 'spring', duration: 0.7, bounce: 0.15 });
  };

  return (
    <div>
      <div ref={wrapRef} style={{ overflow: 'hidden', cursor: maxDrag ? 'grab' : 'default' }}>
        <motion.div
          ref={trackRef}
          className="flex gap-5 md:gap-6"
          style={{ x, width: 'max-content', paddingBottom: 8 }}
          drag={maxDrag ? 'x' : false}
          dragConstraints={{ left: -maxDrag, right: 0 }}
          dragElastic={0.12}
          whileTap={{ cursor: 'grabbing' }}
        >
          {children}
        </motion.div>
      </div>
      <div className="flex items-center gap-6 mt-8">
        <div className="flex-1 h-px relative" style={{ background: 'var(--line)' }}>
          <motion.div style={{ scaleX: progress, transformOrigin: 'left', background: 'var(--fg)' }} className="absolute inset-x-0 -top-px h-[3px]" />
        </div>
        <div className="flex gap-2">
          {[-1, 1].map((d) => (
            <button
              key={d}
              onClick={() => go(d)}
              aria-label={d < 0 ? 'Previous' : 'Next'}
              className="ed-pill ed-pill--ghost"
              style={{ width: 48, height: 48, padding: 0, justifyContent: 'center' }}
            >
              {d < 0 ? '←' : '→'}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};

/** Large editorial card used in carousels. */
export const Tile = ({ item, index, onOpen, width = 380 }) => {
  const sub = item.subtitle;
  const body = item.points?.length ? item.points[0] : item.description;
  return (
    <motion.article
      className="ed-tile"
      style={{ width: `min(${width}px, 82vw)`, flexShrink: 0 }}
      initial={{ opacity: 0, y: 40 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.7, delay: Math.min(index, 4) * 0.08, ease: EASE_OUT }}
    >
      <div className="ed-tile-media">
        <TileImage src={item.image} alt={item.title} seed={index} />
      </div>
      <div className="flex flex-col flex-1" style={{ padding: '1.5rem 1.6rem 1.8rem', gap: '0.55rem' }}>
        {item.duration && <p className="ed-eyebrow" style={{ textTransform: 'none', letterSpacing: 0 }}>{item.duration}</p>}
        <h3 className="ed-display" style={{ fontSize: '1.7rem', lineHeight: 1.08 }}>{item.title}</h3>
        {sub && <p style={{ color: 'var(--muted)', fontSize: '0.95rem' }}>{sub}</p>}
        {body && (
          <p style={{ color: 'var(--muted)', fontSize: '0.95rem', lineHeight: 1.55, display: '-webkit-box', WebkitLineClamp: 3, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
            {body}
          </p>
        )}
        <div style={{ marginTop: 'auto', paddingTop: '1rem' }}>
          <button
            className="ed-link"
            onClick={() => (item.useModal && onOpen ? onOpen(item) : item.link && item.link !== '#' && window.open(item.link, '_blank', 'noopener'))}
          >
            Learn more <span className="ed-arrow">→</span>
          </button>
        </div>
      </div>
    </motion.article>
  );
};

/** Section heading block: eyebrow + split headline + optional sub. */
export const SectionHead = ({ eyebrow, title, sub, center = false }) => (
  <div className={`mb-12 md:mb-16 ${center ? 'text-center mx-auto' : ''}`} style={{ maxWidth: center ? 900 : 1000 }}>
    {eyebrow && <Reveal><p className="ed-eyebrow mb-5">{eyebrow}</p></Reveal>}
    <SplitHeadline text={title} className="ed-display" style={{ fontSize: 'clamp(2.6rem, 7vw, 6rem)' }} />
    {sub && <Reveal delay={0.2}><p className="mt-6" style={{ color: 'var(--muted)', fontSize: 'clamp(1.05rem, 1.6vw, 1.35rem)', maxWidth: 640, marginLeft: center ? 'auto' : 0, marginRight: center ? 'auto' : 0 }}>{sub}</p></Reveal>}
  </div>
);
