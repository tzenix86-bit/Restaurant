import React, { useRef, useState, useEffect } from 'react';
import { motion, useSpring, useMotionValue } from 'motion/react';

interface MagneticProps {
  children: React.ReactNode;
  className?: string;
  onClick?: () => void;
  strength?: number;
}

export const MagneticButton: React.FC<MagneticProps> = ({ 
  children, 
  className = '', 
  onClick,
  strength = 12
}) => {
  const ref = useRef<HTMLButtonElement>(null);
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);

  const springConfig = { damping: 15, stiffness: 150 };
  const x = useSpring(mouseX, springConfig);
  const y = useSpring(mouseY, springConfig);

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!ref.current) return;
    const { left, top, width, height } = ref.current.getBoundingClientRect();
    const centerX = left + width / 2;
    const centerY = top + height / 2;
    const dx = e.clientX - centerX;
    const dy = e.clientY - centerY;
    const distance = Math.sqrt(dx * dx + dy * dy);

    if (distance < 80) {
      const power = (80 - distance) / 80;
      mouseX.set(dx * power * (strength / 12));
      mouseY.set(dy * power * (strength / 12));
    } else {
      mouseX.set(0);
      mouseY.set(0);
    }
  };

  const handleMouseLeave = () => {
    mouseX.set(0);
    mouseY.set(0);
  };

  return (
    <motion.button
      ref={ref}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      onClick={onClick}
      className={`relative inline-flex items-center justify-center cursor-pointer clickable ${className}`}
      style={{ x, y }}
    >
      <motion.span 
        className="relative z-10"
        animate={{ x: useMotionValue(0), y: useMotionValue(0) }} // Simplified text shift
      >
        {children}
      </motion.span>
    </motion.button>
  );
};

export const TiltCard: React.FC<{ children: React.ReactNode; className?: string }> = ({ children, className = '' }) => {
  const cardRef = useRef<HTMLDivElement>(null);
  const [rotate, setRotate] = useState({ x: 0, y: 0 });
  const [shine, setShine] = useState({ x: 0, y: 0, opacity: 0 });

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;

    setRotate({ x: -y * 30, y: x * 30 }); // Max ±15deg specified, but prompt says rotateY(${x*30}) which is 0.5*30 = 15.
    
    // Shine position
    const shineX = (e.clientX - rect.left);
    const shineY = (e.clientY - rect.top);
    setShine({ x: shineX, y: shineY, opacity: 0.15 });
  };

  const handleMouseLeave = () => {
    setRotate({ x: 0, y: 0 });
    setShine(prev => ({ ...prev, opacity: 0 }));
  };

  return (
    <div
      ref={cardRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className={`relative bg-brand-secondary border-t border-brand-accent-1/40 overflow-hidden transition-transform duration-600 ease-out preserve-3d ${className}`}
      style={{
        perspective: '1000px',
        transform: `perspective(1000px) rotateX(${rotate.x}deg) rotateY(${rotate.y}deg) translateY(${rotate.x !== 0 ? '-8px' : '0'})`,
        transition: 'transform 0.6s cubic-bezier(0.23, 1, 0.32, 1)',
      }}
    >
      {/* Shine effect */}
      <div 
        className="absolute inset-0 pointer-events-none z-10"
        style={{
          background: `radial-gradient(circle at ${shine.x}px ${shine.y}px, rgba(255,255,255,${shine.opacity}), transparent 80%)`,
        }}
      />
      <div style={{ transform: 'translateZ(10px)' }}>
        {children}
      </div>
    </div>
  );
};
