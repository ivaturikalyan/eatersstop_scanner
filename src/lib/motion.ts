import type { Variants, Transition } from "framer-motion";

/** Shared spring used for cards, buttons, panels. */
export const springSoft: Transition = {
  type: "spring",
  stiffness: 320,
  damping: 30,
  mass: 0.8,
};

export const springPop: Transition = {
  type: "spring",
  stiffness: 380,
  damping: 18,
};

/** Container that staggers its children on mount. */
export const staggerContainer: Variants = {
  hidden: {},
  show: {
    transition: { staggerChildren: 0.07, delayChildren: 0.05 },
  },
};

/** Child that fades + slides up; pair with staggerContainer. */
export const fadeUp: Variants = {
  hidden: { opacity: 0, y: 14 },
  show: { opacity: 1, y: 0, transition: springSoft },
};

/** Full-page transition used by the customer flow router. */
export const pageTransition: Variants = {
  initial: { opacity: 0, x: 24 },
  animate: { opacity: 1, x: 0, transition: springSoft },
  exit: { opacity: 0, x: -24, transition: { duration: 0.18 } },
};

/** Subtle scale/fade for overlay content (modals, toasts). */
export const popIn: Variants = {
  initial: { opacity: 0, scale: 0.94, y: 8 },
  animate: { opacity: 1, scale: 1, y: 0, transition: springPop },
  exit: { opacity: 0, scale: 0.96, transition: { duration: 0.15 } },
};
