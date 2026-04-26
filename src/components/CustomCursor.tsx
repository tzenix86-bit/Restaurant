import React, { useEffect, useState } from 'react';
import { motion, useSpring, useMotionValue } from 'motion/react';

export const CustomCursor: React.FC = () => {
  const [isHovered, setIsHovered] = useState(false);
  const [isText, setIsText] = useState(false);
  const [isClicking, setIsClicking] = useState(false);
  const [isVisible, setIsVisible] = useState(false);

  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);

  const springConfig = { damping: 25, stiffness: 400 };
  const lerpConfig = { damping: 30, stiffness: 200, factor: 0.12 }; // outer ring delay

  const outerX = useSpring(mouseX, lerpConfig);
  const outerY = useSpring(mouseY, lerpConfig);

  useEffect(() => {
    const onMouseMove = (e: MouseEvent) => {
      mouseX.set(e.clientX);
      mouseY.set(e.clientY);
      if (!isVisible) setIsVisible(true);

      const target = e.target as HTMLElement;
      setIsHovered(
        !!target.closest('button, a, [role="button"], .clickable')
      );
      setIsText(
        !!target.closest('p, h1, h2, h3, h4, h5, h6, span, li') && !target.closest('button, a')
      );
    };

    const onMouseDown = () => setIsClicking(true);
    const onMouseUp = () => setIsClicking(false);

    window.addEventListener('mousemove', onMouseMove);
    window.addEventListener('mousedown', onMouseDown);
    window.addEventListener('mouseup', onMouseUp);

    return () => {
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('mousedown', onMouseDown);
      window.removeEventListener('mouseup', onMouseUp);
    };
  }, [isVisible]);

  if (!isVisible) return null;

  return (
    <div className="fixed inset-0 pointer-events-none z-[9999] hidden md:block">
      {/* Inner Dot */}
      <motion.div
        className="fixed w-2 h-2 bg-brand-accent-1 rounded-full mix-blend-difference"
        style={{
          left: mouseX,
          top: mouseY,
          translateX: '-50%',
          translateY: '-50%',
        }}
        animate={{
          scale: isClicking ? 1.5 : 1,
        }}
      />
      {/* Outer Ring */}
      <motion.div
        className="fixed rounded-full border-[1.5px] border-brand-accent-1 opacity-40 mix-blend-difference"
        style={{
          left: outerX,
          top: outerY,
          translateX: '-50%',
          translateY: '-50%',
        }}
        animate={{
          width: isHovered ? 56 : isText ? 80 : 32,
          height: isHovered ? 56 : isText ? 2 : 32,
          backgroundColor: isHovered ? 'rgba(232, 87, 42, 0.2)' : 'rgba(232, 87, 42, 0)',
          borderRadius: isText ? 0 : 9999,
          scale: isClicking ? 0.8 : 1,
        }}
        transition={{ type: 'spring', ...springConfig }}
      />
    </div>
  );
};
