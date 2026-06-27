import React, { useState, useEffect } from 'react';
import { HERO_SLIDES } from '../data/mockData';
import { motion, AnimatePresence } from 'motion/react';
import { ChevronLeft, ChevronRight, FileText, PhoneCall } from 'lucide-react';

interface HeroSliderProps {
  onQuoteClick: () => void;
  onCasesClick: () => void;
}

export default function HeroSlider({ onQuoteClick, onCasesClick }: HeroSliderProps) {
  const [current, setCurrent] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrent((prev) => (prev + 1) % HERO_SLIDES.length);
    }, 6000); // Transitions every 6 seconds
    return () => clearInterval(timer);
  }, []);

  const handlePrev = () => {
    setCurrent((prev) => (prev === 0 ? HERO_SLIDES.length - 1 : prev - 1));
  };

  const handleNext = () => {
    setCurrent((prev) => (prev + 1) % HERO_SLIDES.length);
  };

  return (
    <div className="relative h-[460px] sm:h-[580px] md:h-[640px] w-full bg-[#030914] overflow-hidden">
      {/* Background Panorama Slider with Fade */}
      <div className="absolute inset-0 z-0">
        <AnimatePresence mode="wait">
          <motion.div
            key={current}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 1.2, ease: 'easeInOut' }}
            className="absolute inset-0 w-full h-full"
          >
            {/* The Panorama Moving Image */}
            <motion.div
              initial={{ scale: 1.05, x: '-1.5%' }}
              animate={{ scale: 1.12, x: '1.5%' }}
              transition={{
                duration: 6,
                ease: 'linear',
                repeat: Infinity,
                repeatType: 'reverse'
              }}
              style={{ backgroundImage: `url(${HERO_SLIDES[current].image})` }}
              className="w-full h-full bg-cover bg-center"
            />
            {/* Overlay Gradient (Softened so the background image is much more visible and brighter) */}
            <div className="absolute inset-0 bg-gradient-to-r from-[#070F1E]/40 via-[#0A1527]/15 to-transparent" />
            <div className="absolute inset-0 bg-gradient-to-t from-[#0E1B2F]/30 via-transparent to-transparent opacity-50" />
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Hero Content Section */}
      <div className="absolute inset-0 z-10 flex items-center">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full text-white">
          <AnimatePresence mode="wait">
            <motion.div
              key={current}
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.8, ease: 'easeOut' }}
              className="max-w-3xl"
            >
              {/* Subtle Tagline */}
              <div className="inline-flex items-center space-x-2 bg-blue-500/10 border border-blue-500/30 px-3 py-1.5 rounded-full mb-6">
                <span className="w-2 h-2 rounded-full bg-amber-400 animate-pulse" />
                <span className="text-xs text-blue-200 font-semibold tracking-wider font-mono">
                  빌드월드 공장•창고 지붕 외장연구소
                </span>
              </div>

              {/* Glowing Elegant Title */}
              <h2 className="text-2xl xs:text-3xl sm:text-4xl md:text-5xl font-extrabold tracking-tight leading-tight whitespace-pre-line mb-6">
                <span className="bg-clip-text text-transparent bg-gradient-to-r from-white via-slate-100 to-amber-300 drop-shadow">
                  {HERO_SLIDES[current].title}
                </span>
              </h2>

              {/* Elegant Subtitle */}
              <p className="text-sm sm:text-base md:text-lg text-slate-300 leading-relaxed font-light whitespace-pre-line mb-8">
                {HERO_SLIDES[current].subtitle}
              </p>

              {/* Snug, Compact and Perfectly Balanced Phone block fitted to the content size */}
              <div className="mt-6 inline-flex flex-row items-center gap-3.5 bg-slate-950/70 border border-slate-800/80 backdrop-blur-md p-3.5 px-5 rounded-xl shadow-lg shadow-amber-500/5 hover:border-slate-700/80 transition-all duration-300 max-w-full">
                <div className="bg-amber-500/15 p-2 rounded-lg border border-amber-500/30 text-amber-400 flex items-center justify-center shrink-0">
                  <PhoneCall className="w-5 h-5 sm:w-6 sm:h-6 animate-pulse" />
                </div>
                <div className="flex flex-row items-center gap-3.5 flex-wrap">
                  <a 
                    href="tel:070-5222-7774" 
                    className="text-xl sm:text-2xl md:text-3xl font-black tracking-widest font-mono text-white hover:text-amber-400 transition-colors"
                  >
                    070-5222-7774
                  </a>
                  <span className="text-[9px] sm:text-[10px] bg-blue-600/20 border border-blue-500/30 text-blue-300 px-2.5 py-0.5 rounded-full font-extrabold uppercase tracking-wider shrink-0">
                    즉시 통화
                  </span>
                </div>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>

      {/* Slider Nav Controls */}
      <button
        onClick={handlePrev}
        className="absolute left-4 top-1/2 -translate-y-1/2 z-20 p-2 rounded-full bg-slate-900/40 hover:bg-slate-950/80 text-white hover:text-amber-400 border border-slate-800 hover:scale-105 transition-all duration-300 hidden md:flex"
      >
        <ChevronLeft className="w-6 h-6" />
      </button>
      <button
        onClick={handleNext}
        className="absolute right-4 top-1/2 -translate-y-1/2 z-20 p-2 rounded-full bg-slate-900/40 hover:bg-slate-950/80 text-white hover:text-amber-400 border border-slate-800 hover:scale-105 transition-all duration-300 hidden md:flex"
      >
        <ChevronRight className="w-6 h-6" />
      </button>

      {/* Slider Indicators */}
      <div className="absolute bottom-8 left-1/2 -translate-x-1/2 z-20 flex space-x-3 bg-slate-950/50 px-4 py-2 rounded-full backdrop-blur-sm border border-slate-800">
        {HERO_SLIDES.map((_, idx) => (
          <button
            key={idx}
            onClick={() => setCurrent(idx)}
            className={`h-2 rounded-full transition-all duration-300 ${
              current === idx ? 'w-6 bg-amber-400' : 'w-2 bg-slate-600'
            }`}
          />
        ))}
      </div>
    </div>
  );
}
