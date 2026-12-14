import { motion, MotionConfig } from 'framer-motion';
// All animation respects the visitor's "reduce motion" OS setting.
export const MotionRoot = ({ children }) => <MotionConfig reducedMotion="user">{children}</MotionConfig>;
const ease = [0.22, 1, 0.36, 1];
export const Reveal = ({ children, delay = 0, y = 28, className = '', as = 'div', once = true }) => {
  const C = motion[as] || motion.div;
  return <C className={className} initial={{ opacity: 0, y }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once, margin: '-50px' }} transition={{ duration: 0.7, delay, ease }}>{children}</C>;
};
const box = { hidden: {}, show: { transition: { staggerChildren: 0.09 } } };
const item = { hidden: { opacity: 0, y: 22 }, show: { opacity: 1, y: 0, transition: { duration: 0.6, ease } } };
export const Stagger = ({ children, className = '', as = 'div' }) => { const C = motion[as] || motion.div; return <C className={className} variants={box} initial="hidden" whileInView="show" viewport={{ once: true, margin: '-40px' }}>{children}</C>; };
export const Item = ({ children, className = '', as = 'div' }) => { const C = motion[as] || motion.div; return <C className={className} variants={item}>{children}</C>; };
export { motion };
