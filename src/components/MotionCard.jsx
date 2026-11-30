import React from 'react';
import { motion } from 'framer-motion';

/**
 * Clean elevated card wrapper with staggered Framer Motion entrance transitions.
 */
export default function MotionCard({ children, className = 'sv-card', style = {}, index = 0 }) {
  return (
    <motion.section
      className={`sv-elevated-card ${className}`}
      style={style}
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{
        duration: 0.3,
        delay: index * 0.06,
        ease: 'easeOut',
      }}
    >
      {children}
    </motion.section>
  );
}
