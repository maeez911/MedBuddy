import React, { useState, useRef, useCallback } from 'react';
import { motion } from 'framer-motion';
import { useAppContext } from '../context/AppContext';

const CHARS = 'MedBuddy'.split('');
const GLOW_RADIUS = 160;
const FADE_MS = 600;

export default function LandingPage() {
  const { beginExit, isExiting } = useAppContext();
  const [key, setKey] = useState('');
  const [glows, setGlows] = useState(CHARS.map(() => 0));
  const charRefs = useRef([]);

  const handleMouseMove = useCallback((e) => {
    setGlows(CHARS.map((_, i) => {
      const el = charRefs.current[i];
      if (!el) return 0;
      const r = el.getBoundingClientRect();
      const cx = r.left + r.width / 2;
      const cy = r.top + r.height / 2;
      const dist = Math.hypot(e.clientX - cx, e.clientY - cy);
      return Math.max(0, 1 - dist / GLOW_RADIUS);
    }));
  }, []);

  const stagger = {
    hidden: {},
    show: { transition: { staggerChildren: 0.18, delayChildren: 0.25 } },
    exit: {}
  };
  const item = {
    hidden: { opacity: 0, y: 22 },
    show: { opacity: 1, y: 0, transition: { duration: 0.75, ease: 'easeOut' } },
    exit: { opacity: 0, y: -10, transition: { duration: FADE_MS / 1000 } }
  };

  return (
    <motion.div
      className="relative w-full h-screen overflow-hidden flex items-center justify-center bg-black font-[Inter,sans-serif]"
      onMouseMove={handleMouseMove}
      animate={isExiting ? { opacity: 0 } : { opacity: 1 }}
      initial={{ opacity: 0 }}
      transition={{ duration: isExiting ? FADE_MS / 1000 : 0.5, ease: 'easeOut' }}
    >
      <motion.video
        autoPlay loop muted playsInline
        className="absolute inset-0 w-full h-full object-cover z-0"
        animate={isExiting ? { scale: 1.08 } : { scale: 1 }}
        initial={{ scale: 1 }}
        transition={{ duration: FADE_MS / 1000, ease: 'easeOut' }}
      >
        <source src="/dna.mp4" type="video/mp4" />
      </motion.video>

      <div className="absolute inset-0 z-10" style={{ background: 'rgba(0,0,0,0.55)' }} />

      <motion.div
        className="relative z-20 w-full max-w-md px-8 flex flex-col items-center justify-center text-center"
        variants={stagger}
        initial="hidden"
        animate={isExiting ? 'exit' : 'show'}
      >
        <motion.div variants={item} className="mb-6 flex justify-center" aria-label="MedBuddy">
          <h1
            className="font-bold tracking-tighter leading-none flex select-none text-white"
            style={{ fontSize: '5rem', fontFamily: 'Inter, sans-serif' }}
          >
            {CHARS.map((char, i) => {
              const g = glows[i];
              return (
                <span
                  key={i}
                  ref={el => { charRefs.current[i] = el; }}
                  style={{
                    color: `rgb(${Math.round(160 + 95 * g)}, ${Math.round(160 + 95 * g)}, ${Math.round(165 + 90 * g)})`,
                    textShadow: g > 0.04
                      ? `0 0 ${40 * g}px rgba(255,255,255,${0.95 * g}), 0 0 ${100 * g}px rgba(210,230,255,${0.55 * g})`
                      : 'none',
                    transition: 'color 0.04s, text-shadow 0.04s',
                  }}
                >
                  {char}
                </span>
              );
            })}
          </h1>
        </motion.div>

        <motion.p
          variants={item}
          className="text-[#A0A0A0] font-light mb-14 leading-relaxed text-center"
          style={{ maxWidth: '500px', fontSize: '1.05rem' }}
        >
          Translating medical reports into plain-language insights and personalized guidance.
        </motion.p>

        <motion.div variants={item} className="w-full max-w-[320px] space-y-4">
          <input
            type="password"
            value={key}
            onChange={e => setKey(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && beginExit(key)}
            className="w-full text-white placeholder-white/50 text-sm text-center outline-none transition-all duration-300"
            style={{
              background: '#ffffff15',
              border: '1px solid rgba(255,255,255,0.25)',
              borderRadius: '9999px',
              padding: '14px 20px',
            }}
            placeholder="Enter Gemini API Key..."
          />
          <button
            onClick={() => beginExit(key)}
            className="w-full font-medium text-[15px] tracking-wide transition-all duration-300 hover:bg-white hover:text-[#0A0A0F]"
            style={{
              background: '#ffffff15',
              border: '1px solid rgba(255,255,255,0.35)',
              color: '#fff',
              borderRadius: '9999px',
              padding: '14px 20px',
            }}
          >
            Initialize System →
          </button>
        </motion.div>
      </motion.div>
    </motion.div>
  );
}
