import { Outlet, useLocation } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { pageTransition } from "@/lib/motion";

/**
 * Wraps the customer flow pages with animated route transitions.
 * Admin pages (outside this layout) render without the wrapper.
 */
export default function Layout() {
  const location = useLocation();
  return (
    <div className="min-h-[100dvh] bg-cream-radial">
      <AnimatePresence mode="wait">
        <motion.div
          key={location.pathname}
          variants={pageTransition}
          initial="initial"
          animate="animate"
          exit="exit"
        >
          <Outlet />
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
