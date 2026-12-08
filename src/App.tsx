import { useCallback, useEffect, useState } from 'react';
import type { User } from 'firebase/auth';
import { MotionConfig } from 'motion/react';
import { INITIAL_CART, PRODUCTS, type CartItem, type Product } from './data/catalog';
import {
  clearWorkspaceAccessToken,
  initWorkspaceAuth,
  isAuthorizedAdmin,
  signInWithGoogleWorkspace,
  signOutGoogleWorkspace,
} from './lib/firebase';
import { subscribeToCatalog } from './lib/catalogStore';
import {
  DEFAULT_PAYMENT_CONFIG,
  subscribeToAdBannerConfig,
  subscribeToOrders,
  subscribeToPaymentConfig,
  subscribeToSheetsConfig,
  type AdBannerConfig,
  type OrderRecord,
  type PaymentConfig,
  type SheetsConfig,
} from './lib/orderStore';
import { Preloader } from './components/Preloader';
import { Header } from './components/Header';
import { HeroSection } from './components/HeroSection';
import { MarqueeTicker } from './components/MarqueeTicker';
import { AdVideoScreen } from './components/AdVideoScreen';
import { ProductIndex } from './components/ProductIndex';
import { ComingSoonPoster } from './components/ComingSoonPoster';
import { LookbookSection } from './components/LookbookSection';
import { Footer, type ClientInfoTopic } from './components/Footer';
import { CartDrawer } from './components/CartDrawer';
import { QuickViewModal } from './components/QuickViewModal';
import { MobileNavDrawer } from './components/MobileNavDrawer';
import { ClientInfoModal } from './components/ClientInfoModal';
import { AdminDevPanel } from './components/AdminDevPanel';
import { WhatsAppButton } from './components/WhatsAppButton';

export default function App() {
  const [preloaderDone, setPreloaderDone] = useState(false);
  const [products, setProducts] = useState<Product[]>(PRODUCTS);
  const [isCloudSynced, setIsCloudSynced] = useState(false);
  const [paymentConfig, setPaymentConfig] = useState<PaymentConfig>(
    DEFAULT_PAYMENT_CONFIG
  );
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [sheetsConfig, setSheetsConfig] = useState<SheetsConfig | null>(null);
  const [adBanner, setAdBanner] = useState<AdBannerConfig | null>(null);
  const [cart, setCart] = useState<CartItem[]>(INITIAL_CART);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isMobileNavOpen, setIsMobileNavOpen] = useState(false);
  const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(null);
  const [clientInfoTopic, setClientInfoTopic] = useState<ClientInfoTopic | null>(null);

  // Admin Auth & Catalog Dev Panel states
  const [user, setUser] = useState<User | null>(null);
  const [workspaceToken, setWorkspaceToken] = useState<string | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [isAdminPanelOpen, setIsAdminPanelOpen] = useState(false);

  const isAdminSignedIn = isAuthorizedAdmin(user);

  useEffect(() => {
    const unsubAuth = initWorkspaceAuth(({ user: nextUser, accessToken }) => {
      setUser(nextUser);
      setWorkspaceToken(accessToken);
      setAuthReady(true);
    });
    return unsubAuth;
  }, []);

  useEffect(() => {
    const unsubCatalog = subscribeToCatalog((state) => {
      setProducts(state.products);
      setIsCloudSynced(state.isCloudSynced);
    });
    const unsubPayment = subscribeToPaymentConfig(setPaymentConfig);
    const unsubAdBanner = subscribeToAdBannerConfig(setAdBanner);
    return () => {
      unsubCatalog();
      unsubPayment();
      unsubAdBanner();
    };
  }, []);

  useEffect(() => {
    if (!authReady) return;
    const unsubOrders = subscribeToOrders(isAdminSignedIn, setOrders);
    const unsubSheets = subscribeToSheetsConfig(isAdminSignedIn, setSheetsConfig);
    return () => {
      unsubOrders();
      unsubSheets();
    };
  }, [authReady, isAdminSignedIn]);

  const handleAdminSignIn = useCallback(async () => {
    setAuthError(null);
    try {
      const { user: nextUser, accessToken } = await signInWithGoogleWorkspace();
      setUser(nextUser);
      setWorkspaceToken(accessToken);
    } catch (err) {
      setAuthError(
        err instanceof Error ? err.message : 'Google Sign-In could not be completed.'
      );
    }
  }, []);

  const handleAdminSignOut = useCallback(async () => {
    setAuthError(null);
    setWorkspaceToken(null);
    await signOutGoogleWorkspace();
  }, []);

  const handleClearWorkspaceToken = useCallback(() => {
    clearWorkspaceAccessToken();
    setWorkspaceToken(null);
  }, []);

  const handlePreloaderComplete = useCallback(() => {
    setPreloaderDone(true);
  }, []);

  const addToCart = useCallback(
    (productId: string, sizeOverride?: string, printOptionOverride?: string) => {
      const prod = products.find((p) => p.id === productId);
      if (!prod) return;
      const size = sizeOverride || prod.defaultSize;
      const printOption = printOptionOverride ?? prod.printOptions?.[0];

      setCart((prev) => {
        const existing = prev.find(
          (item) =>
            item.id === productId &&
            item.size === size &&
            item.printOption === printOption
        );
        if (existing) {
          return prev.map((item) =>
            item.id === productId &&
            item.size === size &&
            item.printOption === printOption
              ? { ...item, qty: item.qty + 1 }
              : item
          );
        }
        return [
          ...prev,
          {
            id: prod.id,
            sku: prod.sku,
            name: prod.name,
            price: prod.price,
            size,
            printOption,
            img: prod.frontImg,
            qty: 1,
          },
        ];
      });
      setIsCartOpen(true);
    },
    [products]
  );

  const updateCartQty = useCallback(
    (id: string, size: string, delta: number, printOption?: string) => {
      setCart((prev) =>
        prev
          .map((item) =>
            item.id === id &&
            item.size === size &&
            item.printOption === printOption
              ? { ...item, qty: item.qty + delta }
              : item
          )
          .filter((item) => item.qty > 0)
      );
    },
    []
  );

  const removeCartItem = useCallback(
    (id: string, size: string, printOption?: string) => {
      setCart((prev) =>
        prev.filter(
          (item) =>
            !(
              item.id === id &&
              item.size === size &&
              item.printOption === printOption
            )
        )
      );
    },
    []
  );

  const clearCart = useCallback(() => {
    setCart([]);
  }, []);

  const cartCount = cart.reduce((sum, item) => sum + item.qty, 0);

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen bg-light-surface dark:bg-dark-surface text-light-on-surface dark:text-dark-on-surface font-body antialiased selection:bg-accent selection:text-on-accent overflow-x-hidden">
        {!preloaderDone && <Preloader onComplete={handlePreloaderComplete} />}

        <Header
          cartCount={cartCount}
          onOpenCart={() => setIsCartOpen(true)}
          onOpenMobileNav={() => setIsMobileNavOpen(true)}
        />

        <main id="top" className="w-full">
          <HeroSection />
          <MarqueeTicker />
          <AdVideoScreen adBanner={adBanner} />
          <ProductIndex
            products={products}
            onQuickAdd={(productId) => addToCart(productId)}
            onQuickView={(product) => setQuickViewProduct(product)}
          />
          <ComingSoonPoster />
          <LookbookSection />
        </main>

        <Footer
          onOpenClientInfo={(topic) => setClientInfoTopic(topic)}
          onOpenAdminPanel={() => setIsAdminPanelOpen(true)}
          isAdminSignedIn={isAdminSignedIn}
        />

        {preloaderDone && <WhatsAppButton />}

        <CartDrawer
          isOpen={isCartOpen}
          items={cart}
          paymentConfig={paymentConfig}
          onClose={() => setIsCartOpen(false)}
          onUpdateQty={updateCartQty}
          onRemoveItem={removeCartItem}
          onClearCart={clearCart}
        />

        <QuickViewModal
          product={quickViewProduct}
          onClose={() => setQuickViewProduct(null)}
          onAcquire={(productId, size, printOption) => {
            setQuickViewProduct(null);
            addToCart(productId, size, printOption);
          }}
        />

        <MobileNavDrawer
          isOpen={isMobileNavOpen}
          onClose={() => setIsMobileNavOpen(false)}
        />

        <ClientInfoModal
          topic={clientInfoTopic}
          onSelectTopic={(topic) => setClientInfoTopic(topic)}
          onClose={() => setClientInfoTopic(null)}
        />

        <AdminDevPanel
          isOpen={isAdminPanelOpen}
          onOpenChange={setIsAdminPanelOpen}
          user={user}
          workspaceToken={workspaceToken}
          onClearWorkspaceToken={handleClearWorkspaceToken}
          authReady={authReady}
          onSignIn={handleAdminSignIn}
          onSignOut={handleAdminSignOut}
          authError={authError}
          products={products}
          isCloudSynced={isCloudSynced}
          orders={orders}
          paymentConfig={paymentConfig}
          sheetsConfig={sheetsConfig}
          adBanner={adBanner}
        />
      </div>
    </MotionConfig>
  );
}
