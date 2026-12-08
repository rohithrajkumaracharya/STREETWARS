import { motion } from 'motion/react';

const ADMIN_WHATSAPP_NUMBER = '919449399228';
const ENQUIRY_MESSAGE = encodeURIComponent(
  'Hi STREETWARS, I have an online enquiry regarding your products.'
);
const WHATSAPP_URL = `https://wa.me/${ADMIN_WHATSAPP_NUMBER}?text=${ENQUIRY_MESSAGE}`;

export function WhatsAppButton() {
  return (
    <motion.a
      href={WHATSAPP_URL}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Enquire on WhatsApp (+91 94493 99228)"
      title="Chat on WhatsApp (+91 94493 99228)"
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
      whileHover={{ y: -2 }}
      whileTap={{ scale: 0.96 }}
      className="group fixed bottom-4 left-4 sm:bottom-5 sm:left-5 z-30 inline-flex items-center bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant hover:border-[#25D366] shadow-[0_6px_18px_rgba(0,0,0,0.2)] focus-visible:outline-2 focus-visible:outline-[#25D366] transition-colors duration-state-change"
    >
      <span className="flex items-center justify-center w-9 h-9 bg-[#25D366] text-white shrink-0">
        <svg
          viewBox="0 0 32 32"
          className="w-[18px] h-[18px] fill-current"
          aria-hidden="true"
        >
          <path d="M16.004 3.2C8.948 3.2 3.208 8.938 3.208 15.992c0 2.262.59 4.47 1.71 6.418L3.1 28.8l6.544-1.716a12.74 12.74 0 0 0 6.36 1.694h.006c7.054 0 12.794-5.738 12.794-12.792 0-3.418-1.33-6.632-3.748-9.05A12.71 12.71 0 0 0 16.004 3.2Zm7.454 18.18c-.314.884-1.832 1.69-2.528 1.792-.648.096-1.468.136-2.368-.15-.546-.174-1.246-.406-2.142-.794-3.77-1.63-6.232-5.432-6.42-5.682-.188-.25-1.532-2.038-1.532-3.888 0-1.85.97-2.76 1.314-3.136.344-.376.752-.47 1.002-.47.25 0 .5.002.72.014.232.012.542-.088.848.646.314.752 1.066 2.602 1.16 2.79.094.188.156.408.032.658-.124.25-.188.408-.376.626-.188.22-.396.49-.564.658-.188.188-.384.392-.164.768.22.376.976 1.61 2.096 2.608 1.44 1.284 2.654 1.682 3.03 1.87.376.188.596.156.814-.094.22-.25.94-1.096 1.19-1.472.25-.376.502-.314.846-.188.344.124 2.192 1.034 2.568 1.222.376.188.626.282.72.438.094.156.094.908-.22 1.792Z" />
        </svg>
      </span>
      <span className="hidden sm:inline-flex items-center px-2.5 font-label text-[10px] uppercase tracking-widest text-light-on-surface dark:text-dark-on-surface group-hover:text-[#25D366] transition-colors whitespace-nowrap">
        WhatsApp Enquiry
      </span>
    </motion.a>
  );
}
