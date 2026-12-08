import { useState, type FormEvent } from 'react';

export type ClientInfoTopic = 'sizing' | 'shipping' | 'returns';

interface FooterProps {
  onOpenClientInfo: (topic: ClientInfoTopic) => void;
  onOpenAdminPanel: () => void;
  isAdminSignedIn: boolean;
}

export function Footer({
  onOpenClientInfo,
  onOpenAdminPanel,
  isAdminSignedIn,
}: FooterProps) {
  const [email, setEmail] = useState('');
  const [submittedEmail, setSubmittedEmail] = useState<string | null>(null);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = email.trim();
    if (!trimmed) return;
    setSubmittedEmail(trimmed);
    setEmail('');
  };

  return (
    <footer
      id="newsletter"
      className="w-full bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest pt-section-sm md:pt-section-lg pb-gutter-xl"
    >
      <div className="max-w-[1280px] mx-auto px-gutter-md md:px-gutter-lg">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl pb-section-sm border-b border-light-outline-variant dark:border-dark-outline-variant">
          <div className="lg:col-span-5 flex flex-col gap-gutter-md">
            <div className="flex items-baseline gap-gutter-sm">
              <span className="font-display text-display-lg-mobile md:text-display-lg uppercase text-light-on-surface dark:text-dark-on-surface">
                STREETWARS
              </span>
              <span className="font-label text-label-sm uppercase text-accent">
                MYSORE – BANGALORE
              </span>
            </div>
            <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant max-w-md text-pretty">
              Built for India&apos;s rider crews, Western streetwear heads, and anime youth culture. Numbered drops dispatched Pan-India from our Mysore–Bengaluru studio.
            </p>
            <address className="not-italic flex flex-col gap-gutter-xs pt-gutter-xs font-label text-label-sm uppercase text-light-on-surface-variant dark:text-dark-on-surface-variant">
              <span className="text-light-on-surface dark:text-dark-on-surface">
                HQ // Hebbal 2nd Stage, Mayura Circle, Mysore, Karnataka — 570016
              </span>
              <div className="flex flex-wrap items-center gap-gutter-md">
                <a
                  href="tel:+919449399228"
                  className="hover:text-accent transition-colors duration-state-change tabular-nums"
                >
                  TEL: +91 94493 99228
                </a>
                <a
                  href="mailto:iamstreetwars@gmail.com"
                  className="hover:text-accent transition-colors duration-state-change"
                >
                  EMAIL: iamstreetwars@gmail.com
                </a>
              </div>
            </address>
          </div>

          <div className="lg:col-span-3 grid grid-cols-2 gap-gutter-lg">
            <div className="flex flex-col gap-gutter-sm">
              <span className="font-label text-label-md uppercase text-accent">
                INDEX
              </span>
              <a
                href="#archival-index"
                className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface transition-colors duration-state-change"
              >
                Drop 04
              </a>
              <a
                href="#lookbook"
                className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface transition-colors duration-state-change"
              >
                Lookbook
              </a>
              <a
                href="#coming-soon"
                className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface transition-colors duration-state-change"
              >
                Recommend Drop
              </a>
            </div>
            <div className="flex flex-col gap-gutter-sm items-start">
              <span className="font-label text-label-md uppercase text-accent">
                RIDER INDIA
              </span>
              <button
                type="button"
                onClick={() => onOpenClientInfo('sizing')}
                className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface transition-colors duration-state-change cursor-pointer"
              >
                Fit &amp; Armor
              </button>
              <button
                type="button"
                onClick={() => onOpenClientInfo('shipping')}
                className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface transition-colors duration-state-change cursor-pointer"
              >
                Pan-India Dispatch
              </button>
              <button
                type="button"
                onClick={() => onOpenClientInfo('returns')}
                className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface transition-colors duration-state-change cursor-pointer"
              >
                Returns &amp; Support
              </button>
              <button
                type="button"
                onClick={onOpenAdminPanel}
                className="font-label text-label-sm uppercase text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-accent transition-colors duration-state-change cursor-pointer pt-1"
              >
                {isAdminSignedIn ? 'Admin Dev Panel' : 'Studio Login'}
              </button>
            </div>
          </div>

          <div className="lg:col-span-4 flex flex-col gap-gutter-sm">
            <span className="font-label text-label-md uppercase text-accent">
              NIGHT-RUN ACCESS
            </span>
            <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Get early drop alerts, Mysore–Bangalore weekend ride meetups, and custom anime print releases 24 hours before public launch.
            </p>
            <form
              onSubmit={handleSubmit}
              className="flex flex-col sm:flex-row gap-gutter-sm pt-gutter-xs"
            >
              <label htmlFor="newsletter-email" className="sr-only">
                Email address
              </label>
              <input
                id="newsletter-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="ENTER EMAIL"
                className="flex-1 px-gutter-md py-gutter-sm rounded-none bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant font-label text-label-md text-light-on-surface dark:text-dark-on-surface placeholder:text-light-on-surface-variant dark:placeholder:text-dark-on-surface-variant focus:border-accent focus:outline-none"
              />
              <button
                type="submit"
                className="px-gutter-lg py-gutter-sm rounded-none bg-accent text-on-accent font-label text-label-md uppercase tracking-widest hover:opacity-90 transition-opacity whitespace-nowrap cursor-pointer"
              >
                Join
              </button>
            </form>
            {submittedEmail && (
              <p
                role="status"
                className="font-label text-label-sm uppercase text-accent pt-gutter-xs"
              >
                ACCESS GRANTED // INVITE SENT TO {submittedEmail}
              </p>
            )}
          </div>
        </div>

        <div className="pt-gutter-lg flex flex-col sm:flex-row items-center justify-between gap-gutter-sm">
          <span className="font-label text-label-sm uppercase text-light-on-surface-variant dark:text-dark-on-surface-variant">
            © 2026 STREETWARS INDIA // MYSORE – BANGALORE.
          </span>
          <span className="font-label text-label-sm uppercase text-light-on-surface-variant dark:text-dark-on-surface-variant">
            HEBBAL 2ND STAGE, MAYURA CIRCLE · PIN 570016
          </span>
        </div>
      </div>
    </footer>
  );
}
