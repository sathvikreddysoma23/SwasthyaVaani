import React, { useState } from 'react';
import { motion } from 'framer-motion';

/**
 * Glassmorphic 3D perspective card wrapper with subtle pointer-tracked tilt and staggered entrance.
 */
export default function MotionCard({ children, className = 'sv-card', style = {}, index = 0 }) {
  const [tilt, setTilt] = useState({ rotateX: 0, rotateY: 0 });

  const handleMouseMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width - 0.5;
    const py = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({
      rotateX: Number((-py * 4.2).toFixed(2)),
      rotateY: Number((px * 4.2).toFixed(2)),
    });
  };

  const handleMouseLeave = () => {
    setTilt({ rotateX: 0, rotateY: 0 });
  };

  return (
    <motion.section
      className={`sv-glass-card ${className}`}
      style={{
        transformPerspective: 1100,
        ...style,
      }}
      initial={{ opacity: 0, y: 18, scale: 0.985 }}
      animate={{
        opacity: 1,
        y: 0,
        scale: 1,
        rotateX: tilt.rotateX,
        rotateY: tilt.rotateY,
      }}
      transition={{
        opacity: { duration: 0.35, delay: index * 0.08, ease: 'easeOut' },
        y: { duration: 0.35, delay: index * 0.08, ease: 'easeOut' },
        scale: { duration: 0.35, delay: index * 0.08, ease: 'easeOut' },
        rotateX: { type: 'spring', stiffness: 260, damping: 24 },
        rotateY: { type: 'spring', stiffness: 260, damping: 24 },
      }}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
    >
      {children}
    </motion.section>
  );
}
