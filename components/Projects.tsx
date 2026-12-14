'use client';

import { useRef, useState, useLayoutEffect, useEffect, useCallback } from 'react';
import Image from 'next/image';
import { useSectionAnimation } from '@/hooks/use-section-animation';

/* ─── Avoid useLayoutEffect SSR warning ─── */
const useIsomorphicLayoutEffect =
  typeof window !== 'undefined' ? useLayoutEffect : useEffect;

/* ─── Project data ─── */
const projects = [
  {
    title: 'Workforce Pulse',
    company: 'Personal Project',
    description:
      'A COO-facing workforce analytics dashboard that ingests messy CSV/JSON employee data, normalizes ~50 app aliases, ~64 task spellings, and 4 compensation schemas, then surfaces recoverable hours and ₹INR/month through task-specific recoverability factors.',
    highlights: [
      'Weighted automation priority scoring (0–100) across 21 task categories',
      'Auditable data pipeline with cleaning summaries & anomaly detection',
      'LLM-powered executive assistant with strict source citations',
      'Executive PDF export, cross-filtering & code-split chart loading',
      'Task-specific recoverability factors (15%–70%) instead of flat rates',
    ],
    tech: ['Next.js', 'TypeScript', 'Tailwind CSS', 'Recharts', 'Zod', 'PapaParse', 'jsPDF', 'OpenAI API'],
    category: 'Analytics',
    color: '#e040fb',
    link: 'https://workforce-pulse-seven.vercel.app',
    image: 'https://res.cloudinary.com/dzbzwyksl/image/upload/v1782732606/0913971a-8070-4d9b-b6ea-de512786c8cf.png',
  },
  {
    title: 'Chat with Website',
    company: 'Personal Project',
    description:
      'A RAG-powered web app that crawls any website, extracts and chunks readable text, builds an in-memory vector index using embeddings, and lets you ask questions with source-cited answers — all through a polite, scoped crawling pipeline.',
    highlights: [
      'Scoped BFS crawler with robots.txt compliance & 700ms polite delay',
      'Cheerio-based boilerplate stripping (navs, footers, cookie banners)',
      'In-memory cosine-similarity vector search over embedded chunks',
      'Anti-hallucination grounding — answers cite sources or say "I don\'t know"',
      'CLI eval script for retrieval quality sanity checks',
    ],
    tech: ['Next.js', 'TypeScript', 'Tailwind CSS', 'Cheerio', 'OpenAI SDK', 'Gemini API'],
    category: 'AI / RAG',
    color: '#06b6d4',
    link: 'https://webcrawl-red.vercel.app/',
    image: 'https://res.cloudinary.com/dzbzwyksl/image/upload/v1782732119/58d72fed-cd4e-4dc5-a712-e41a9d089f6e_a1k4rb.png',
  },
  {
    title: 'File Converter',
    company: 'Codage Habitation',
    description:
      'A web-based file converter for efficient transformation and management of various file formats including PDF, DOCX, images, and audio/video files.',
    highlights: [
      'Built responsive frontend with TypeScript & React',
      'Designed secure backend with cloud API integration',
      'Seamless cross-platform access via Dropbox & Google APIs',
    ],
    tech: ['React', 'TypeScript', 'Node.js', 'Express.js', 'Dropbox API', 'Google API'],
    category: 'Full Stack',
    color: '#00f5ff',
    link: 'https://fileconverter-6uso.vercel.app/',
    image: 'https://res.cloudinary.com/dzbzwyksl/image/upload/v1782733345/3a64fed0-4074-4b47-a3a7-399705f8e45a.png',
  },
  {
    title: 'InvyTrack',
    company: 'Webcreta Technologies Pvt. Ltd.',
    description:
      'A MERN stack dashboard application designed to help organizations manage their inventory, specifically tracking and managing expiration dates of perishable items.',
    highlights: [
      'Real-time expiration date tracking system',
      'Interactive inventory dashboard with analytics',
      'MERN stack architecture with optimized queries',
    ],
    tech: ['MongoDB', 'Express.js', 'React.js', 'Node.js', 'HTML', 'CSS', 'JavaScript'],
    category: 'Dashboard',
    color: '#10b981',
    link: 'https://invy-track-project.vercel.app/',
    image: 'https://res.cloudinary.com/dzbzwyksl/image/upload/v1782733135/acdb243c-1a66-4c38-af02-321c2bfc4283.png',
  },
  {
    title: 'GymFuel',
    company: 'Webcreta Technologies Pvt. Ltd.',
    description:
      'A comprehensive MERN stack dashboard platform for managing customer nutrition and diet plans with personalized meal tracking and progress monitoring.',
    highlights: [
      'Personalized diet plan management system',
      'Customer nutrition tracking and analytics',
      'Comprehensive dashboard with visual reporting',
    ],
    tech: ['MongoDB', 'Express.js', 'React.js', 'Node.js', 'HTML', 'CSS', 'JavaScript'],
    category: 'Health Tech',
    color: '#f59e0b',
    link: 'https://gymfuel-project.vercel.app/',
    image: 'https://images.pexels.com/photos/1552242/pexels-photo-1552242.jpeg?auto=compress&cs=tinysrgb&w=800',
  },
  {
    title: 'Flowboard — Full-Stack Kanban Task Manager',
    company: 'Personal Project',
    description:
      'A full-stack task management application for organizing projects with private boards, customizable workflows, and drag-and-drop tasks. Built with the MERN stack, it keeps work synchronized across signed-in sessions.',
    highlights: [
      'Built customizable Kanban boards with ready-to-use workflow templates.',
      'Added task priorities, due dates, labels, and comments.',
      'Implemented JWT authentication and account-based board access.',
      'Enabled live updates using Socket.IO and protected against conflicting edits.',
      'Designed light and dark themes with keyboard-accessible task movement.',
    ],
    tech: ['React', 'JavaScript', 'CSS', 'Node.js', 'Express', 'MongoDB', 'Mongoose', 'Socket.IO', 'Vite'],
    category: 'Full Stack',
    color: '#7c3aed',
    link: 'https://flowboard-blond.vercel.app/',
    image: 'https://res.cloudinary.com/dzbzwyksl/image/upload/v1782733937/d79b3412-dfb8-4e22-b235-898ee7db8b73.png',
  },
];

const categories = ['All', 'AI / RAG', 'Analytics', 'Full Stack', 'Dashboard', 'Health Tech'];
const headingText = 'Featured Work';

export default function Projects() {
  const sectionRef = useRef<HTMLElement>(null);
  const headingRef = useRef<HTMLDivElement>(null);
  const gridRef = useRef<HTMLDivElement>(null);
  const cardsRef = useRef<(HTMLDivElement | null)[]>([]);
  const [activeCategory, setActiveCategory] = useState('All');
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);

  // GSAP module refs for imperative animations (Flip, magnetic hover)
  const gsapRef = useRef<typeof import('gsap')['gsap'] | null>(null);
  const scrollTriggerRef = useRef<typeof import('gsap/ScrollTrigger')['ScrollTrigger'] | null>(null);
  const flipRef = useRef<typeof import('gsap/Flip')['Flip'] | null>(null);
  const flipStateRef = useRef<ReturnType<typeof import('gsap/Flip')['Flip']['getState']> | null>(null);
  const filterAnimationRef = useRef<gsap.core.Timeline | null>(null);
  const entranceRef = useRef<gsap.core.Tween | null>(null);
  const gridHeightRef = useRef(0);
  const hasFilteredRef = useRef(false);
  const prefersReducedMotion = useRef(false);


  /* ═══════════════════════════════════════════════
   * 1. Lazy-load GSAP + Flip when section nears viewport
   * ═══════════════════════════════════════════════ */
  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    const cards = cardsRef.current;
    let cancelled = false;

    // Track reduced motion preference
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    prefersReducedMotion.current = mq.matches;
    const onMotionChange = () => {
      prefersReducedMotion.current = mq.matches;
      if (mq.matches) {
        filterAnimationRef.current?.progress(1).kill();
        entranceRef.current?.progress(1);
        const cards = cardsRef.current.filter((card): card is HTMLDivElement => !!card);
        gsapRef.current?.killTweensOf(cards);
        gsapRef.current?.set(cards, { clearProps: 'transform' });
      }
    };
    mq.addEventListener('change', onMotionChange);

    const observer = new IntersectionObserver(
      async ([entry]) => {
        if (!entry.isIntersecting) return;
        observer.disconnect();
        try {
          const [{ gsap }, { ScrollTrigger }, flipModule] = await Promise.all([
            import('gsap'),
            import('gsap/ScrollTrigger'),
            import('gsap/Flip'),
          ]);
          if (cancelled) return;
          const Flip = flipModule.Flip;
          gsap.registerPlugin(ScrollTrigger, Flip);
          gsapRef.current = gsap;
          flipRef.current = Flip;
          scrollTriggerRef.current = ScrollTrigger;
        } catch {
          /* Animation failure must never hide content */
        }
      },
      { rootMargin: '200px 0px' }
    );

    observer.observe(el);
    return () => {
      cancelled = true;
      filterAnimationRef.current?.progress(1).kill();
      gsapRef.current?.killTweensOf(cards.filter(Boolean));
      observer.disconnect();
      mq.removeEventListener('change', onMotionChange);
    };
  }, []);

  /* ═══════════════════════════════════════════════
   * 2. Heading — text-split character reveal
   * ═══════════════════════════════════════════════ */
  useSectionAnimation(sectionRef, (gsap) => {
    const ctx = gsap.context(() => {
      // Section number label
      gsap.fromTo(
        '.projects-section-label',
        { y: 20, opacity: 0 },
        {
          y: 0, opacity: 1, duration: 0.6, ease: 'power3.out',
          scrollTrigger: { trigger: headingRef.current, start: 'top 85%' },
        }
      );

      // Individual characters with 3D flip-in
      gsap.fromTo(
        '.projects-char',
        { y: 80, opacity: 0, rotateX: -90 },
        {
          y: 0, opacity: 1, rotateX: 0,
          duration: 0.8, stagger: 0.03, ease: 'back.out(1.7)',
          scrollTrigger: { trigger: headingRef.current, start: 'top 85%' },
        }
      );

      // Subtitle slide up
      gsap.fromTo(
        '.projects-subtitle',
        { y: 30, opacity: 0 },
        {
          y: 0, opacity: 1, duration: 0.8, delay: 0.4, ease: 'power3.out',
          scrollTrigger: { trigger: headingRef.current, start: 'top 85%' },
        }
      );

      // Filter tabs cascade
      gsap.fromTo(
        '.filter-tab',
        { y: 20, opacity: 0 },
        {
          y: 0, opacity: 1, duration: 0.5, stagger: 0.06, delay: 0.5, ease: 'power3.out',
          scrollTrigger: { trigger: headingRef.current, start: 'top 85%' },
        }
      );
    }, sectionRef);
    return () => ctx.revert();
  });

  /* ═══════════════════════════════════════════════
   * 3. Cards — directional grid stagger (center-outward)
   * ═══════════════════════════════════════════════ */
  useSectionAnimation(sectionRef, (gsap) => {
    if (hasFilteredRef.current) return () => {};
    const ctx = gsap.context(() => {
      entranceRef.current = gsap.fromTo(
        '.project-card-slot',
        { y: 80, opacity: 0, scale: 0.92 },
        {
          y: 0, opacity: 1, scale: 1,
          duration: 0.8,
          stagger: {
            each: 0.1,
            from: 'center',
            grid: 'auto',
          },
          ease: 'expo.out',
          scrollTrigger: {
            trigger: gridRef.current,
            start: 'top 85%',
          },
        }
      );
    }, sectionRef);
    return () => ctx.revert();
  });

  /* ═══════════════════════════════════════════════
   * 4. Category filter — GSAP Flip transition
   * ═══════════════════════════════════════════════ */
  const refreshFollowingSections = useCallback(() => {
    const section = sectionRef.current;
    if (!section) return;

    // A global refresh temporarily resets the window scroll position. Only
    // sections below the resized grid need their trigger positions recalculated.
    scrollTriggerRef.current?.getAll().forEach((trigger) => {
      const target = trigger.trigger;
      if (target && !section.contains(target) &&
          (section.compareDocumentPosition(target) & Node.DOCUMENT_POSITION_FOLLOWING)) {
        trigger.refresh();
      }
    });
  }, []);

  const handleCategoryChange = useCallback(
    (cat: string) => {
      if (cat === activeCategory) return;
      hasFilteredRef.current = true;
      setHoveredIndex(null);

      // Settle interrupted animations before measuring the next layout.
      filterAnimationRef.current?.progress(1).kill();
      filterAnimationRef.current = null;
      entranceRef.current?.scrollTrigger?.kill();
      entranceRef.current?.progress(1).kill();
      const grid = gridRef.current;
      const gsap = gsapRef.current;
      const Flip = flipRef.current;
      flipStateRef.current = null;
      if (grid && gsap && Flip) {
        const cards = cardsRef.current.filter((card): card is HTMLDivElement => !!card);
        gsap.killTweensOf(cards);
        gsap.set(cards, { clearProps: 'transform' });
        cards.forEach((card) => {
          const glow = card.querySelector<HTMLElement>('.card-glow');
          if (glow) glow.style.background = 'transparent';
        });
        if (!prefersReducedMotion.current) {
          gridHeightRef.current = grid.getBoundingClientRect().height;
          flipStateRef.current = Flip.getState(grid.querySelectorAll('.project-card-slot'));
        }
      }
      setActiveCategory(cat);
    },
    [activeCategory]
  );

  useIsomorphicLayoutEffect(() => {
    const Flip = flipRef.current;
    const gsap = gsapRef.current;
    const state = flipStateRef.current;
    const grid = gridRef.current;
    flipStateRef.current = null;
    if (!Flip || !gsap || !state || !grid || prefersReducedMotion.current) {
      refreshFollowingSections();
      return;
    }

    const nextHeight = grid.getBoundingClientRect().height;
    const animation = Flip.from(state, {
      targets: grid.querySelectorAll('.project-card-slot'),
      duration: 0.55,
      ease: 'power3.inOut',
      stagger: 0.035,
      // Only exiting cards leave the flow; visible cards retain the grid size.
      absoluteOnLeave: true,
      onComplete: refreshFollowingSections,
      scale: true,
      onEnter: (elements) => gsap.fromTo(elements,
        { opacity: 0, scale: 0.94, y: 24 },
        { opacity: 1, scale: 1, y: 0, duration: 0.4, stagger: 0.035, ease: 'power3.out' }),
      onLeave: (elements) => gsap.to(elements,
        { opacity: 0, scale: 0.94, duration: 0.2, ease: 'power2.out' }),
    });
    animation.fromTo(grid,
      { height: gridHeightRef.current },
      { height: nextHeight, duration: 0.55, ease: 'power3.inOut', clearProps: 'height' }, 0);
    filterAnimationRef.current = animation;
  }, [activeCategory, refreshFollowingSections]);

  /* ═══════════════════════════════════════════════
   * 5. Magnetic 3D hover + cursor-following glow
   * ═══════════════════════════════════════════════ */
  const handleMouseMove = useCallback(
    (e: React.MouseEvent<HTMLDivElement>, index: number) => {
      if (prefersReducedMotion.current || filterAnimationRef.current?.isActive()) return;
      const gsap = gsapRef.current;
      const card = cardsRef.current[index];
      if (!gsap || !card) return;

      const rect = card.getBoundingClientRect();
      const x = e.clientX - rect.left - rect.width / 2;
      const y = e.clientY - rect.top - rect.height / 2;

      // Subtle magnetic pull + 3D tilt
      gsap.to(card, {
        x: x * 0.04,
        y: y * 0.04,
        rotateX: -y * 0.02,
        rotateY: x * 0.02,
        duration: 0.4,
        ease: 'power2.out',
        overwrite: 'auto',
      });

      // Cursor-following radial glow
      const glow = card.querySelector('.card-glow') as HTMLElement;
      if (glow) {
        glow.style.background = `radial-gradient(600px circle at ${e.clientX - rect.left}px ${e.clientY - rect.top}px, rgba(0,245,255,0.06), transparent 40%)`;
      }
    },
    []
  );

  const handleMouseLeave = useCallback((index: number) => {
    const gsap = gsapRef.current;
    const card = cardsRef.current[index];
    if (!gsap || !card) {
      setHoveredIndex(null);
      return;
    }

    if (prefersReducedMotion.current || filterAnimationRef.current?.isActive()) {
      gsap.killTweensOf(card);
      gsap.set(card, { clearProps: 'transform' });
      setHoveredIndex(null);
      return;
    }

    // Spring-back with elastic ease
    gsap.to(card, {
      x: 0, y: 0, rotateX: 0, rotateY: 0,
      duration: 0.7,
      ease: 'elastic.out(1, 0.4)',
      overwrite: 'auto',
    });

    const glow = card.querySelector('.card-glow') as HTMLElement;
    if (glow) glow.style.background = 'transparent';

    setHoveredIndex(null);
  }, []);

  /* ═══════════════════════════════════════════════
   * Render
   * ═══════════════════════════════════════════════ */
  return (
    <section id="projects" ref={sectionRef} className="relative py-32 bg-[var(--bg-secondary)]">
      {/* Decorative glow left */}
      <div
        className="absolute top-1/2 left-0 w-96 h-96 pointer-events-none"
        style={{ background: 'radial-gradient(circle, rgba(0,245,255,0.04) 0%, transparent 70%)' }}
      />

      <div className="max-w-7xl mx-auto px-6">
        {/* ── Heading ── */}
        <div ref={headingRef} className="mb-12 text-center">
          <p className="projects-section-label text-[var(--cyan)] font-mono text-sm tracking-[0.25em] uppercase mb-3">
            04. Projects
          </p>
          <h2
            className="text-4xl sm:text-5xl font-bold text-[var(--text-primary)]"
            style={{ perspective: '800px' }}
          >
            {headingText.split('').map((char, i) => (
              <span
                key={i}
                className="projects-char"
                style={{
                  display: char === ' ' ? 'inline' : 'inline-block',
                  willChange: 'transform, opacity',
                }}
              >
                {char === ' ' ? '\u00A0' : char}
              </span>
            ))}
          </h2>
          <p className="projects-subtitle mt-4 text-[var(--text-secondary)] max-w-lg mx-auto">
            A selection of projects I&apos;ve built during my professional journey.
          </p>
        </div>

        {/* ── Filter tabs ── */}
        <div className="flex flex-wrap justify-center gap-3 mb-12">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => handleCategoryChange(cat)}
              aria-pressed={activeCategory === cat}
              type="button"
              className={`filter-tab px-5 py-2 text-sm font-medium rounded-full border transition-colors duration-300 ${
                activeCategory === cat
                  ? 'border-transparent text-[var(--bg-primary)] bg-[var(--cyan)] shadow-[0_0_20px_rgba(0,245,255,0.3)]'
                  : 'text-[var(--text-secondary)] border-[rgba(255,255,255,0.08)] hover:border-[rgba(0,245,255,0.25)] hover:text-[var(--cyan)]'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* ── Project cards grid ── */}
        <div
          ref={gridRef}
          className="project-grid relative grid md:grid-cols-2 lg:grid-cols-3 gap-6 content-start"
          style={{ perspective: '1000px', overflowAnchor: 'none' }}
        >
          {projects.map((project, i) => (
            <div
              key={project.title}
              data-flip-id={project.title}
              className="project-card-slot min-w-0 self-stretch"
              aria-hidden={activeCategory !== 'All' && project.category !== activeCategory}
              style={{
                display: activeCategory === 'All' || project.category === activeCategory ? 'block' : 'none',
                pointerEvents: activeCategory === 'All' || project.category === activeCategory ? undefined : 'none',
              }}
            >
              <div
                ref={(el) => { cardsRef.current[i] = el; }}
                className="project-card group relative flex flex-col h-full rounded-2xl bg-[var(--bg-card)] border border-[rgba(255,255,255,0.05)] overflow-hidden transition-shadow duration-400 hover:shadow-[0_20px_60px_rgba(0,0,0,0.5)]"
                style={{ transformStyle: 'preserve-3d', willChange: 'transform' }}
                onMouseMove={(e) => handleMouseMove(e, i)}
                onMouseEnter={() => setHoveredIndex(i)}
                onMouseLeave={() => handleMouseLeave(i)}
              >
                {/* Cursor-following glow overlay */}
                <div className="card-glow absolute inset-0 pointer-events-none z-10 rounded-2xl" />

                {/* Image */}
                <div className="relative h-48 overflow-hidden">
                  <Image
                    src={project.image}
                    alt={project.title}
                    fill
                    sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                    className="object-cover transition-transform duration-700 group-hover:scale-110"
                  />
                  <div
                    className="absolute inset-0 transition-opacity duration-300"
                    style={{
                      background: `linear-gradient(to bottom, transparent 40%, var(--bg-card) 100%)`,
                    }}
                  />
                  {/* Category badge */}
                  <span
                    className="absolute top-4 right-4 px-3 py-1 text-xs font-semibold rounded-full backdrop-blur-sm"
                    style={{
                      background: `${project.color}20`,
                      color: project.color,
                      border: `1px solid ${project.color}40`,
                    }}
                  >
                    {project.category}
                  </span>
                </div>

                <div className="p-6 flex flex-col flex-1">
                  {/* Title */}
                  <div className="mb-1">
                    <h3 className="text-xl font-bold text-[var(--text-primary)] group-hover:text-[var(--cyan)] transition-colors duration-200">
                      {project.title}
                    </h3>
                    <p className="text-xs text-[var(--text-muted)] mt-0.5 font-mono">{project.company}</p>
                  </div>

                  <p className="text-[var(--text-secondary)] text-sm leading-relaxed mt-3 mb-4">
                    {project.description}
                  </p>

                  {/* Highlights */}
                  <ul className="space-y-1.5 mb-5">
                    {project.highlights.map((h) => (
                      <li key={h} className="flex items-start gap-2 text-xs text-[var(--text-muted)]">
                        <span style={{ color: project.color }} className="mt-0.5 flex-shrink-0">▸</span>
                        {h}
                      </li>
                    ))}
                  </ul>

                  {/* Tech stack */}
                  <div className="flex flex-wrap gap-1.5 pt-4 mt-auto border-t border-[rgba(255,255,255,0.05)]">
                    {project.tech.map((t) => (
                      <span
                        key={t}
                        className="px-2 py-0.5 text-xs rounded-md font-mono"
                        style={{
                          background: `${project.color}0d`,
                          color: project.color,
                          border: `1px solid ${project.color}25`,
                        }}
                      >
                        {t}
                      </span>
                    ))}
                  </div>

                  {/* Live link */}
                  {project.link && (
                    <a
                      href={project.link}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 mt-4 px-4 py-2 text-xs font-semibold rounded-full transition-all duration-300 hover:scale-105"
                      style={{
                        background: `${project.color}18`,
                        color: project.color,
                        border: `1px solid ${project.color}40`,
                      }}
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" /><polyline points="15 3 21 3 21 9" /><line x1="10" y1="14" x2="21" y2="3" /></svg>
                      Live Demo
                    </a>
                  )}
                </div>

                {/* Border glow on hover */}
                <div
                  className="absolute inset-0 rounded-2xl pointer-events-none transition-opacity duration-300"
                  style={{
                    border: `1px solid ${project.color}`,
                    opacity: hoveredIndex === i ? 0.25 : 0,
                  }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
