import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  writeBatch,
  type Unsubscribe,
} from 'firebase/firestore';
import { PRODUCTS, type Product, type ProductCategory } from '../data/catalog';
import { db, handleFirestoreError, OperationType } from './firebase';

const PRODUCTS_COLLECTION = 'products';
const META_COLLECTION = 'catalogMeta';
const SEED_DOC_ID = 'seed';

export interface ProductListingInput {
  sku: string;
  name: string;
  category: Exclude<ProductCategory, 'all'>;
  price: number;
  defaultSize: string;
  sizes: string[];
  printOptions?: string[];
  badge: string;
  badgeVariant: 'neutral' | 'accent';
  frontImg: string;
  frontAlt: string;
  shortDesc: string;
  fullDesc: string;
  fabricSpec: string;
  riderSpecs: string[];
  editionNote: string;
}

export interface CatalogSubscriptionState {
  products: Product[];
  isCloudSynced: boolean;
  createdTimestamps: Record<string, Timestamp>;
}

function clampString(val: string, fallback: string, min: number, max: number): string {
  const cleaned = val.trim().slice(0, max);
  if (cleaned.length < min) return fallback.slice(0, max);
  return cleaned;
}

function sanitizeImageUrl(url: string): string {
  const trimmed = url.trim().slice(0, 500);
  if (/^(https:\/\/|\/src\/assets\/)/.test(trimmed)) {
    return trimmed;
  }
  return '/src/assets/images/prod_rider_tee_1796473044577.jpg';
}

function sanitizeSku(raw: string): string {
  const cleaned = raw
    .trim()
    .toUpperCase()
    .replace(/[^A-Z0-9-]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 32);
  return cleaned.length >= 3 ? cleaned : `SW-04-${Date.now().toString().slice(-4)}`;
}

function sanitizeDocId(raw: string): string {
  const cleaned = raw
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9_-]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 100);
  return cleaned || `item-${Date.now()}`;
}

function buildValidatedPayload(
  input: ProductListingInput,
  sortOrder: number
): Record<string, unknown> {
  const cleanSizes = input.sizes
    .map((s) => s.trim().slice(0, 16))
    .filter(Boolean)
    .slice(0, 8);
  const sizes = cleanSizes.length > 0 ? cleanSizes : ['M'];

  const cleanDefaultSize = sizes.includes(input.defaultSize.trim())
    ? input.defaultSize.trim().slice(0, 16)
    : sizes[0];

  const cleanRiderSpecs = input.riderSpecs
    .map((s) => s.trim().slice(0, 40))
    .filter(Boolean)
    .slice(0, 6);

  const cleanPrintOptions = (input.printOptions || [])
    .map((s) => s.trim().slice(0, 40))
    .filter(Boolean)
    .slice(0, 8);

  const numericPrice = Math.min(500000, Math.max(1, Math.round(Number(input.price) || 999)));
  const cleanSortOrder = Math.min(10000, Math.max(0, Math.round(Number(sortOrder) || 0)));

  const payload: Record<string, unknown> = {
    sku: sanitizeSku(input.sku),
    name: clampString(input.name, 'STREETWARS Edition', 2, 90),
    category: input.category,
    price: numericPrice,
    defaultSize: cleanDefaultSize,
    sizes,
    badge: clampString(input.badge, 'DROP 04', 1, 24).toUpperCase(),
    badgeVariant: input.badgeVariant === 'accent' ? 'accent' : 'neutral',
    frontImg: sanitizeImageUrl(input.frontImg),
    frontAlt: clampString(input.frontAlt || input.name, 'STREETWARS apparel listing', 2, 200),
    shortDesc: clampString(input.shortDesc, 'Heavyweight Mysore–Bangalore drop release.', 4, 220),
    fullDesc: clampString(
      input.fullDesc || input.shortDesc,
      'Heavyweight Mysore–Bangalore streetwear & rider edition.',
      4,
      600
    ),
    fabricSpec: clampString(input.fabricSpec, '310GSM Heavyweight Combed Cotton', 2, 120),
    riderSpecs: cleanRiderSpecs.length > 0 ? cleanRiderSpecs : ['MYSORE STUDIO'],
    editionNote: clampString(input.editionNote, 'Mysore–Bangalore Drop 04', 2, 120),
    sortOrder: cleanSortOrder,
  };

  if (cleanPrintOptions.length > 0) {
    payload.printOptions = cleanPrintOptions;
  }

  return payload;
}

export function subscribeToCatalog(
  onUpdate: (state: CatalogSubscriptionState) => void
): Unsubscribe {
  const q = query(
    collection(db, PRODUCTS_COLLECTION),
    orderBy('sortOrder', 'asc'),
    limit(100)
  );

  return onSnapshot(
    q,
    async (snapshot) => {
      if (!snapshot.empty) {
        const timestamps: Record<string, Timestamp> = {};
        const items: Product[] = snapshot.docs.map((docSnap) => {
          const d = docSnap.data();
          if (d.createdAt instanceof Timestamp) {
            timestamps[docSnap.id] = d.createdAt;
          }
          return {
            id: docSnap.id,
            sku: String(d.sku || ''),
            name: String(d.name || ''),
            category: d.category as Exclude<ProductCategory, 'all'>,
            price: Number(d.price || 0),
            defaultSize: String(d.defaultSize || 'M'),
            sizes: Array.isArray(d.sizes) ? d.sizes.map(String) : ['M'],
            printOptions: Array.isArray(d.printOptions)
              ? d.printOptions.map(String)
              : undefined,
            badge: String(d.badge || 'DROP 04'),
            badgeVariant: d.badgeVariant === 'accent' ? 'accent' : 'neutral',
            frontImg: String(d.frontImg || ''),
            frontAlt: String(d.frontAlt || d.name || ''),
            shortDesc: String(d.shortDesc || ''),
            fullDesc: String(d.fullDesc || ''),
            fabricSpec: String(d.fabricSpec || ''),
            riderSpecs: Array.isArray(d.riderSpecs)
              ? d.riderSpecs.map(String)
              : ['STREETWARS'],
            editionNote: String(d.editionNote || ''),
          };
        });
        onUpdate({
          products: items,
          isCloudSynced: true,
          createdTimestamps: timestamps,
        });
        return;
      }

      // If Firestore collection is empty, check whether starter catalog was previously seeded
      try {
        const seedSnap = await getDoc(doc(db, META_COLLECTION, SEED_DOC_ID));
        if (seedSnap.exists() && seedSnap.data()?.seeded === true) {
          onUpdate({
            products: [],
            isCloudSynced: true,
            createdTimestamps: {},
          });
          return;
        }
      } catch (err) {
        handleFirestoreError(err, OperationType.GET, `${META_COLLECTION}/${SEED_DOC_ID}`);
      }

      onUpdate({
        products: PRODUCTS,
        isCloudSynced: false,
        createdTimestamps: {},
      });
    },
    (error) => {
      handleFirestoreError(error, OperationType.LIST, PRODUCTS_COLLECTION);
    }
  );
}

export async function seedStarterCatalogToCloud(excludeId?: string): Promise<void> {
  const batch = writeBatch(db);
  PRODUCTS.forEach((product, idx) => {
    if (excludeId && product.id === excludeId) return;
    const payload = buildValidatedPayload(product, idx);
    batch.set(doc(db, PRODUCTS_COLLECTION, product.id), {
      ...payload,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  });

  batch.set(doc(db, META_COLLECTION, SEED_DOC_ID), {
    seeded: true,
    updatedAt: serverTimestamp(),
  });

  try {
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, PRODUCTS_COLLECTION);
  }
}

export async function createProductListing(
  input: ProductListingInput,
  sortOrder: number,
  isCloudSynced: boolean
): Promise<string> {
  if (!isCloudSynced) {
    await seedStarterCatalogToCloud();
  }

  const newId = sanitizeDocId(`sw-${input.category}-${Date.now()}`);
  const payload = buildValidatedPayload(input, sortOrder);
  const path = `${PRODUCTS_COLLECTION}/${newId}`;

  try {
    await setDoc(doc(db, PRODUCTS_COLLECTION, newId), {
      ...payload,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return newId;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function updateProductListing(
  productId: string,
  input: ProductListingInput,
  sortOrder: number,
  isCloudSynced: boolean
): Promise<void> {
  if (!isCloudSynced) {
    await seedStarterCatalogToCloud();
  }

  const payload = buildValidatedPayload(input, sortOrder);
  const path = `${PRODUCTS_COLLECTION}/${productId}`;

  try {
    await updateDoc(doc(db, PRODUCTS_COLLECTION, productId), {
      ...payload,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteProductListing(
  productId: string,
  isCloudSynced: boolean
): Promise<void> {
  if (!isCloudSynced) {
    await seedStarterCatalogToCloud(productId);
    return;
  }

  const path = `${PRODUCTS_COLLECTION}/${productId}`;
  try {
    await deleteDoc(doc(db, PRODUCTS_COLLECTION, productId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}
