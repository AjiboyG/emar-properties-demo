import { forwardRef, useRef } from 'react';
import { Link } from 'react-router-dom';
import { motion, useScroll, useSpring, useTransform } from 'framer-motion';

export const EASE_EDITORIAL = [0.22, 1, 0.36, 1];

export const SPRING_SNAPPY = {
  type: 'spring',
  stiffness: 460,
  damping: 32,
  mass: 0.72,
};

export const SPRING_TACTILE = {
  type: 'spring',
  stiffness: 520,
  damping: 26,
  mass: 0.65,
};

export const SPRING_GENTLE = {
  type: 'spring',
  stiffness: 300,
  damping: 30,
  mass: 0.9,
};

export const VIEWPORT_ONCE = {
  once: true,
  amount: 'some',
};

const RouterLink = forwardRef(function RouterLink(props, ref) {
  return <Link ref={ref} {...props} />;
});

export const MotionRouterLink = motion.create(RouterLink);

/**
 * Architectural hairline scroll progress indicator anchored cleanly along the top edge.
 */
export function ScrollProgressBar() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 240,
    damping: 34,
    restDelta: 0.001,
  });

  return <motion.div className="scroll-progress" style={{ scaleX }} aria-hidden="true" />;
}

/**
 * Subtle GPU-composited parallax container for the Home hero photograph.
 */
export function HeroParallax({ className = '', children }) {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start start', 'end start'],
  });
  const y = useTransform(scrollYProgress, [0, 1], ['0%', '14%']);
  const scale = useTransform(scrollYProgress, [0, 1], [1.03, 1.1]);

  return (
    <div ref={ref} className={className} aria-hidden="true">
      <motion.div className="hero-parallax-inner" style={{ y, scale }}>
        {children}
      </motion.div>
    </div>
  );
}

/**
 * Editorial fade-and-rise reveal driven by viewport scroll entry.
 */
export function ScrollReveal({
  children,
  className = '',
  delay = 0,
  y = 22,
  duration = 0.62,
  as = 'div',
  ...rest
}) {
  const Component = motion[as] || motion.div;
  return (
    <Component
      className={className}
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={VIEWPORT_ONCE}
      transition={{ duration, delay, ease: EASE_EDITORIAL }}
      {...rest}
    >
      {children}
    </Component>
  );
}

/**
 * Container that staggers child StaggerItem reveals as the grid scrolls into view.
 */
export function StaggerGrid({
  children,
  className = '',
  stagger = 0.06,
  delayChildren = 0.04,
  as = 'div',
  ...rest
}) {
  const Component = motion[as] || motion.div;
  return (
    <Component
      className={className}
      initial="hidden"
      whileInView="visible"
      viewport={VIEWPORT_ONCE}
      variants={{
        hidden: {},
        visible: {
          transition: {
            staggerChildren: stagger,
            delayChildren,
          },
        },
      }}
      {...rest}
    >
      {children}
    </Component>
  );
}

export function StaggerItem({ children, className = '', y = 20, as = 'div', ...rest }) {
  const Component = motion[as] || motion.div;
  return (
    <Component
      className={className}
      variants={{
        hidden: { opacity: 0, y },
        visible: {
          opacity: 1,
          y: 0,
          transition: { duration: 0.56, ease: EASE_EDITORIAL },
        },
      }}
      {...rest}
    >
      {children}
    </Component>
  );
}

/**
 * Reactive button with tactile spring hover lift and press feedback.
 */
export const ReactiveButton = forwardRef(function ReactiveButton(
  { children, className = '', hoverY = -1.5, tapScale = 0.965, ...rest },
  ref,
) {
  return (
    <motion.button
      ref={ref}
      className={className}
      whileHover={{ y: hoverY }}
      whileTap={{ scale: tapScale, y: 0 }}
      transition={SPRING_SNAPPY}
      {...rest}
    >
      {children}
    </motion.button>
  );
});

/**
 * Reactive Link button with tactile spring hover lift and press feedback.
 */
export function ReactiveLink({ children, className = '', hoverY = -1.5, tapScale = 0.965, ...rest }) {
  return (
    <MotionRouterLink
      className={className}
      whileHover={{ y: hoverY }}
      whileTap={{ scale: tapScale, y: 0 }}
      transition={SPRING_SNAPPY}
      {...rest}
    >
      {children}
    </MotionRouterLink>
  );
}
