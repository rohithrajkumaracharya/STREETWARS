import { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  DISPLAY_SECTIONS,
  type Product,
  type ProductCategory,
} from '../data/catalog';
import { SafeImage } from './SafeImage';

interface ProductIndexProps {
  products: Product[];
  onQuickAdd: (productId: string) => void;
  onQuickView: (product: Product) => void;
}

export function ProductIndex({
  products,
  onQuickAdd,
  onQuickView,
}: ProductIndexProps) {
  const [activeFilter, setActiveFilter] = useState<ProductCategory>('all');
  const [justAddedId, setJustAddedId] = useState<string | null>(null);

  const filterTabs: { id: ProductCategory; label: string }[] = [
    { id: 'all', label: `All (${products.length})` },
    { id: 'tshirts', label: 'T-Shirts' },
    { id: 'hoodies', label: 'Hoodies' },
    { id: 'trousers', label: 'Trousers' },
    { id: 'custom-printed', label: 'Custom Printed' },
    { id: 'mugs', label: 'Printed Mugs' },
  ];

  const visibleSections =
    activeFilter === 'all'
      ? DISPLAY_SECTIONS
      : DISPLAY_SECTIONS.filter((sec) => sec.id === activeFilter);

  const handleQuickAddClick = (productId: string) => {
    setJustAddedId(productId);
    onQuickAdd(productId);
    window.setTimeout(() => {
      setJustAddedId((curr) => (curr === productId ? null : curr));
    }, 1000);
  };

  const renderProductCard = (product: Product, index: number) => {
    const showLowStock = product.badgeVariant === 'accent';
    const badgeText = product.badge;
    const isAdded = justAddedId === product.id;

    return (
      <motion.article
        key={product.id}
        layout
        initial={{ opacity: 0, y: 16 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.15 }}
        transition={{
          duration: 0.36,
          delay: index * 0.05,
          ease: [0.16, 1, 0.3, 1],
        }}
        whileHover={{ y: -3 }}
        className="product-card group relative bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant rounded-none flex flex-col justify-between overflow-hidden transition-colors duration-state-change hover:border-accent"
      >
        {/* Hover Corner Reticles */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute top-0 left-0 w-2 h-2 border-t-2 border-l-2 border-accent opacity-0 group-hover:opacity-100 transition-opacity duration-state-change z-20"
        />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute top-0 right-0 w-2 h-2 border-t-2 border-r-2 border-accent opacity-0 group-hover:opacity-100 transition-opacity duration-state-change z-20"
        />

        <div>
          <div className="relative aspect-[4/5] bg-dark-surface-container-lowest overflow-hidden">
            <button
              type="button"
              onClick={() => onQuickView(product)}
              aria-label={`Inspect ${product.name}`}
              className="block w-full h-full cursor-pointer text-left"
            >
              <SafeImage
                src={product.frontImg}
                alt={product.frontAlt}
                fallbackLabel={product.name}
                className="w-full h-full object-cover transition-transform duration-surface-enter group-hover:scale-105"
              />
            </button>

            {/* 3M Headlight Reflective Sheen Sweep */}
            <div
              aria-hidden="true"
              className="reflective-sheen pointer-events-none absolute inset-0"
            />

            {/* Top Left Rating Tag */}
            <span
              className={`absolute top-gutter-sm left-gutter-sm px-gutter-sm py-gutter-xs font-label text-label-sm uppercase pointer-events-none ${
                showLowStock
                  ? 'bg-accent text-on-accent'
                  : 'bg-dark-surface-container-lowest/85 backdrop-blur-md border border-dark-outline-variant text-dark-on-surface'
              }`}
            >
              {badgeText}
            </span>

            {/* Quick View Trigger */}
            <button
              type="button"
              onClick={() => onQuickView(product)}
              className="absolute top-gutter-sm right-gutter-sm px-gutter-sm py-gutter-xs bg-dark-surface-container-lowest/85 backdrop-blur-md border border-dark-outline-variant font-label text-label-sm uppercase text-dark-on-surface sm:opacity-0 sm:group-hover:opacity-100 focus:opacity-100 transition-opacity duration-state-change hover:border-accent hover:text-accent cursor-pointer whitespace-nowrap"
            >
              Quick View
            </button>
          </div>

          <header className="p-gutter-md flex flex-col gap-gutter-xs">
            <div className="flex items-baseline justify-between gap-gutter-sm">
              <span className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                {product.sku}
              </span>
              <span className="font-label text-label-lg tabular-nums text-accent">
                ₹{product.price.toLocaleString('en-IN')}
              </span>
            </div>
            <h3 className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">
              <button
                type="button"
                onClick={() => onQuickView(product)}
                className="text-left hover:text-accent transition-colors duration-state-change cursor-pointer"
              >
                {product.name}
              </button>
            </h3>
            <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
              {product.shortDesc}
            </p>
          </header>
        </div>

        <footer className="p-gutter-md pt-0 flex items-center gap-gutter-sm">
          <button
            type="button"
            onClick={() => handleQuickAddClick(product.id)}
            className={`flex-1 py-gutter-sm px-gutter-md border font-label text-label-sm uppercase tracking-wider rounded-none transition-colors duration-state-change whitespace-nowrap cursor-pointer ${
              isAdded
                ? 'bg-accent text-on-accent border-accent'
                : 'bg-light-surface-container-high dark:bg-dark-surface-container-high text-light-on-surface dark:text-dark-on-surface border-light-outline-variant dark:border-dark-outline-variant hover:bg-accent hover:text-on-accent hover:border-accent'
            }`}
          >
            {isAdded ? 'Added to Bag' : `Quick Add — ${product.defaultSize}`}
          </button>
        </footer>
      </motion.article>
    );
  };

  return (
    <section
      id="archival-index"
      className="max-w-[1280px] mx-auto px-gutter-md md:px-gutter-lg py-section-sm md:py-section-lg flex flex-col gap-section-sm"
    >
      {/* Master Catalog Filter Bar */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-gutter-md pb-gutter-md border-b border-light-outline-variant dark:border-dark-outline-variant">
        <div className="flex flex-col gap-gutter-xs">
          <span className="font-label text-label-sm uppercase tracking-widest text-accent">
            DROP 04 // INDIA RIDER &amp; STREETWEAR CATALOG
          </span>
          <h2 className="font-display text-display-lg-mobile md:text-display-lg uppercase text-light-on-surface dark:text-dark-on-surface">
            WESTERN CUTS, RIDER ARMOR &amp; MUGS
          </h2>
        </div>

        <div
          role="tablist"
          aria-label="Filter display sections by product type"
          className="flex flex-wrap items-center gap-gutter-xs"
        >
          {filterTabs.map((tab) => {
            const isActive = activeFilter === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setActiveFilter(tab.id)}
                className={`relative px-gutter-md py-gutter-xs border font-label text-label-sm uppercase tracking-wider transition-colors duration-state-change whitespace-nowrap shrink-0 cursor-pointer ${
                  isActive
                    ? 'border-accent text-on-accent'
                    : 'border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface hover:border-accent'
                }`}
              >
                {isActive && (
                  <motion.span
                    layoutId="activeFilterTabBg"
                    transition={{ type: 'spring', stiffness: 460, damping: 34 }}
                    className="absolute inset-0 bg-accent z-0"
                    aria-hidden="true"
                  />
                )}
                <span className="relative z-10">{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Dedicated Display Sections */}
      <AnimatePresence mode="wait">
        <motion.div
          key={activeFilter}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
          className="flex flex-col gap-section-sm md:gap-section-lg"
        >
          {visibleSections.map((section) => {
            const sectionProducts = products.filter((p) => p.category === section.id);
            if (activeFilter === 'all' && sectionProducts.length === 0) {
              return null;
            }

            return (
              <div
                key={section.id}
                id={`section-${section.id}`}
                className="flex flex-col gap-gutter-md"
              >
                {/* Section Header */}
                <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-gutter-xs pb-gutter-sm border-b border-light-outline-variant dark:border-dark-outline-variant">
                  <div className="flex items-baseline gap-gutter-sm">
                    <span className="font-label text-label-md tabular-nums text-accent">
                      {section.index} //
                    </span>
                    <h3 className="font-headline text-headline-lg-mobile md:text-headline-lg uppercase text-light-on-surface dark:text-dark-on-surface">
                      {section.title}
                    </h3>
                  </div>
                  <p className="font-label text-label-sm uppercase tracking-wider text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    {section.subtitle}
                  </p>
                </div>

                {sectionProducts.length === 0 ? (
                  <div className="p-gutter-lg border border-light-outline-variant dark:border-dark-outline-variant text-center font-label text-label-sm uppercase text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    No active listings in {section.title} right now.
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-gutter-lg items-stretch">
                    {sectionProducts.map((product, idx) =>
                      renderProductCard(product, idx)
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </motion.div>
      </AnimatePresence>
    </section>
  );
}
