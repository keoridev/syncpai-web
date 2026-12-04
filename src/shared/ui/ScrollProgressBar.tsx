import { motion, useScroll, useSpring } from "framer-motion";

export function ScrollProgressBar() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 180,
    damping: 28,
    restDelta: 0.001,
  });

  return (
    <motion.div
      aria-hidden="true"
      style={{
        scaleX,
        transformOrigin: "0%",
        background: "linear-gradient(90deg, #F26B5B 0%, #FF8B7A 45%, #2EE6C5 100%)",
      }}
      className="fixed top-0 right-0 left-0 z-[60] h-[3px]"
    />
  );
}
