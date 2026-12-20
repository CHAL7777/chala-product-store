import { motion, useReducedMotion } from 'framer-motion';
import { EASE_OUT_EXPO, lineReveal, viewportOnce } from '../../lib/motion';

/** Fades + lifts its children into view once, when scrolled into the viewport. */
export const Reveal = ({ children, delay = 0, y = 28, className = '', as = 'div', ...props }) => {
  const reduce = useReducedMotion();
  const Comp = motion[as] || motion.div;
  return (
    <Comp
      className={className}
      initial={reduce ? false : { opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={viewportOnce}
      transition={{ duration: 0.9, ease: EASE_OUT_EXPO, delay }}
      {...props}
    >
      {children}
    </Comp>
  );
};

/**
 * Editorial headline where each line slides up from behind a mask.
 * Pass `lines` as an array of strings or nodes.
 */
export const RevealLines = ({
  lines = [],
  className = '',
  lineClassName = '',
  delay = 0,
  stagger = 0.09,
  as = 'h2',
  animate,
}) => {
  const reduce = useReducedMotion();
  const Comp = motion[as] || motion.h2;
  const trigger = animate
    ? { initial: 'hidden', animate: animate }
    : { initial: 'hidden', whileInView: 'show', viewport: viewportOnce };

  return (
    <Comp
      className={className}
      {...(reduce ? {} : trigger)}
      variants={{ hidden: {}, show: { transition: { staggerChildren: stagger, delayChildren: delay } } }}
    >
      {lines.map((line, i) => (
        <span key={i} className="block overflow-hidden pb-[0.06em] -mb-[0.06em]">
          <motion.span className={`block ${lineClassName}`} variants={reduce ? undefined : lineReveal}>
            {line}
          </motion.span>
        </span>
      ))}
    </Comp>
  );
};

export default Reveal;
