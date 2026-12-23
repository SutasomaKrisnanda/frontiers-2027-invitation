import { motion, useReducedMotion } from 'framer-motion';

const EASE_SMOOTH = [0.22, 1, 0.36, 1];

/**
 * Scroll-reveal wrapper (Blueprint Section 5.3):
 * opacity 0 -> 1 (1000ms) + y 28 -> 0 (900ms, cubic-bezier(0.22,1,0.36,1)),
 * triggered once when the element enters the viewport (amount 0.2).
 */
export function Reveal({
  children,
  className = '',
  delay = 0,
  y = 28,
  duration = 0.9,
  amount = 0.2,
  once = true,
  as = 'div',
  style,
  ...rest
}) {
  const shouldReduceMotion = useReducedMotion();
  const MotionTag = motion[as] || motion.div;
  const safeDelay = shouldReduceMotion ? 0 : delay;

  return (
    <MotionTag
      className={className}
      style={style}
      initial={{ opacity: 0, y: shouldReduceMotion ? 0 : y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once, amount }}
      transition={{
        opacity: {
          duration: shouldReduceMotion ? 0.2 : 1,
          ease: EASE_SMOOTH,
          delay: safeDelay,
        },
        y: {
          duration: shouldReduceMotion ? 0.2 : duration,
          ease: EASE_SMOOTH,
          delay: safeDelay,
        },
      }}
      {...rest}
    >
      {children}
    </MotionTag>
  );
}

export default Reveal;
