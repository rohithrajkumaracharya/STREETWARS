import {
  collection,
  deleteDoc,
  doc,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  type Unsubscribe,
} from 'firebase/firestore';
import type { CartItem } from '../data/catalog';
import { db, handleFirestoreError, OperationType } from './firebase';

const STORE_CONFIG_COLLECTION = 'storeConfig';
const PAYMENT_DOC_ID = 'payment';
const SHEETS_DOC_ID = 'sheets';
const AD_BANNER_DOC_ID = 'adBanner';
const ORDERS_COLLECTION = 'orders';

export const SHIPPING_FEE_BELOW_THRESHOLD = 99;
export const FREE_SHIPPING_THRESHOLD = 2999;

export type OrderStatus =
  | 'pending_verification'
  | 'payment_verified'
  | 'dispatched'
  | 'cancelled';

export interface PaymentConfig {
  upiId: string;
  payeeName: string;
  merchantNote: string;
}

export interface OrderLineItem {
  id: string;
  sku: string;
  name: string;
  price: number;
  size: string;
  printOption?: string;
  qty: number;
}

export interface CustomerOrderInput {
  orderRef: string;
  customerName: string;
  phone: string;
  email: string;
  addressLine: string;
  city: string;
  state: string;
  pincode: string;
  items: CartItem[];
  subtotal: number;
  shippingFee: number;
  totalAmount: number;
  upiIdUsed: string;
  utrNumber: string;
}

export interface OrderRecord {
  id: string;
  orderRef: string;
  customerName: string;
  phone: string;
  email: string;
  addressLine: string;
  city: string;
  state: string;
  pincode: string;
  items: OrderLineItem[];
  subtotal: number;
  shippingFee: number;
  totalAmount: number;
  upiIdUsed: string;
  utrNumber: string;
  status: OrderStatus;
  createdAtText: string;
  createdAtMs: number;
  createdDateIso: string;
}

export interface SheetsConfig {
  spreadsheetId: string;
  spreadsheetUrl: string;
  title: string;
  lastSyncedAt: string;
}

export interface AdBannerConfig {
  videoUrl: string;
  title: string;
  caption: string;
}

export const DEFAULT_PAYMENT_CONFIG: PaymentConfig = {
  upiId: '',
  payeeName: 'STREETWARS',
  merchantNote: '0% Fee Direct UPI · Mysore – Bangalore Studio Dispatch',
};

export const INDIAN_STATES = [
  'Karnataka',
  'Maharashtra',
  'Tamil Nadu',
  'Kerala',
  'Telangana',
  'Andhra Pradesh',
  'Delhi',
  'Gujarat',
  'Rajasthan',
  'Uttar Pradesh',
  'West Bengal',
  'Goa',
  'Punjab',
  'Haryana',
  'Madhya Pradesh',
  'Bihar',
  'Odisha',
  'Assam',
  'Jharkhand',
  'Chhattisgarh',
  'Uttarakhand',
  'Himachal Pradesh',
  'Chandigarh',
  'Puducherry',
  'Jammu & Kashmir',
  'Other State / UT',
];

export function buildUpiUri(params: {
  upiId: string;
  payeeName: string;
  amount: number;
  orderRef: string;
}): string {
  const { upiId, payeeName, amount, orderRef } = params;
  const pa = encodeURIComponent(upiId.trim());
  const pn = encodeURIComponent(payeeName.trim() || 'STREETWARS');
  const am = amount.toFixed(2);
  const tn = encodeURIComponent(`STREETWARS Order ${orderRef}`);
  return `upi://pay?pa=${pa}&pn=${pn}&am=${am}&cu=INR&tn=${tn}`;
}

export function subscribeToPaymentConfig(
  onUpdate: (config: PaymentConfig) => void
): Unsubscribe {
  const path = `${STORE_CONFIG_COLLECTION}/${PAYMENT_DOC_ID}`;
  return onSnapshot(
    doc(db, STORE_CONFIG_COLLECTION, PAYMENT_DOC_ID),
    (snap) => {
      if (!snap.exists()) {
        onUpdate(DEFAULT_PAYMENT_CONFIG);
        return;
      }
      const d = snap.data();
      onUpdate({
        upiId: String(d.upiId || ''),
        payeeName: String(d.payeeName || 'STREETWARS'),
        merchantNote: String(
          d.merchantNote || DEFAULT_PAYMENT_CONFIG.merchantNote
        ),
      });
    },
    (error) => {
      handleFirestoreError(error, OperationType.GET, path);
    }
  );
}

export async function savePaymentConfig(config: PaymentConfig): Promise<void> {
  const cleanUpi = config.upiId.trim().slice(0, 80);
  if (cleanUpi !== '' && !/^[a-zA-Z0-9.\-_]+@[a-zA-Z0-9]+$/.test(cleanUpi)) {
    throw new Error('Enter a valid UPI ID (e.g. streetwars@okicici or 9449399228@ybl).');
  }
  const payeeName = config.payeeName.trim().slice(0, 60) || 'STREETWARS';
  const merchantNote = config.merchantNote.trim().slice(0, 140);
  const path = `${STORE_CONFIG_COLLECTION}/${PAYMENT_DOC_ID}`;

  try {
    await setDoc(doc(db, STORE_CONFIG_COLLECTION, PAYMENT_DOC_ID), {
      upiId: cleanUpi,
      payeeName: payeeName.length >= 2 ? payeeName : 'STREETWARS',
      merchantNote,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export function subscribeToSheetsConfig(
  isAdmin: boolean,
  onUpdate: (config: SheetsConfig | null) => void
): Unsubscribe {
  if (!isAdmin) {
    onUpdate(null);
    return () => {};
  }

  const path = `${STORE_CONFIG_COLLECTION}/${SHEETS_DOC_ID}`;
  return onSnapshot(
    doc(db, STORE_CONFIG_COLLECTION, SHEETS_DOC_ID),
    (snap) => {
      if (!snap.exists()) {
        onUpdate(null);
        return;
      }
      const d = snap.data();
      onUpdate({
        spreadsheetId: String(d.spreadsheetId || ''),
        spreadsheetUrl: String(d.spreadsheetUrl || ''),
        title: String(d.title || 'STREETWARS_Orders_Master'),
        lastSyncedAt: String(d.lastSyncedAt || ''),
      });
    },
    (error) => {
      handleFirestoreError(error, OperationType.GET, path);
    }
  );
}

export async function saveSheetsConfig(config: SheetsConfig): Promise<void> {
  const path = `${STORE_CONFIG_COLLECTION}/${SHEETS_DOC_ID}`;
  try {
    await setDoc(doc(db, STORE_CONFIG_COLLECTION, SHEETS_DOC_ID), {
      spreadsheetId: config.spreadsheetId.trim().slice(0, 120),
      spreadsheetUrl: config.spreadsheetUrl.trim().slice(0, 300),
      title: config.title.trim().slice(0, 100) || 'STREETWARS_Orders_Master',
      lastSyncedAt: config.lastSyncedAt.trim().slice(0, 64),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export function subscribeToAdBannerConfig(
  onUpdate: (config: AdBannerConfig | null) => void
): Unsubscribe {
  const path = `${STORE_CONFIG_COLLECTION}/${AD_BANNER_DOC_ID}`;
  return onSnapshot(
    doc(db, STORE_CONFIG_COLLECTION, AD_BANNER_DOC_ID),
    (snap) => {
      if (!snap.exists()) {
        onUpdate(null);
        return;
      }
      const d = snap.data();
      const videoUrl = String(d.videoUrl || '').trim();
      if (!videoUrl) {
        onUpdate(null);
        return;
      }
      onUpdate({
        videoUrl,
        title: String(d.title || ''),
        caption: String(d.caption || ''),
      });
    },
    (error) => {
      handleFirestoreError(error, OperationType.GET, path);
    }
  );
}

export async function saveAdBannerConfig(config: AdBannerConfig): Promise<void> {
  const cleanUrl = config.videoUrl.trim().slice(0, 800);
  if (!/^https:\/\/.{4,}$/.test(cleanUrl)) {
    throw new Error('Enter a valid HTTPS video URL (starting with https://).');
  }
  const path = `${STORE_CONFIG_COLLECTION}/${AD_BANNER_DOC_ID}`;
  try {
    await setDoc(doc(db, STORE_CONFIG_COLLECTION, AD_BANNER_DOC_ID), {
      videoUrl: cleanUrl,
      title: config.title.trim().slice(0, 80),
      caption: config.caption.trim().slice(0, 160),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function deleteAdBannerConfig(): Promise<void> {
  const path = `${STORE_CONFIG_COLLECTION}/${AD_BANNER_DOC_ID}`;
  try {
    await deleteDoc(doc(db, STORE_CONFIG_COLLECTION, AD_BANNER_DOC_ID));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function createCustomerOrder(
  input: CustomerOrderInput
): Promise<{ orderId: string; orderRef: string }> {
  const cleanPhone = input.phone.replace(/\D/g, '').slice(-10);
  if (!/^[6-9][0-9]{9}$/.test(cleanPhone)) {
    throw new Error('Enter a valid 10-digit Indian mobile number.');
  }

  const cleanPin = input.pincode.replace(/\D/g, '');
  if (!/^[1-9][0-9]{5}$/.test(cleanPin)) {
    throw new Error('Enter a valid 6-digit Indian PIN code.');
  }

  const cleanUtr = input.utrNumber.trim().replace(/\s+/g, '');
  if (!/^[A-Za-z0-9]{8,28}$/.test(cleanUtr)) {
    throw new Error('Enter your valid UPI UTR / Transaction ID (8–28 alphanumeric characters).');
  }

  if (input.items.length === 0) {
    throw new Error('Your shopping bag is empty.');
  }

  const cleanItems: OrderLineItem[] = input.items.slice(0, 25).map((item) => ({
    id: String(item.id).slice(0, 80),
    sku: String(item.sku).slice(0, 32),
    name: String(item.name).slice(0, 100),
    price: Math.max(1, Math.round(item.price)),
    size: String(item.size).slice(0, 16),
    ...(item.printOption ? { printOption: String(item.printOption).slice(0, 40) } : {}),
    qty: Math.min(99, Math.max(1, Math.round(item.qty))),
  }));

  const orderId = `ord-${Date.now()}-${Math.floor(100 + Math.random() * 900)}`;
  const cleanOrderRef = input.orderRef
    .toUpperCase()
    .replace(/[^A-Z0-9-]/g, '')
    .slice(0, 24);
  const path = `${ORDERS_COLLECTION}/${orderId}`;

  try {
    await setDoc(doc(db, ORDERS_COLLECTION, orderId), {
      orderRef: cleanOrderRef,
      customerName: input.customerName.trim().slice(0, 80),
      phone: cleanPhone,
      email: input.email.trim().slice(0, 100),
      addressLine: input.addressLine.trim().slice(0, 180),
      city: input.city.trim().slice(0, 60),
      state: input.state.trim().slice(0, 50),
      pincode: cleanPin,
      items: cleanItems,
      subtotal: Math.round(input.subtotal),
      shippingFee: Math.round(input.shippingFee),
      totalAmount: Math.round(input.subtotal) + Math.round(input.shippingFee),
      upiIdUsed: input.upiIdUsed.trim().slice(0, 80),
      utrNumber: cleanUtr,
      status: 'pending_verification',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return { orderId, orderRef: cleanOrderRef };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export function subscribeToOrders(
  isAdmin: boolean,
  onUpdate: (orders: OrderRecord[]) => void
): Unsubscribe {
  if (!isAdmin) {
    onUpdate([]);
    return () => {};
  }

  const q = query(
    collection(db, ORDERS_COLLECTION),
    orderBy('createdAt', 'desc'),
    limit(250)
  );

  return onSnapshot(
    q,
    (snapshot) => {
      const list: OrderRecord[] = snapshot.docs.map((docSnap) => {
        const d = docSnap.data();
        const ts = d.createdAt instanceof Timestamp ? d.createdAt.toDate() : null;
        return {
          id: docSnap.id,
          orderRef: String(d.orderRef || docSnap.id),
          customerName: String(d.customerName || ''),
          phone: String(d.phone || ''),
          email: String(d.email || ''),
          addressLine: String(d.addressLine || ''),
          city: String(d.city || ''),
          state: String(d.state || ''),
          pincode: String(d.pincode || ''),
          items: Array.isArray(d.items) ? (d.items as OrderLineItem[]) : [],
          subtotal: Number(d.subtotal || 0),
          shippingFee: Number(d.shippingFee || 0),
          totalAmount: Number(d.totalAmount || 0),
          upiIdUsed: String(d.upiIdUsed || ''),
          utrNumber: String(d.utrNumber || ''),
          status: (d.status as OrderStatus) || 'pending_verification',
          createdAtText: ts
            ? ts.toLocaleString('en-IN', {
                dateStyle: 'medium',
                timeStyle: 'short',
              })
            : 'Just now',
          createdAtMs: ts ? ts.getTime() : Date.now(),
          createdDateIso: (ts ?? new Date()).toLocaleDateString('en-CA', {
            timeZone: 'Asia/Kolkata',
          }),
        };
      });
      onUpdate(list);
    },
    (error) => {
      handleFirestoreError(error, OperationType.LIST, ORDERS_COLLECTION);
    }
  );
}

export async function updateOrderStatus(
  orderId: string,
  status: OrderStatus
): Promise<void> {
  const path = `${ORDERS_COLLECTION}/${orderId}`;
  try {
    await updateDoc(doc(db, ORDERS_COLLECTION, orderId), {
      status,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteOrderRecord(orderId: string): Promise<void> {
  const path = `${ORDERS_COLLECTION}/${orderId}`;
  try {
    await deleteDoc(doc(db, ORDERS_COLLECTION, orderId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}
