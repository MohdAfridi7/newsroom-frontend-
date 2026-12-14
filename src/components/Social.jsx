import { FaFacebookF, FaXTwitter, FaInstagram, FaYoutube, FaLinkedinIn, FaTelegram, FaWhatsapp } from 'react-icons/fa6';
import { motion } from './motion.jsx';
// key in Settings → Social profiles  ->  [icon, label, brand colour]
const MAP = { facebook: [FaFacebookF, 'Facebook', '#1877f2'], twitter: [FaXTwitter, 'X (Twitter)', '#000000'], instagram: [FaInstagram, 'Instagram', '#e4405f'], youtube: [FaYoutube, 'YouTube', '#ff0000'], linkedin: [FaLinkedinIn, 'LinkedIn', '#0a66c2'], telegram: [FaTelegram, 'Telegram', '#26a5e4'], whatsapp: [FaWhatsapp, 'WhatsApp', '#25d366'] };
export default function SocialLinks({ social = {}, size = 'md', className = '' }) {
  const items = Object.keys(MAP).filter((k) => /^https?:\/\//.test(social[k] || ''));
  if (!items.length) return null;
  const sm = size === 'sm';
  return (
    <ul className={`flex flex-wrap items-center ${sm ? 'gap-2' : 'gap-3'} ${className}`} aria-label="Social media">
      {items.map((k, i) => { const [Icon, label, color] = MAP[k]; return (
        <motion.li key={k} initial={{ opacity: 0, scale: 0.6 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.05 * i, type: 'spring', stiffness: 300, damping: 18 }}>
          <motion.a href={social[k]} target="_blank" rel="noopener noreferrer me" aria-label={label} title={label} whileHover={{ y: -3, scale: 1.12 }} whileTap={{ scale: 0.94 }}
            className={`grid place-items-center rounded-full transition-colors ${sm ? 'w-7 h-7 text-[13px] text-white/80 hover:text-white' : 'w-10 h-10 text-base bg-white/10 text-white'}`}
            style={sm ? undefined : { '--c': color }} onMouseEnter={(e) => { if (!sm) e.currentTarget.style.background = color; }} onMouseLeave={(e) => { if (!sm) e.currentTarget.style.background = ''; }}><Icon /></motion.a>
        </motion.li>); })}
    </ul>
  );
}
