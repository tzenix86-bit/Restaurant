/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence, useScroll, useTransform, useSpring } from 'motion/react';
import { 
  Instagram, 
  Facebook, 
  Twitter, 
  MessageCircle, 
  ArrowUp, 
  ChevronRight, 
  ChefHat, 
  Clock, 
  Truck, 
  Award,
  X,
  ChevronLeft
} from 'lucide-react';
import { ParticleCanvas } from './components/ParticleCanvas';
import { CustomCursor } from './components/CustomCursor';
import { MagneticButton, TiltCard } from './components/InteractiveElements';
import { Preloader } from './components/Preloader';

// --- Constants & Data ---
const HERO_IMAGES = [
  "https://images.unsplash.com/photo-1594212699903-ec8a3eca50f5?w=1600&q=85&auto=format&fit=crop",
  "https://images.unsplash.com/photo-1550547660-d9450f859349?w=1600&q=85&auto=format&fit=crop",
  "https://images.unsplash.com/photo-1512152272829-e3139592d56f?w=1600&q=85&auto=format&fit=crop"
];

const SERVICES = [
  { title: "Gourmet Burgers", price: "Rs. 850", desc: "Flame-grilled Wagyu beef with our secret house sauce.", icon: <ChefHat className="w-8 h-8" /> },
  { title: "Artisan Shakes", price: "Rs. 550", desc: "Thick, creamy blends with premium ingredients.", icon: <Award className="w-8 h-8" /> },
  { title: "Signature Fries", price: "Rs. 350", desc: "Triple-cooked for the ultimate crunch.", icon: <ChevronRight className="w-8 h-8" /> },
  { title: "Late Night Bite", price: "24/7", desc: "Always open when that craving hits.", icon: <Clock className="w-8 h-8" /> },
  { title: "Lightning Delivery", price: "Free", desc: "Karachi's fastest delivery network.", icon: <Truck className="w-8 h-8" /> },
  { title: "Party Packs", price: "Custom", desc: "Feeding the whole crew? We've got you covered.", icon: <MessageCircle className="w-8 h-8" /> }
];

const GALLERY = [
  "https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=800&q=85&auto=format&fit=crop",
  "https://images.unsplash.com/photo-1551782450-a2132b4ba21d?w=800&q=85&auto=format&fit=crop",
  "https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=800&q=85&auto=format&fit=crop",
  "https://images.unsplash.com/photo-1544025162-d76694265947?w=800&q=85&auto=format&fit=crop",
  "https://images.unsplash.com/photo-1497034825429-c343d7c6a68f?w=800&q=85&auto=format&fit=crop",
  "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=800&q=85&auto=format&fit=crop"
];

const TESTIMONIALS = [
  { name: "Ali Ahmed", text: "The best burger in Karachi. It's not just food, it's an experience.", rating: 5 },
  { name: "Sara Khan", text: "Their late-night delivery is a lifesaver. Fast and fresh every time.", rating: 5 },
  { name: "Zainab Malik", text: "Artisan shakes are to die for. Tastes like pure luxury.", rating: 5 }
];

// --- Sub-components ---

const RevealText: React.FC<{ text: string; className?: string; delay?: number }> = ({ text, className = '', delay = 0 }) => {
  const words = text.split(" ");
  return (
    <div className={`flex flex-wrap ${className}`}>
      {words.map((word, i) => (
        <span key={i} className="overflow-hidden mr-[0.25em] mb-[0.1em]">
          <motion.span
            initial={{ y: "100%" }}
            whileInView={{ y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.9, ease: [0.76, 0, 0.24, 1], delay: delay + i * 0.1 }}
            className="inline-block"
          >
            {word}
          </motion.span>
        </span>
      ))}
    </div>
  );
};

const SectionReveal: React.FC<{ children: React.ReactNode; className?: string }> = ({ children, className = '' }) => (
  <motion.div
    initial={{ opacity: 0, y: 40 }}
    whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: true, margin: "-100px" }}
    transition={{ duration: 0.7, ease: [0.23, 1, 0.32, 1] }}
    className={className}
  >
    {children}
  </motion.div>
);

const Counter: React.FC<{ value: number; label: string }> = ({ value, label }) => {
  const [displayValue, setDisplayValue] = useState(0);
  const nodeRef = useRef(null);

  useEffect(() => {
    const observer = new IntersectionObserver((entries) => {
      if (entries[0].isIntersecting) {
        let start = 0;
        const duration = 2000;
        const startTime = performance.now();

        const animate = (currentTime: number) => {
          const elapsed = currentTime - startTime;
          const progress = Math.min(elapsed / duration, 1);
          const easeOutCubic = 1 - Math.pow(1 - progress, 3);
          const current = Math.floor(easeOutCubic * value);
          
          setDisplayValue(current);

          if (progress < 1) {
            requestAnimationFrame(animate);
          }
        };
        requestAnimationFrame(animate);
        observer.disconnect();
      }
    }, { threshold: 0.5 });

    if (nodeRef.current) observer.observe(nodeRef.current);
    return () => observer.disconnect();
  }, [value]);

  return (
    <div ref={nodeRef} className="text-center">
      <div className="text-4xl md:text-6xl font-heading text-brand-accent-1 mb-2">{displayValue}+</div>
      <div className="text-brand-muted uppercase tracking-widest text-xs font-semibold">{label}</div>
    </div>
  );
};

// --- Main App ---

export default function App() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [currentSlide, setCurrentSlide] = useState(0);
  const [lightbox, setLightbox] = useState<number | null>(null);
  const [activeTestimonial, setActiveTestimonial] = useState(0);
  const [showBackToTop, setShowBackToTop] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 100,
    damping: 30,
    restDelta: 0.001
  });

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 80);
      setShowBackToTop(window.scrollY > 400);
    };
    window.addEventListener('scroll', handleScroll);

    const slideInterval = setInterval(() => {
      setCurrentSlide(prev => (prev + 1) % HERO_IMAGES.length);
    }, 5000);

    const testimonialInterval = setInterval(() => {
      setActiveTestimonial(prev => (prev + 1) % TESTIMONIALS.length);
    }, 4000);

    return () => {
      window.removeEventListener('scroll', handleScroll);
      clearInterval(slideInterval);
      clearInterval(testimonialInterval);
    };
  }, []);

  return (
    <div className="relative min-h-screen">
      <Preloader />
      <CustomCursor />
      <ParticleCanvas />

      {/* Cinematic Letterbox */}
      <div className="fixed top-0 left-0 w-full h-10 bg-black z-[100] md:block hidden" />
      <div className="fixed bottom-0 left-0 w-full h-10 bg-black z-[100] md:block hidden" />

      {/* Progress Bar */}
      <motion.div 
        className="fixed top-10 left-0 right-0 h-[2px] bg-brand-accent-1 z-[100] origin-left md:block hidden"
        style={{ scaleX }}
      />

      {/* Navigation */}
      <nav 
        className={`fixed top-10 left-0 w-full z-[100] transition-all duration-400 ease-smooth ${
          isScrolled ? 'bg-brand-secondary/80 backdrop-blur-xl py-4' : 'bg-transparent py-5 md:px-[60px]'
        }`}
      >
        <div className="max-w-7xl mx-auto px-6 flex items-center justify-between font-body">
          <a href="#" className="logo text-[2.5rem] font-heading text-brand-accent-1 tracking-[2px]">FAST FOOD</a>
          
          <div className="hidden md:flex items-center space-x-10">
            {['Menu', 'Kitchen', 'About', 'Location'].map((item) => (
              <a 
                key={item} 
                href={`#${item.toLowerCase()}`}
                className="relative text-[11px] uppercase tracking-[0.2em] text-brand-muted hover:text-brand-accent-1 transition-colors duration-400 group font-semibold"
              >
                {item}
                <span className="absolute -bottom-1 left-0 w-0 h-[1px] bg-brand-accent-1 transition-all duration-500 group-hover:w-full" />
              </a>
            ))}
            <a href="#" className="text-[11px] uppercase tracking-[0.2em] text-brand-accent-2 font-semibold clickable">
              Order Now →
            </a>
          </div>

          <button 
            className="md:hidden text-brand-accent-1"
            onClick={() => setMobileMenuOpen(true)}
          >
            <div className="w-8 h-[2px] bg-current mb-2" />
            <div className="w-6 h-[2px] bg-current ml-2" />
          </button>
        </div>
      </nav>

      {/* Mobile Menu Overlay */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ y: '-100%' }}
            animate={{ y: 0 }}
            exit={{ y: '-100%' }}
            transition={{ duration: 0.6, ease: [0.76, 0, 0.24, 1] }}
            className="fixed inset-0 z-[1000] bg-brand-primary flex flex-col items-center justify-center space-y-8"
          >
            <button 
              className="absolute top-10 right-10 text-brand-accent-1"
              onClick={() => setMobileMenuOpen(false)}
            >
              <X size={40} />
            </button>
            {['Home', 'About', 'Services', 'Gallery', 'Contact'].map((item, i) => (
              <motion.a
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 + i * 0.1 }}
                key={item}
                href={`#${item.toLowerCase()}`}
                className="text-4xl font-heading hover:text-brand-accent-1 transition-colors"
                onClick={() => setMobileMenuOpen(false)}
              >
                {item}
              </motion.a>
            ))}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Hero Section */}
      <section id="home" className="relative min-h-screen w-full flex items-center overflow-hidden pt-20">
        {/* Background Layers */}
        <div className="absolute inset-0 z-0">
          {HERO_IMAGES.map((img, i) => (
            <motion.div
              key={i}
              className="absolute inset-0 bg-cover bg-center"
              style={{ backgroundImage: `url(${img})` }}
              initial={{ opacity: 0 }}
              animate={{ opacity: currentSlide === i ? 0.25 : 0 }}
              transition={{ duration: 1.5 }}
            />
          ))}
          <div className="absolute inset-0 bg-brand-primary opacity-40" />
        </div>

        {/* Ambient Blobs */}
        <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none">
          <div className="absolute -top-[200px] -right-[100px] w-[600px] h-[600px] bg-brand-accent-1 rounded-full blur-[120px] opacity-15" />
          <div className="absolute -bottom-[200px] -left-[100px] w-[600px] h-[600px] bg-brand-accent-2 rounded-full blur-[120px] opacity-15" />
        </div>

        {/* Hero Content Grid */}
        <div className="relative z-10 w-full max-w-7xl mx-auto px-6 md:px-[60px] grid grid-cols-1 lg:grid-cols-[1.2fr_1fr] items-center gap-20">
          <div className="hero-text-area">
            <motion.p 
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="text-brand-accent-2 tracking-[0.3em] uppercase text-sm font-semibold mb-5"
            >
              EST. 2024 • KARACHI CENTRAL
            </motion.p>
            <RevealText 
              text="THE UNRULY TASTE OF THE STREET" 
              className="text-6xl md:text-[110px] font-heading text-white leading-[0.9] mb-8 tracking-[-2px]"
              delay={0.8}
            />
            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 1.9 }}
              className="text-brand-muted text-lg max-w-[450px] leading-[1.6] mb-10"
            >
              Experience Karachi's 24/7 soul food revolution. Bold spices, legendary recipes, and an atmosphere that never sleeps.
            </motion.p>
            
            <div className="flex flex-wrap items-center gap-5">
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 2.4 }}>
                <MagneticButton className="primary-btn">
                  EXPLORE MENU
                </MagneticButton>
              </motion.div>
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 2.6 }}>
                <MagneticButton className="secondary-btn">
                  OUR STORY
                </MagneticButton>
              </motion.div>
            </div>

            <div className="mt-16 flex gap-10">
              <Counter value={24} label="Always Open" />
              <Counter value={15} label="Avg Prep Time" />
              <Counter value={5} label="User Rating" />
            </div>
          </div>

          <div className="visual-area hidden lg:flex items-center justify-center">
            <SectionReveal>
              <TiltCard className="w-[380px] h-[480px] p-5 shadow-[0_40px_100px_rgba(0,0,0,0.5)]">
                <div className="relative h-full flex flex-col">
                  <div className="absolute top-5 -right-5 bg-brand-accent-2 text-black font-heading px-5 py-2 text-2xl rotate-6 z-20">
                    RS. 850
                  </div>
                  <div 
                    className="w-full h-64 bg-cover bg-center mb-5"
                    style={{ backgroundImage: `url(${GALLERY[5]})` }}
                  />
                  <h3 className="font-heading text-[32px] mb-2 leading-none uppercase">SMOKY GRILL BURGER</h3>
                  <p className="text-brand-muted text-sm mb-5 leading-relaxed flex-grow">
                    Double wagyu beef, charcoal-melted cheddar, signature Karachi glaze.
                  </p>
                  <div className="flex justify-between text-brand-muted text-[10px] font-bold uppercase tracking-[0.1em] border-t border-brand-accent-1/20 pt-4">
                    <span>★ 4.9 (2.1k reviews)</span>
                    <span>Flame Grilled</span>
                  </div>
                </div>
              </TiltCard>
            </SectionReveal>
          </div>
        </div>

        {/* Scroll Indicator */}
        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 2.8 }}
          className="absolute bottom-12 left-1/2 -translate-x-1/2 flex flex-col items-center"
        >
          <motion.div 
            animate={{ y: [0, 10, 0] }}
            transition={{ duration: 2, repeat: Infinity }}
            className="flex flex-col items-center"
          >
            <div className="w-[1px] h-12 bg-gradient-to-b from-brand-accent-1 to-transparent" />
          </motion.div>
        </motion.div>
      </section>

      {/* About Section */}
      <section id="about" className="py-32 relative overflow-hidden bg-brand-primary">
        <div className="max-w-7xl mx-auto px-10 grid grid-cols-1 lg:grid-cols-2 gap-20 items-center">
          <SectionReveal>
            <div className="relative">
              <span className="absolute -left-12 -top-12 text-[12rem] font-heading text-brand-secondary/40 select-none -z-10">01</span>
              <h2 className="text-5xl md:text-7xl font-heading mb-8">THE FLAVOUR <span className="text-brand-accent-1 italic">MANIFESTO</span></h2>
              <div className="w-20 h-1 bg-brand-accent-1 mb-8" />
              <p className="text-brand-muted leading-relaxed text-lg mb-12">
                Born in the heart of Karachi, we didn't just want to make food—we wanted to create a statement. 
                Every burger is a story of precision, every bite a kinetic explosion of spices and soul. 
                We use flame-grilled methods that have been passed down, elevated with gourmet ingredients.
              </p>
              
              <div className="grid grid-cols-3 gap-8">
                <Counter value={150} label="Daily Burgers" />
                <Counter value={24} label="Hour Service" />
                <Counter value={4500} label="Happy Souls" />
              </div>

              <div className="mt-16 space-y-6">
                {["Gourmet Precision Hand-Crafted", "Ethically Sourced Local Produce", "Neon-Street Inspired Ambiance"].map((item, i) => (
                  <div key={i} className="flex items-center space-x-4 group">
                    <div className="w-10 h-[1px] bg-brand-accent-2 transition-all duration-500 group-hover:w-20" />
                    <span className="text-sm uppercase tracking-widest font-semibold">{item}</span>
                  </div>
                ))}
              </div>
            </div>
          </SectionReveal>

          <SectionReveal className="relative">
            <TiltCard className="rounded-sm">
              <img 
                src="https://images.unsplash.com/photo-1550547660-d9450f859349?w=800&q=85&auto=format&fit=crop" 
                alt="Our Signature Burger" 
                className="w-full h-[600px] object-cover grayscale-[0.2] hover:grayscale-0 transition-all duration-1000"
              />
            </TiltCard>
            <div className="absolute -bottom-10 -right-10 w-40 h-40 bg-brand-accent-1 flex items-center justify-center p-6 text-center rotate-12 glow-pulse">
              <span className="font-heading text-xl">FRESH EVERY SECOND</span>
            </div>
          </SectionReveal>
        </div>
      </section>

      {/* Services Section */}
      <section id="services" className="py-32 bg-brand-secondary/30">
        <div className="max-w-7xl mx-auto px-10 text-center mb-20">
          <SectionReveal>
            <h3 className="text-brand-accent-2 tracking-[0.3em] uppercase text-xs font-bold mb-4">Our Craft</h3>
            <h2 className="text-5xl md:text-7xl font-heading mb-6">SIGNATURE <span className="text-brand-accent-1">EXPERIENCES</span></h2>
            <div className="w-32 h-[1px] bg-brand-accent-1 mx-auto" />
          </SectionReveal>
        </div>

        <div className="max-w-7xl mx-auto px-10 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {SERVICES.map((service, i) => (
            <SectionReveal key={i}>
              <TiltCard className="h-full p-10 flex flex-col items-center text-center group">
                <div className="text-brand-accent-1 mb-8 transform transition-transform group-hover:scale-110 duration-500">
                  {service.icon}
                </div>
                <h4 className="text-2xl font-heading mb-4 text-brand-white group-hover:text-brand-accent-2 transition-colors">{service.title}</h4>
                <div className="text-brand-accent-1 font-heading text-xl mb-6">{service.price}</div>
                <p className="text-brand-muted text-sm leading-relaxed mb-8">{service.desc}</p>
                <button className="text-[10px] uppercase tracking-[0.2em] font-bold text-brand-muted hover:text-brand-accent-1 transition-colors border-b border-brand-muted/20 pb-2">
                  Learn More
                </button>
              </TiltCard>
            </SectionReveal>
          ))}
        </div>
      </section>

      {/* Gallery Section */}
      <section id="gallery" className="py-32 bg-brand-primary">
        <div className="max-w-7xl mx-auto px-10 mb-20 flex flex-col md:flex-row items-end justify-between gap-10">
          <SectionReveal className="max-w-2xl">
            <h2 className="text-5xl md:text-7xl font-heading leading-none">THROUGH THE <span className="text-brand-accent-1">LENS</span></h2>
          </SectionReveal>
          <SectionReveal>
            <p className="text-brand-muted tracking-[0.2em] uppercase text-xs">Scroll to capture the essence</p>
          </SectionReveal>
        </div>

        <div className="max-w-7xl mx-auto px-10 columns-1 md:columns-2 lg:columns-3 gap-8 space-y-8">
          {GALLERY.map((img, i) => (
            <SectionReveal key={i} className="break-inside-avoid">
              <div 
                className="group relative cursor-pointer overflow-hidden rounded-sm"
                onClick={() => setLightbox(i)}
              >
                <motion.img 
                  whileHover={{ scale: 1.05 }}
                  transition={{ duration: 1.1, ease: [0.23, 1, 0.32, 1] }}
                  src={img} 
                  alt={`Kitchen Gallery ${i}`} 
                  className="w-full object-cover filter brightness-75 hover:brightness-100 transition-all duration-700"
                />
                <div className="absolute inset-0 bg-brand-accent-1/20 opacity-0 group-hover:opacity-100 transition-opacity duration-500 flex items-center justify-center">
                   <span className="text-white text-xs uppercase tracking-[0.4em] font-bold opacity-0 group-hover:opacity-100 transform translate-y-4 group-hover:translate-y-0 transition-all duration-700 delay-100">View Detail</span>
                </div>
              </div>
            </SectionReveal>
          ))}
        </div>

        {/* Lightbox */}
        <AnimatePresence>
          {lightbox !== null && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-[10000] bg-brand-primary/95 flex items-center justify-center p-10"
              onClick={() => setLightbox(null)}
            >
              <button 
                className="absolute top-10 right-10 text-white hover:text-brand-accent-1"
                onClick={() => setLightbox(null)}
              >
                <X size={32} />
              </button>
              
              <button 
                className="absolute left-10 text-white hover:text-brand-accent-1"
                onClick={(e) => { e.stopPropagation(); setLightbox(prev => prev === 0 ? GALLERY.length - 1 : prev! - 1); }}
              >
                <ChevronLeft size={48} />
              </button>

              <motion.img 
                key={lightbox}
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                src={GALLERY[lightbox]} 
                className="max-h-[85vh] max-w-full object-contain shadow-2xl"
              />

              <button 
                className="absolute right-10 text-white hover:text-brand-accent-1"
                onClick={(e) => { e.stopPropagation(); setLightbox(prev => (prev! + 1) % GALLERY.length); }}
              >
                <ChevronRight size={48} />
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </section>

      {/* Testimonials */}
      <section className="py-32 bg-brand-secondary/20 relative">
        <div className="max-w-4xl mx-auto px-10 text-center">
          <SectionReveal>
            <div className="flex justify-center space-x-1 mb-10">
              {[1, 2, 3, 4, 5].map(star => <Award key={star} className="w-5 h-5 text-brand-accent-2" />)}
            </div>
            <div className="relative min-h-[300px]">
              <AnimatePresence mode="wait">
                <motion.div
                  key={activeTestimonial}
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  transition={{ duration: 0.8, ease: "easeInOut" }}
                  className="flex flex-col items-center"
                >
                  <p className="text-2xl md:text-4xl font-heading italic leading-tight mb-12 text-brand-white">
                    "{TESTIMONIALS[activeTestimonial].text}"
                  </p>
                  <img 
                    src={`https://ui-avatars.com/api/?name=${TESTIMONIALS[activeTestimonial].name}&background=162030&color=E8572A`} 
                    alt={TESTIMONIALS[activeTestimonial].name}
                    className="w-16 h-16 rounded-full mb-4 border border-brand-accent-1/20 p-1"
                  />
                  <div className="text-brand-accent-1 uppercase tracking-widest text-sm font-bold">{TESTIMONIALS[activeTestimonial].name}</div>
                  <div className="text-brand-muted text-xs mt-1">Verified Fan</div>
                </motion.div>
              </AnimatePresence>
            </div>
            
            <div className="flex justify-center space-x-3 mt-12">
              {TESTIMONIALS.map((_, i) => (
                <button
                  key={i}
                  className={`w-2 h-2 rounded-full transition-all duration-500 ${activeTestimonial === i ? 'w-8 bg-brand-accent-1' : 'bg-brand-muted/30'}`}
                  onClick={() => setActiveTestimonial(i)}
                />
              ))}
            </div>
          </SectionReveal>
        </div>
      </section>

      {/* Contact Section */}
      <section id="contact" className="py-32 bg-brand-primary">
        <div className="max-w-7xl mx-auto px-10 grid grid-cols-1 lg:grid-cols-2 gap-20">
          <SectionReveal>
            <h2 className="text-5xl md:text-7xl font-heading mb-12">SECURE YOUR <span className="text-brand-accent-1">Bite.</span></h2>
            <form className="space-y-12">
              <div className="relative">
                <input type="text" className="w-full bg-transparent border-b border-brand-muted/30 py-4 outline-none focus:border-brand-accent-1 transition-colors peer" required />
                <label className="absolute left-0 top-4 text-brand-muted pointer-events-none transition-all duration-300 peer-focus:-top-4 peer-focus:text-brand-accent-1 peer-focus:text-xs peer-valid:-top-4 peer-valid:text-brand-accent-1 peer-valid:text-xs">Full Name</label>
              </div>
              <div className="relative">
                <input type="email" className="w-full bg-transparent border-b border-brand-muted/30 py-4 outline-none focus:border-brand-accent-1 transition-colors peer" required />
                <label className="absolute left-0 top-4 text-brand-muted pointer-events-none transition-all duration-300 peer-focus:-top-4 peer-focus:text-brand-accent-1 peer-focus:text-xs peer-valid:-top-4 peer-valid:text-brand-accent-1 peer-valid:text-xs">Email Address</label>
              </div>
              <div className="relative">
                <textarea rows={4} className="w-full bg-transparent border-b border-brand-muted/30 py-4 outline-none focus:border-brand-accent-1 transition-colors peer resize-none" required />
                <label className="absolute left-0 top-4 text-brand-muted pointer-events-none transition-all duration-300 peer-focus:-top-4 peer-focus:text-brand-accent-1 peer-focus:text-xs peer-valid:-top-4 peer-valid:text-brand-accent-1 peer-valid:text-xs">Your Message/Order</label>
              </div>
              <MagneticButton className="px-12 py-5 bg-brand-accent-2 text-brand-primary font-bold uppercase tracking-widest text-sm rounded-sm">
                Send Request
              </MagneticButton>
            </form>
          </SectionReveal>

          <SectionReveal className="flex flex-col h-full">
            <div className="mb-12 space-y-8 flex-grow">
              <div className="flex items-start space-x-6">
                <div className="p-3 bg-brand-secondary rounded-sm text-brand-accent-1">
                  <ChefHat size={24} />
                </div>
                <div>
                  <h4 className="font-heading text-xl mb-1 text-brand-accent-2 uppercase">Headquarters</h4>
                  <p className="text-brand-muted">KDA Scheme 1, Karachi, Pakistan</p>
                </div>
              </div>
              <div className="flex items-start space-x-6">
                <div className="p-3 bg-brand-secondary rounded-sm text-brand-accent-1">
                  <MessageCircle size={24} />
                </div>
                <div>
                  <h4 className="font-heading text-xl mb-1 text-brand-accent-2 uppercase">Contact Info</h4>
                  <p className="text-brand-muted">0000 0000 000</p>
                  <p className="text-brand-muted">Fastfood@gmail.com</p>
                </div>
              </div>
            </div>
            
            <div className="relative rounded-sm overflow-hidden h-[400px] border border-brand-accent-1/20 filter grayscale invert contrast-[0.9]">
              <iframe 
                src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d115814.4795692019!2d67.00113645!3d24.8607343!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3eb33e0660293eb7%3A0xad6a536f92f67c5a!2sKarachi%2C%20Karachi%20City%2C%20Sindh%2C%20Pakistan!5e0!3m2!1sen!2s!4v1714141200000!5m2!1sen!2s" 
                width="100%" height="100%" style={{ border: 0 }} allowFullScreen={true} loading="lazy" referrerPolicy="no-referrer-when-downgrade" 
              />
            </div>
          </SectionReveal>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-brand-primary border-t border-brand-accent-1/10 pt-20 pb-10">
        <div className="max-w-7xl mx-auto px-10 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-16 mb-20 text-center md:text-left">
          <div>
            <a href="#" className="text-5xl font-heading text-brand-accent-1 mb-8 inline-block tracking-tighter">FAST FOOD</a>
            <p className="text-brand-muted leading-relaxed max-w-xs mx-auto md:mx-0">
              The cinematic standard of fast food in Karachi. Bold flavours, unapologetic style, and 24/7 service.
            </p>
          </div>
          
          <div>
            <h4 className="text-brand-accent-2 font-heading text-xl mb-8 uppercase tracking-widest">Connect</h4>
            <div className="flex justify-center md:justify-start space-x-6">
              {[Instagram, Facebook, Twitter].map((Icon, i) => (
                <a key={i} href="#" className="w-12 h-12 flex items-center justify-center border border-brand-muted/20 text-brand-muted hover:border-brand-accent-1 hover:text-brand-accent-1 transition-all group overflow-hidden relative">
                   <div className="absolute inset-0 bg-brand-accent-1/10 scale-0 group-hover:scale-100 transition-transform duration-500 rounded-full" />
                   <Icon className="w-5 h-5 relative z-10" />
                </a>
              ))}
            </div>
          </div>

          <div>
            <h4 className="text-brand-accent-2 font-heading text-xl mb-8 uppercase tracking-widest">Newsletter</h4>
            <p className="text-xs text-brand-muted uppercase tracking-[0.2em] mb-6">Join the elite flavour collective</p>
            <div className="flex">
              <input type="email" placeholder="Your Email" className="bg-brand-secondary border-none px-6 py-4 outline-none text-sm font-semibold flex-grow rounded-l-sm" />
              <button className="bg-brand-accent-1 px-6 text-white text-xs font-bold uppercase rounded-r-sm hover:brightness-110 transition-all">Join</button>
            </div>
          </div>
        </div>

        <div className="max-w-7xl mx-auto px-10 flex flex-col md:flex-row items-center justify-between border-t border-brand-muted/10 pt-10">
          <p className="text-xs text-brand-muted uppercase tracking-widest mb-4 md:mb-0">© 2024 FAST FOOD KARACHI. ALL RIGHTS RESERVED.</p>
          <div className="flex space-x-8">
            <a href="#" className="text-xs text-brand-muted uppercase tracking-widest hover:text-brand-accent-1 transition-colors">Privacy</a>
            <a href="#" className="text-xs text-brand-muted uppercase tracking-widest hover:text-brand-accent-1 transition-colors">Terms</a>
          </div>
        </div>
      </footer>

      {/* Floating Elements */}
      <a 
        href="https://wa.me/+92000000000" 
        target="_blank" 
        className="fixed bottom-7 right-7 z-[1000] w-14 h-14 bg-brand-accent-1 rounded-full flex items-center justify-center shadow-lg hover:scale-110 transition-transform group"
      >
        <div className="absolute inset-0 rounded-full glow-pulse" />
        <MessageCircle className="text-white w-6 h-6 relative z-10" />
        <div className="absolute right-full mr-4 bg-brand-secondary px-3 py-1 rounded-sm text-[10px] text-white uppercase tracking-widest font-bold whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity">
          Chat with us
        </div>
      </a>

      <AnimatePresence>
        {showBackToTop && (
          <motion.button
            initial={{ opacity: 0, scale: 0.5 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.5 }}
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            className="fixed bottom-[96px] right-7 z-[1000] w-14 h-14 border border-brand-accent-1 rounded-full flex items-center justify-center bg-brand-primary/50 backdrop-blur-md text-brand-accent-1 hover:bg-brand-accent-1 hover:text-white transition-all shadow-lg"
          >
            <ArrowUp className="w-5 h-5" />
          </motion.button>
        )}
      </AnimatePresence>
    </div>
  );
}
