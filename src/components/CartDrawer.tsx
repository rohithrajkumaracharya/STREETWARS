import { useEffect, useState, type FormEvent } from 'react';
import {
  ArrowLeft,
  Check,
  Copy,
  ShieldCheck,
  Smartphone,
  Trash2,
  X,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { QRCodeSVG } from 'qrcode.react';
import type { CartItem } from '../data/catalog';
import {
  buildUpiUri,
  createCustomerOrder,
  FREE_SHIPPING_THRESHOLD,
  INDIAN_STATES,
  SHIPPING_FEE_BELOW_THRESHOLD,
  type PaymentConfig,
} from '../lib/orderStore';
import { SafeImage } from './SafeImage';

interface CartDrawerProps {
  isOpen: boolean;
  items: CartItem[];
  paymentConfig: PaymentConfig;
  onClose: () => void;
  onUpdateQty: (id: string, size: string, delta: number, printOption?: string) => void;
  onRemoveItem: (id: string, size: string, printOption?: string) => void;
  onClearCart: () => void;
}

type CheckoutStep = 'bag' | 'address' | 'upi' | 'confirmed';

interface ConfirmedSummary {
  orderRef: string;
  utrNumber: string;
  totalAmount: number;
  customerName: string;
  city: string;
  pincode: string;
}

export function CartDrawer({
  isOpen,
  items,
  paymentConfig,
  onClose,
  onUpdateQty,
  onRemoveItem,
  onClearCart,
}: CartDrawerProps) {
  const [step, setStep] = useState<CheckoutStep>('bag');
  const [draftOrderRef, setDraftOrderRef] = useState<string>(
    () => `SW04-${Math.floor(1000 + Math.random() * 9000)}`
  );

  // Delivery address fields
  const [customerName, setCustomerName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [addressLine, setAddressLine] = useState('');
  const [city, setCity] = useState('');
  const [stateName, setStateName] = useState('Karnataka');
  const [pincode, setPincode] = useState('');

  // UPI submission states
  const [utrNumber, setUtrNumber] = useState('');
  const [copiedUpi, setCopiedUpi] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [checkoutError, setCheckoutError] = useState<string | null>(null);
  const [confirmed, setConfirmed] = useState<ConfirmedSummary | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  useEffect(() => {
    if (items.length > 0 && step === 'confirmed') {
      setConfirmed(null);
      setStep('bag');
    }
  }, [items.length, step]);

  const totalQty = items.reduce((sum, item) => sum + item.qty, 0);
  const subtotal = items.reduce((sum, item) => sum + item.price * item.qty, 0);
  const qualifiesFreeShipping = subtotal >= FREE_SHIPPING_THRESHOLD;
  const remainingForFreeShipping = Math.max(0, FREE_SHIPPING_THRESHOLD - subtotal);
  const shippingFee = items.length === 0 ? 0 : qualifiesFreeShipping ? 0 : SHIPPING_FEE_BELOW_THRESHOLD;
  const totalAmount = subtotal + shippingFee;

  const hasValidUpi = Boolean(paymentConfig.upiId.trim());
  const upiDeepLink = hasValidUpi
    ? buildUpiUri({
        upiId: paymentConfig.upiId,
        payeeName: paymentConfig.payeeName,
        amount: totalAmount,
        orderRef: draftOrderRef,
      })
    : '';

  const handleOpenAddressStep = () => {
    if (items.length === 0) return;
    setCheckoutError(null);
    setDraftOrderRef(`SW04-${Math.floor(1000 + Math.random() * 9000)}`);
    setStep('address');
  };

  const handleAddressSubmit = (e: FormEvent) => {
    e.preventDefault();
    setCheckoutError(null);

    const cleanPhone = phone.replace(/\D/g, '');
    if (!/^[6-9][0-9]{9}$/.test(cleanPhone)) {
      setCheckoutError('Enter a valid 10-digit Indian mobile number starting with 6–9.');
      return;
    }

    const cleanPin = pincode.replace(/\D/g, '');
    if (!/^[1-9][0-9]{5}$/.test(cleanPin)) {
      setCheckoutError('Enter a valid 6-digit Indian PIN code.');
      return;
    }

    setStep('upi');
  };

  const handleCopyUpi = async () => {
    if (!paymentConfig.upiId) return;
    try {
      await navigator.clipboard.writeText(paymentConfig.upiId);
      setCopiedUpi(true);
      window.setTimeout(() => setCopiedUpi(false), 1800);
    } catch {
      // Fallback ignored if clipboard blocked
    }
  };

  const handleConfirmOrder = async (e: FormEvent) => {
    e.preventDefault();
    if (!hasValidUpi) return;

    setSubmitting(true);
    setCheckoutError(null);

    try {
      const result = await createCustomerOrder({
        orderRef: draftOrderRef,
        customerName,
        phone,
        email,
        addressLine,
        city,
        state: stateName,
        pincode,
        items,
        subtotal,
        shippingFee,
        totalAmount,
        upiIdUsed: paymentConfig.upiId,
        utrNumber,
      });

      setConfirmed({
        orderRef: result.orderRef,
        utrNumber: utrNumber.trim().toUpperCase(),
        totalAmount,
        customerName: customerName.trim(),
        city: city.trim(),
        pincode: pincode.trim(),
      });
      setUtrNumber('');
      onClearCart();
      setStep('confirmed');
    } catch (err) {
      setCheckoutError(
        err instanceof Error ? err.message : 'Unable to submit order. Please try again.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div
          className="fixed inset-0 z-50 flex justify-end"
          role="dialog"
          aria-modal="true"
          aria-labelledby="acquisition-bag-title"
        >
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.22 }}
            onClick={onClose}
            className="fixed inset-0 bg-[#0E0E11]/80 backdrop-blur-sm"
          />

          {/* Drawer Panel */}
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
            className="relative z-10 h-full max-h-screen w-full max-w-md bg-light-surface-container-lowest/95 dark:bg-dark-surface-container-lowest/95 backdrop-blur-md text-light-on-surface dark:text-dark-on-surface border-l border-light-outline-variant dark:border-dark-outline-variant flex flex-col justify-between p-gutter-lg"
          >
            <header className="flex items-center justify-between pb-gutter-md border-b border-light-outline-variant dark:border-dark-outline-variant">
              <div className="flex items-center gap-gutter-sm">
                {(step === 'address' || step === 'upi') && (
                  <button
                    type="button"
                    onClick={() => {
                      setCheckoutError(null);
                      setStep(step === 'upi' ? 'address' : 'bag');
                    }}
                    aria-label="Go back"
                    className="w-8 h-8 inline-flex items-center justify-center border border-light-outline-variant dark:border-dark-outline-variant hover:border-accent hover:text-accent cursor-pointer"
                  >
                    <ArrowLeft className="w-4 h-4" aria-hidden="true" />
                  </button>
                )}
                <div className="flex items-baseline gap-gutter-sm">
                  <h2 id="acquisition-bag-title" className="font-title text-title-lg uppercase">
                    {step === 'bag'
                      ? 'Acquisition Bag'
                      : step === 'address'
                        ? 'Delivery Details'
                        : step === 'upi'
                          ? 'UPI Direct Pay'
                          : 'Order Logged'}
                  </h2>
                  {step === 'bag' && (
                    <span className="font-label text-label-sm tabular-nums text-accent">
                      ({totalQty})
                    </span>
                  )}
                </div>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close bag drawer"
                className="w-9 h-9 inline-flex items-center justify-center border border-light-outline-variant dark:border-dark-outline-variant hover:border-accent hover:text-accent transition-colors duration-state-change cursor-pointer"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </header>

            {/* Free Shipping Progress */}
            {step === 'bag' && items.length > 0 && (
              <div className="py-gutter-sm border-b border-light-outline-variant dark:border-dark-outline-variant flex flex-col gap-gutter-xs">
                <span className="font-label text-label-sm uppercase text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  {qualifiesFreeShipping
                    ? 'FREE PAN-INDIA EXPRESS DISPATCH UNLOCKED'
                    : `ADD ₹${remainingForFreeShipping.toLocaleString('en-IN')} FOR FREE PAN-INDIA DISPATCH`}
                </span>
                <div className="w-full h-1 bg-light-surface-container dark:bg-dark-surface-container overflow-hidden">
                  <div
                    className="h-full bg-accent transition-all duration-state-change"
                    style={{
                      width: `${Math.min(100, (subtotal / FREE_SHIPPING_THRESHOLD) * 100)}%`,
                    }}
                  />
                </div>
              </div>
            )}

            {/* Body */}
            <div className="flex-1 overflow-y-auto py-gutter-md flex flex-col gap-gutter-md">
              {step === 'confirmed' && confirmed ? (
                <div className="my-auto p-gutter-lg bg-dark-surface-container border border-accent flex flex-col gap-gutter-md">
                  <div className="flex items-center gap-gutter-sm text-accent">
                    <Check className="w-4 h-4" aria-hidden="true" />
                    <span className="font-label text-label-md uppercase tracking-widest">
                      ORDER SUBMITTED // VERIFYING UTR
                    </span>
                  </div>
                  <p className="font-title text-title-lg text-dark-on-surface">
                    Order #{confirmed.orderRef}
                  </p>
                  <div className="p-gutter-sm bg-dark-surface-container-low border border-dark-outline-variant flex flex-col gap-1 font-label text-label-sm uppercase">
                    <span className="text-dark-on-surface">
                      Amount: ₹{confirmed.totalAmount.toLocaleString('en-IN')}
                    </span>
                    <span className="text-accent">UTR Ref: {confirmed.utrNumber}</span>
                    <span className="text-dark-on-surface-variant">
                      Dispatch to: {confirmed.customerName}, {confirmed.city} — {confirmed.pincode}
                    </span>
                  </div>
                  <p className="font-body text-body-md text-dark-on-surface-variant">
                    Our Mysore – Bangalore studio will verify your UPI transaction and dispatch within 24 hours. Questions? Call/WhatsApp +91 94493 99228 or email iamstreetwars@gmail.com.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setConfirmed(null);
                      setStep('bag');
                      onClose();
                    }}
                    className="w-full py-gutter-sm bg-accent text-on-accent font-label text-label-md uppercase tracking-widest hover:opacity-90 transition-opacity cursor-pointer"
                  >
                    Continue Shopping
                  </button>
                </div>
              ) : step === 'address' ? (
                <form id="checkout-address-form" onSubmit={handleAddressSubmit} className="flex flex-col gap-gutter-sm">
                  <div className="p-gutter-sm bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant flex items-center justify-between font-label text-label-sm uppercase">
                    <span>{totalQty} Items · Subtotal ₹{subtotal.toLocaleString('en-IN')}</span>
                    <span className="text-accent">
                      {shippingFee === 0 ? 'FREE SHIPPING' : `+ ₹${shippingFee} COURIER`}
                    </span>
                  </div>

                  {checkoutError && (
                    <p role="alert" className="p-gutter-sm border border-accent bg-accent/10 font-label text-label-sm uppercase text-accent">
                      {checkoutError}
                    </p>
                  )}

                  <label className="flex flex-col gap-1">
                    <span className="font-label text-label-sm uppercase text-light-on-surface-variant dark:text-dark-on-surface-variant">
                      Full Name *
                    </span>
                    <input
                      type="text"
                      required
                      minLength={2}
                      maxLength={80}
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      placeholder="Rohan Kulkarni"
                      className="px-gutter-sm py-gutter-xs bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant font-body text-body-md focus:border-accent focus:outline-none"
                    />
                  </label>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-sm">
                    <label className="flex flex-col gap-1">
                      <span className="font-label text-label-sm uppercase text-light-on-surface-variant dark:text-dark-on-surface-variant">
                        Mobile (+91) *
                      </span>
                      <input
                        type="tel"
                        required
                        maxLength={10}
                        value={phone}
                        onChange={(e) => setPhone(e.target.value.replace(/\D/g, '').slice(0, 10))}
                        placeholder="9876543210"
                        className="px-gutter-sm py-gutter-xs bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant font-label text-label-sm tabular-nums focus:border-accent focus:outline-none"
                      />
                    </label>

                    <label className="flex flex-col gap-1">
                      <span className="font-label text-label-sm uppercase text-light-on-surface-variant dark:text-dark-on-surface-variant">
                        Email (Optional)
                      </span>
                      <input
                        type="email"
                        maxLength={100}
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="rider@gmail.com"
                        className="px-gutter-sm py-gutter-xs bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant font-body text-body-md focus:border-accent focus:outline-none"
                      />
                    </label>
                  </div>

                  <label className="flex flex-col gap-1">
                    <span className="font-label text-label-sm uppercase text-light-on-surface-variant dark:text-dark-on-surface-variant">
                      House / Flat, Street &amp; Landmark *
                    </span>
                    <input
                      type="text"
                      required
                      minLength={5}
                      maxLength={180}
                      value={addressLine}
                      onChange={(e) => setAddressLine(e.target.value)}
                      placeholder="#42, 2nd Cross, Near Mayura Circle, Hebbal 2nd Stage"
                      className="px-gutter-sm py-gutter-xs bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant font-body text-body-md focus:border-accent focus:outline-none"
                    />
                  </label>

                  <div className="grid grid-cols-2 gap-gutter-sm">
                    <label className="flex flex-col gap-1">
                      <span className="font-label text-label-sm uppercase text-light-on-surface-variant dark:text-dark-on-surface-variant">
                        City *
                      </span>
                      <input
                        type="text"
                        required
                        minLength={2}
                        maxLength={60}
                        value={city}
                        onChange={(e) => setCity(e.target.value)}
                        placeholder="Mysore"
                        className="px-gutter-sm py-gutter-xs bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant font-body text-body-md focus:border-accent focus:outline-none"
                      />
                    </label>

                    <label className="flex flex-col gap-1">
                      <span className="font-label text-label-sm uppercase text-light-on-surface-variant dark:text-dark-on-surface-variant">
                        PIN Code *
                      </span>
                      <input
                        type="text"
                        required
                        maxLength={6}
                        value={pincode}
                        onChange={(e) => setPincode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                        placeholder="570016"
                        className="px-gutter-sm py-gutter-xs bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant font-label text-label-sm tabular-nums focus:border-accent focus:outline-none"
                      />
                    </label>
                  </div>

                  <label className="flex flex-col gap-1">
                    <span className="font-label text-label-sm uppercase text-light-on-surface-variant dark:text-dark-on-surface-variant">
                      State / UT *
                    </span>
                    <select
                      value={stateName}
                      onChange={(e) => setStateName(e.target.value)}
                      className="px-gutter-sm py-gutter-xs bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant font-body text-body-md focus:border-accent focus:outline-none"
                    >
                      {INDIAN_STATES.map((st) => (
                        <option key={st} value={st}>
                          {st}
                        </option>
                      ))}
                    </select>
                  </label>
                </form>
              ) : step === 'upi' ? (
                <div className="flex flex-col gap-gutter-md">
                  <div className="p-gutter-sm bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant flex items-center justify-between">
                    <div className="flex flex-col">
                      <span className="font-label text-label-sm uppercase text-accent">
                        ORDER #{draftOrderRef}
                      </span>
                      <span className="font-label text-label-sm uppercase text-light-on-surface-variant dark:text-dark-on-surface-variant">
                        0% Platform Fee · Direct UPI
                      </span>
                    </div>
                    <span className="font-title text-title-lg tabular-nums text-accent">
                      ₹{totalAmount.toLocaleString('en-IN')}
                    </span>
                  </div>

                  {!hasValidUpi ? (
                    <div className="p-gutter-md border border-accent bg-accent/10 flex flex-col gap-gutter-sm">
                      <span className="font-label text-label-md uppercase text-accent">
                        MERCHANT UPI ID NOT CONFIGURED YET
                      </span>
                      <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                        Store admin (<strong className="text-light-on-surface dark:text-dark-on-surface">iamstreetwars@gmail.com</strong>) must add a verified Merchant UPI ID inside the Admin Dev Panel → UPI Payment tab before orders can be paid.
                      </p>
                    </div>
                  ) : (
                    <form id="checkout-upi-form" onSubmit={handleConfirmOrder} className="flex flex-col gap-gutter-md">
                      {/* Scannable QR Code Card */}
                      <div className="p-gutter-md border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container-low flex flex-col items-center gap-gutter-sm text-center">
                        <div className="bg-white p-3 border border-black/15">
                          <QRCodeSVG
                            value={upiDeepLink}
                            size={172}
                            level="M"
                            includeMargin={false}
                          />
                        </div>
                        <span className="font-label text-label-sm uppercase text-light-on-surface dark:text-dark-on-surface">
                          Scan with GPay · PhonePe · Paytm · BHIM
                        </span>
                        <div className="flex items-center gap-gutter-xs">
                          <code className="px-gutter-sm py-1 bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant font-label text-label-sm">
                            {paymentConfig.upiId}
                          </code>
                          <button
                            type="button"
                            onClick={() => void handleCopyUpi()}
                            className="inline-flex items-center gap-1 px-gutter-sm py-1 border border-light-outline-variant dark:border-dark-outline-variant hover:border-accent hover:text-accent font-label text-label-sm uppercase cursor-pointer"
                          >
                            {copiedUpi ? (
                              <>
                                <Check className="w-3.5 h-3.5 text-accent" aria-hidden="true" />
                                <span>Copied</span>
                              </>
                            ) : (
                              <>
                                <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                                <span>Copy</span>
                              </>
                            )}
                          </button>
                        </div>

                        <a
                          href={upiDeepLink}
                          className="w-full inline-flex items-center justify-center gap-gutter-xs py-gutter-sm px-gutter-md border border-accent text-accent hover:bg-accent hover:text-on-accent font-label text-label-sm uppercase tracking-widest transition-colors"
                        >
                          <Smartphone className="w-4 h-4" aria-hidden="true" />
                          <span>Open UPI App to Pay ₹{totalAmount.toLocaleString('en-IN')}</span>
                        </a>

                        {paymentConfig.merchantNote && (
                          <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                            {paymentConfig.merchantNote}
                          </p>
                        )}
                      </div>

                      {checkoutError && (
                        <p role="alert" className="p-gutter-sm border border-accent bg-accent/10 font-label text-label-sm uppercase text-accent">
                          {checkoutError}
                        </p>
                      )}

                      <label className="flex flex-col gap-1">
                        <span className="font-label text-label-sm uppercase text-light-on-surface dark:text-dark-on-surface">
                          Enter UPI UTR / Transaction ID After Paying *
                        </span>
                        <input
                          type="text"
                          required
                          minLength={8}
                          maxLength={28}
                          value={utrNumber}
                          onChange={(e) => setUtrNumber(e.target.value.replace(/[^A-Za-z0-9]/g, ''))}
                          placeholder="E.G. 434219856210"
                          className="px-gutter-sm py-gutter-sm bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant font-label text-label-md uppercase tabular-nums focus:border-accent focus:outline-none"
                        />
                        <span className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                          Found on your GPay / PhonePe / Paytm receipt (12 digits).
                        </span>
                      </label>
                    </form>
                  )}
                </div>
              ) : items.length === 0 ? (
                <div className="my-auto py-gutter-xl text-center flex flex-col items-center gap-gutter-md">
                  <p className="font-label text-label-md uppercase text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    YOUR ACQUISITION BAG IS EMPTY.
                  </p>
                  <button
                    type="button"
                    onClick={onClose}
                    className="px-gutter-lg py-gutter-sm border border-light-outline-variant dark:border-dark-outline-variant font-label text-label-md uppercase tracking-widest hover:border-accent hover:text-accent transition-colors duration-state-change cursor-pointer"
                  >
                    Browse Drop 04
                  </button>
                </div>
              ) : (
                items.map((item) => (
                  <div
                    key={`${item.id}-${item.size}-${item.printOption || ''}`}
                    className="flex gap-gutter-md p-gutter-sm bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant"
                  >
                    <SafeImage
                      src={item.img}
                      alt={item.name}
                      fallbackLabel={item.sku}
                      className="w-20 h-24 object-cover bg-dark-surface-container-lowest shrink-0"
                    />
                    <div className="flex-1 flex flex-col justify-between min-w-0">
                      <div className="flex items-start justify-between gap-gutter-sm">
                        <div className="min-w-0">
                          <p className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface truncate">
                            {item.name}
                          </p>
                          <p className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant uppercase truncate">
                            {item.size}
                            {item.printOption ? ` · ${item.printOption}` : ''} // {item.sku}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => onRemoveItem(item.id, item.size, item.printOption)}
                          aria-label={`Remove ${item.name}`}
                          className="text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-accent transition-colors duration-state-change cursor-pointer p-1"
                        >
                          <Trash2 className="w-4 h-4" aria-hidden="true" />
                        </button>
                      </div>

                      <div className="flex items-center justify-between pt-gutter-xs">
                        <div className="flex items-center border border-light-outline-variant dark:border-dark-outline-variant">
                          <button
                            type="button"
                            onClick={() => onUpdateQty(item.id, item.size, -1, item.printOption)}
                            aria-label={`Decrease quantity of ${item.name}`}
                            className="px-gutter-sm py-gutter-xs font-label text-label-sm hover:text-accent cursor-pointer"
                          >
                            -
                          </button>
                          <span className="px-gutter-sm font-label text-label-sm tabular-nums">
                            {item.qty}
                          </span>
                          <button
                            type="button"
                            onClick={() => onUpdateQty(item.id, item.size, 1, item.printOption)}
                            aria-label={`Increase quantity of ${item.name}`}
                            className="px-gutter-sm py-gutter-xs font-label text-label-sm hover:text-accent cursor-pointer"
                          >
                            +
                          </button>
                        </div>
                        <span className="font-label text-label-md tabular-nums text-accent">
                          ₹{(item.price * item.qty).toLocaleString('en-IN')}
                        </span>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>

            {step !== 'confirmed' && (
              <footer className="pt-gutter-md border-t border-light-outline-variant dark:border-dark-outline-variant flex flex-col gap-gutter-sm">
                <div className="flex items-center justify-between">
                  <span className="font-label text-label-sm uppercase text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    Total Payable {shippingFee === 0 && items.length > 0 ? '(Free Dispatch)' : items.length > 0 ? `(Incl. ₹${shippingFee} Shipping)` : ''}
                  </span>
                  <span className="font-label text-label-lg tabular-nums text-light-on-surface dark:text-dark-on-surface">
                    ₹{totalAmount.toLocaleString('en-IN')}
                  </span>
                </div>

                {step === 'bag' ? (
                  <button
                    type="button"
                    disabled={items.length === 0}
                    onClick={handleOpenAddressStep}
                    className="w-full py-gutter-md bg-accent text-on-accent font-label text-label-lg uppercase tracking-widest hover:opacity-90 transition-opacity disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                  >
                    Checkout via UPI (0% Fee)
                  </button>
                ) : step === 'address' ? (
                  <button
                    type="submit"
                    form="checkout-address-form"
                    className="w-full py-gutter-md bg-accent text-on-accent font-label text-label-lg uppercase tracking-widest hover:opacity-90 transition-opacity cursor-pointer"
                  >
                    Continue to UPI QR
                  </button>
                ) : (
                  <button
                    type="submit"
                    form="checkout-upi-form"
                    disabled={!hasValidUpi || submitting}
                    className="w-full inline-flex items-center justify-center gap-gutter-xs py-gutter-md bg-accent text-on-accent font-label text-label-lg uppercase tracking-widest hover:opacity-90 transition-opacity disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                  >
                    <ShieldCheck className="w-4 h-4" aria-hidden="true" />
                    <span>{submitting ? 'Saving Order...' : 'Submit Order & UTR'}</span>
                  </button>
                )}
              </footer>
            )}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
