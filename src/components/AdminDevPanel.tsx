import { useEffect, useMemo, useState, type FormEvent } from 'react';
import type { User } from 'firebase/auth';
import {
  Calendar,
  Check,
  Download,
  Edit3,
  ExternalLink,
  FileSpreadsheet,
  Film,
  Lock,
  LogOut,
  Package,
  Plus,
  QrCode,
  RefreshCw,
  RotateCcw,
  ShieldAlert,
  ShieldCheck,
  Trash2,
  X,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { QRCodeSVG } from 'qrcode.react';
import { DISPLAY_SECTIONS, type Product, type ProductCategory } from '../data/catalog';
import { ADMIN_EMAIL, isAuthorizedAdmin } from '../lib/firebase';
import {
  createProductListing,
  deleteProductListing,
  seedStarterCatalogToCloud,
  updateProductListing,
  type ProductListingInput,
} from '../lib/catalogStore';
import {
  buildUpiUri,
  deleteAdBannerConfig,
  deleteOrderRecord,
  saveAdBannerConfig,
  savePaymentConfig,
  saveSheetsConfig,
  updateOrderStatus,
  type AdBannerConfig,
  type OrderRecord,
  type OrderStatus,
  type PaymentConfig,
  type SheetsConfig,
} from '../lib/orderStore';
import {
  downloadOrdersAsXlsx,
  findOrCreateOrdersSpreadsheet,
  MASTER_SHEET_TITLE,
  syncOrdersToSpreadsheet,
  WorkspaceAuthExpiredError,
} from '../lib/sheetsSync';
import { SafeImage } from './SafeImage';

interface AdminDevPanelProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  user: User | null;
  workspaceToken: string | null;
  onClearWorkspaceToken: () => void;
  authReady: boolean;
  onSignIn: () => Promise<void>;
  onSignOut: () => Promise<void>;
  authError: string | null;
  products: Product[];
  isCloudSynced: boolean;
  orders: OrderRecord[];
  paymentConfig: PaymentConfig;
  sheetsConfig: SheetsConfig | null;
  adBanner: AdBannerConfig | null;
}

type AdminTab = 'listings' | 'orders' | 'ad' | 'payment';
type DatePreset = 'all' | 'today' | '7d' | 'month';

type PendingConfirmAction =
  | {
      mode: 'create_and_sync' | 'sync_only';
      title: string;
      summary: string;
      details: string[];
      confirmLabel: string;
    }
  | {
      mode: 'order_status';
      order: OrderRecord;
      nextStatus: OrderStatus;
      title: string;
      summary: string;
      details: string[];
      confirmLabel: string;
    }
  | {
      mode: 'order_delete';
      order: OrderRecord;
      title: string;
      summary: string;
      details: string[];
      confirmLabel: string;
    };

function GoogleSignInButton({
  label,
  onClick,
  disabled,
}: {
  label: string;
  onClick: () => void;
  disabled?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className="gsi-material-button inline-flex items-center justify-center gap-3 px-4 py-2.5 bg-white text-[#1f1f1f] border border-[#747775] font-medium text-sm tracking-wide hover:bg-[#f7f8f8] active:bg-[#eeeeee] disabled:opacity-50 transition-colors cursor-pointer"
    >
      <div className="gsi-material-button-state" />
      <div className="gsi-material-button-content-wrapper inline-flex items-center gap-3">
        <div className="gsi-material-button-icon w-5 h-5 shrink-0">
          <svg
            version="1.1"
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 48 48"
            className="block w-full h-full"
          >
            <path
              fill="#EA4335"
              d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"
            />
            <path
              fill="#4285F4"
              d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"
            />
            <path
              fill="#FBBC05"
              d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"
            />
            <path
              fill="#34A853"
              d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"
            />
            <path fill="none" d="M0 0h48v48H0z" />
          </svg>
        </div>
        <span className="gsi-material-button-contents">{label}</span>
      </div>
    </button>
  );
}

const STUDIO_IMAGE_PRESETS: { label: string; src: string }[] = [
  { label: 'Rider Tee', src: '/src/assets/images/prod_rider_tee_1796473044577.jpg' },
  { label: 'Rider Hoodie', src: '/src/assets/images/prod_rider_hoodie_1796473042721.jpg' },
  { label: 'Cargo Trousers', src: '/src/assets/images/prod_rider_cargo_1796473043910.jpg' },
  { label: 'Custom Tee', src: '/src/assets/images/prod_custom_tee_1796731598097.jpg' },
  { label: 'Custom Hoodie', src: '/src/assets/images/prod_custom_hoodie_1796731598945.jpg' },
  { label: 'Tach Mug', src: '/src/assets/images/prod_rider_mug_1796473328907.jpg' },
  { label: 'Tread Mug', src: '/src/assets/images/prod_printed_mug_2_1796731599230.jpg' },
];

const ORDER_STATUS_OPTIONS: { value: OrderStatus; label: string }[] = [
  { value: 'pending_verification', label: 'Pending Verification' },
  { value: 'payment_verified', label: 'Payment Verified' },
  { value: 'dispatched', label: 'Dispatched' },
  { value: 'cancelled', label: 'Cancelled' },
];

interface FormState {
  name: string;
  sku: string;
  category: Exclude<ProductCategory, 'all'>;
  price: string;
  defaultSize: string;
  sizesText: string;
  printOptionsText: string;
  badge: string;
  badgeVariant: 'neutral' | 'accent';
  frontImg: string;
  frontAlt: string;
  shortDesc: string;
  fullDesc: string;
  fabricSpec: string;
  riderSpecsText: string;
  editionNote: string;
}

function createEmptyForm(): FormState {
  return {
    name: '',
    sku: `SW-04-N${Math.floor(10 + Math.random() * 89)}`,
    category: 'tshirts',
    price: '1499',
    defaultSize: 'M',
    sizesText: 'S, M, L, XL',
    printOptionsText: '',
    badge: 'NEW DROP',
    badgeVariant: 'accent',
    frontImg: STUDIO_IMAGE_PRESETS[0].src,
    frontAlt: '',
    shortDesc: '',
    fullDesc: '',
    fabricSpec: '310GSM Combed Cotton · Mysore Studio',
    riderSpecsText: '310GSM JERSEY, WESTERN CUT, MYSORE STUDIO',
    editionNote: 'Mysore–Bangalore Drop 04',
  };
}

function productToForm(p: Product): FormState {
  return {
    name: p.name,
    sku: p.sku,
    category: p.category,
    price: String(p.price),
    defaultSize: p.defaultSize,
    sizesText: p.sizes.join(', '),
    printOptionsText: p.printOptions?.join(', ') || '',
    badge: p.badge,
    badgeVariant: p.badgeVariant,
    frontImg: p.frontImg,
    frontAlt: p.frontAlt,
    shortDesc: p.shortDesc,
    fullDesc: p.fullDesc,
    fabricSpec: p.fabricSpec,
    riderSpecsText: p.riderSpecs.join(', '),
    editionNote: p.editionNote,
  };
}

export function AdminDevPanel({
  isOpen,
  onOpenChange,
  user,
  workspaceToken,
  onClearWorkspaceToken,
  authReady,
  onSignIn,
  onSignOut,
  authError,
  products,
  isCloudSynced,
  orders,
  paymentConfig,
  sheetsConfig,
  adBanner,
}: AdminDevPanelProps) {
  const isAdmin = isAuthorizedAdmin(user);

  const [activeTab, setActiveTab] = useState<AdminTab>('listings');
  const [filterCat, setFilterCat] = useState<ProductCategory>('all');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [isAdding, setIsAdding] = useState(false);
  const [form, setForm] = useState<FormState>(createEmptyForm);
  const [saving, setSaving] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [confirmDeleteOrderId, setConfirmDeleteOrderId] = useState<string | null>(null);
  const [confirmSeed, setConfirmSeed] = useState(false);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Orders date range filtering & Drive sync states
  const [datePreset, setDatePreset] = useState<DatePreset>('all');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [orderStatusFilter, setOrderStatusFilter] = useState<'all' | OrderStatus>('all');
  const [syncingSheets, setSyncingSheets] = useState(false);
  const [exportingXlsx, setExportingXlsx] = useState(false);
  const [pendingConfirm, setPendingConfirm] = useState<PendingConfirmAction | null>(null);

  // Payment settings state
  const [upiInput, setUpiInput] = useState(paymentConfig.upiId);
  const [payeeInput, setPayeeInput] = useState(paymentConfig.payeeName);
  const [noteInput, setNoteInput] = useState(paymentConfig.merchantNote);

  // Ad video screen settings state
  const [adVideoUrlInput, setAdVideoUrlInput] = useState(adBanner?.videoUrl || '');
  const [adTitleInput, setAdTitleInput] = useState(adBanner?.title || '');
  const [adCaptionInput, setAdCaptionInput] = useState(adBanner?.caption || '');
  const [confirmDeleteAd, setConfirmDeleteAd] = useState(false);

  useEffect(() => {
    setUpiInput(paymentConfig.upiId);
    setPayeeInput(paymentConfig.payeeName);
    setNoteInput(paymentConfig.merchantNote);
  }, [paymentConfig]);

  useEffect(() => {
    setAdVideoUrlInput(adBanner?.videoUrl || '');
    setAdTitleInput(adBanner?.title || '');
    setAdCaptionInput(adBanner?.caption || '');
    setConfirmDeleteAd(false);
  }, [adBanner]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.shiftKey && ['d', 'a'].includes(e.key.toLowerCase())) {
        e.preventDefault();
        onOpenChange(!isOpen);
      } else if (e.key === 'Escape' && isOpen) {
        onOpenChange(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onOpenChange]);

  const filteredProducts = useMemo(() => {
    if (filterCat === 'all') return products;
    return products.filter((p) => p.category === filterCat);
  }, [filterCat, products]);

  const filterOrdersList = (
    sourceOrders: OrderRecord[],
    fromDate: string,
    toDate: string,
    statusVal: 'all' | OrderStatus
  ) =>
    sourceOrders.filter((order) => {
      if (fromDate && order.createdDateIso < fromDate) return false;
      if (toDate && order.createdDateIso > toDate) return false;
      if (statusVal !== 'all' && order.status !== statusVal) return false;
      return true;
    });

  const filteredOrders = useMemo(
    () => filterOrdersList(orders, dateFrom, dateTo, orderStatusFilter),
    [orders, dateFrom, dateTo, orderStatusFilter]
  );

  const filteredRevenue = useMemo(
    () =>
      filteredOrders
        .filter((o) => o.status !== 'cancelled')
        .reduce((sum, o) => sum + o.totalAmount, 0),
    [filteredOrders]
  );

  const applyDatePreset = (preset: DatePreset) => {
    setDatePreset(preset);
    const todayIst = new Date().toLocaleDateString('en-CA', {
      timeZone: 'Asia/Kolkata',
    });
    if (preset === 'all') {
      setDateFrom('');
      setDateTo('');
      return;
    }
    if (preset === 'today') {
      setDateFrom(todayIst);
      setDateTo(todayIst);
      return;
    }
    if (preset === '7d') {
      const start = new Date(Date.now() - 6 * 24 * 60 * 60 * 1000).toLocaleDateString(
        'en-CA',
        { timeZone: 'Asia/Kolkata' }
      );
      setDateFrom(start);
      setDateTo(todayIst);
      return;
    }
    if (preset === 'month') {
      setDateFrom(`${todayIst.slice(0, 7)}-01`);
      setDateTo(todayIst);
    }
  };

  const pendingOrdersCount = orders.filter(
    (o) => o.status === 'pending_verification'
  ).length;

  const startCreate = () => {
    setEditingId(null);
    setForm(createEmptyForm());
    setIsAdding(true);
    setErrorMsg(null);
    setStatusMsg(null);
  };

  const startEdit = (product: Product) => {
    setIsAdding(false);
    setEditingId(product.id);
    setForm(productToForm(product));
    setErrorMsg(null);
    setStatusMsg(null);
  };

  const cancelForm = () => {
    setIsAdding(false);
    setEditingId(null);
    setErrorMsg(null);
  };

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    if (!isAdmin) return;

    const sizes = form.sizesText
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    const printOptions = form.printOptionsText
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    const riderSpecs = form.riderSpecsText
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    const parsedPrice = Number(form.price);
    if (!Number.isFinite(parsedPrice) || parsedPrice < 1) {
      setErrorMsg('Enter a valid price in ₹ (minimum ₹1).');
      return;
    }

    if (!/^(https:\/\/|\/src\/assets\/)/.test(form.frontImg.trim())) {
      setErrorMsg('Image URL must start with https:// or use a studio preset.');
      return;
    }

    const input: ProductListingInput = {
      name: form.name,
      sku: form.sku,
      category: form.category,
      price: parsedPrice,
      defaultSize: form.defaultSize || sizes[0] || 'M',
      sizes: sizes.length > 0 ? sizes : ['M'],
      printOptions:
        form.category === 'custom-printed' || printOptions.length > 0
          ? printOptions
          : undefined,
      badge: form.badge || 'DROP 04',
      badgeVariant: form.badgeVariant,
      frontImg: form.frontImg.trim(),
      frontAlt: form.frontAlt.trim() || form.name.trim(),
      shortDesc: form.shortDesc.trim(),
      fullDesc: form.fullDesc.trim() || form.shortDesc.trim(),
      fabricSpec: form.fabricSpec.trim() || 'Mysore–Bangalore Drop 04',
      riderSpecs: riderSpecs.length > 0 ? riderSpecs : ['STREETWARS'],
      editionNote: form.editionNote.trim() || 'Mysore–Bangalore Studio',
    };

    setSaving(true);
    setErrorMsg(null);
    setStatusMsg(null);

    try {
      if (editingId) {
        const existingIndex = products.findIndex((p) => p.id === editingId);
        await updateProductListing(
          editingId,
          input,
          existingIndex >= 0 ? existingIndex : products.length,
          isCloudSynced
        );
        setStatusMsg(`Updated listing "${input.name}"`);
      } else {
        await createProductListing(input, products.length, isCloudSynced);
        setStatusMsg(`Added new listing "${input.name}"`);
      }
      setIsAdding(false);
      setEditingId(null);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to save product listing.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (product: Product) => {
    if (!isAdmin) return;
    setSaving(true);
    setErrorMsg(null);
    setStatusMsg(null);
    try {
      await deleteProductListing(product.id, isCloudSynced);
      setConfirmDeleteId(null);
      setStatusMsg(`Removed "${product.name}" from catalog`);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to delete listing.');
    } finally {
      setSaving(false);
    }
  };

  const handleRestoreDefaults = async () => {
    if (!isAdmin) return;
    setSaving(true);
    setErrorMsg(null);
    try {
      await seedStarterCatalogToCloud();
      setConfirmSeed(false);
      setStatusMsg('Synced starter listings to live storefront catalog.');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to sync starter listings.');
    } finally {
      setSaving(false);
    }
  };

  const executeSheetsSync = async (ordersSnapshot: OrderRecord[]) => {
    if (!workspaceToken) {
      setErrorMsg('Reconnect Google Sheets & Drive to sync orders.');
      return;
    }

    setSyncingSheets(true);
    setErrorMsg(null);

    try {
      const targetSheet =
        sheetsConfig?.spreadsheetId
          ? sheetsConfig
          : await findOrCreateOrdersSpreadsheet(workspaceToken);

      const filteredSnapshot = filterOrdersList(
        ordersSnapshot,
        dateFrom,
        dateTo,
        orderStatusFilter
      );

      const synced = await syncOrdersToSpreadsheet({
        accessToken: workspaceToken,
        spreadsheetId: targetSheet.spreadsheetId,
        allOrders: ordersSnapshot,
        filteredOrders: filteredSnapshot,
      });

      await saveSheetsConfig(synced);
      setStatusMsg(
        `Synced ${ordersSnapshot.length} total order(s) and ${filteredSnapshot.length} filtered order(s) to "${synced.title}" in Google Drive.`
      );
    } catch (err) {
      if (err instanceof WorkspaceAuthExpiredError) {
        onClearWorkspaceToken();
      }
      setErrorMsg(
        err instanceof Error ? err.message : 'Failed to sync orders to Google Sheets.'
      );
    } finally {
      setSyncingSheets(false);
    }
  };

  const requestSheetSyncConfirmation = (mode: 'create_and_sync' | 'sync_only') => {
    const rangeLabel =
      dateFrom || dateTo
        ? `${dateFrom || 'Start'} to ${dateTo || 'Latest'}`
        : 'All Dates';
    setPendingConfirm({
      mode,
      title:
        mode === 'create_and_sync'
          ? `Create "${MASTER_SHEET_TITLE}" in Google Drive?`
          : `Update "${sheetsConfig?.title || MASTER_SHEET_TITLE}" in Google Drive?`,
      summary:
        mode === 'create_and_sync'
          ? `This will create or locate "${MASTER_SHEET_TITLE}" inside ${ADMIN_EMAIL}'s Google Drive and populate both order tabs.`
          : `This will overwrite and refresh the order rows in "${sheetsConfig?.title || MASTER_SHEET_TITLE}" inside ${ADMIN_EMAIL}'s Google Drive.`,
      details: [
        `Tab "All Orders": ${orders.length} total order(s)`,
        `Tab "Date Filtered" (${rangeLabel}, Status: ${orderStatusFilter.replace('_', ' ')}): ${filteredOrders.length} order(s)`,
        'Includes native Excel auto-filters & frozen column headers.',
      ],
      confirmLabel:
        mode === 'create_and_sync' ? 'Create & Sync Sheet' : 'Confirm & Sync Sheet',
    });
  };

  const handleOrderStatusChange = async (
    order: OrderRecord,
    nextStatus: OrderStatus
  ) => {
    if (!isAdmin || nextStatus === order.status) return;
    setErrorMsg(null);
    setStatusMsg(null);

    if (sheetsConfig?.spreadsheetId && workspaceToken) {
      const nextLabel =
        ORDER_STATUS_OPTIONS.find((opt) => opt.value === nextStatus)?.label ||
        nextStatus;
      setPendingConfirm({
        mode: 'order_status',
        order,
        nextStatus,
        title: `Update Order #${order.orderRef} & Sync Google Sheet?`,
        summary: `Changing status to "${nextLabel}" will also update "${sheetsConfig.title}" in ${ADMIN_EMAIL}'s Google Drive.`,
        details: [
          `Order: #${order.orderRef} (${order.customerName})`,
          `New Status: ${nextLabel}`,
          `Drive File: ${sheetsConfig.title} (All Orders & Date Filtered tabs)`,
        ],
        confirmLabel: 'Update & Sync Drive Sheet',
      });
      return;
    }

    try {
      await updateOrderStatus(order.id, nextStatus);
      setStatusMsg(
        sheetsConfig?.spreadsheetId
          ? `Order #${order.orderRef} updated to ${nextStatus.replace('_', ' ').toUpperCase()}. Reconnect Google Sheets & Drive above to sync "${sheetsConfig.title}".`
          : `Order #${order.orderRef} updated to ${nextStatus.replace('_', ' ').toUpperCase()}.`
      );
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to update order status.');
    }
  };

  const handleDeleteOrder = async (order: OrderRecord) => {
    if (!isAdmin) return;
    setErrorMsg(null);
    setStatusMsg(null);

    if (sheetsConfig?.spreadsheetId && workspaceToken) {
      setConfirmDeleteOrderId(null);
      setPendingConfirm({
        mode: 'order_delete',
        order,
        title: `Delete Order #${order.orderRef} & Sync Google Sheet?`,
        summary: `Permanently deleting Order #${order.orderRef} will also remove it from "${sheetsConfig.title}" in ${ADMIN_EMAIL}'s Google Drive.`,
        details: [
          `Customer: ${order.customerName} (+91 ${order.phone})`,
          `Amount: ₹${order.totalAmount.toLocaleString('en-IN')}`,
          `Drive File: ${sheetsConfig.title}`,
        ],
        confirmLabel: 'Delete & Sync Drive Sheet',
      });
      return;
    }

    try {
      await deleteOrderRecord(order.id);
      setConfirmDeleteOrderId(null);
      setStatusMsg(
        sheetsConfig?.spreadsheetId
          ? `Order #${order.orderRef} deleted. Reconnect Google Drive above to refresh "${sheetsConfig.title}".`
          : `Order #${order.orderRef} deleted.`
      );
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to delete order.');
    }
  };

  const handleConfirmPendingAction = async (syncDrive: boolean) => {
    if (!pendingConfirm || !isAdmin) return;
    const action = pendingConfirm;
    setPendingConfirm(null);
    setErrorMsg(null);

    if (action.mode === 'create_and_sync' || action.mode === 'sync_only') {
      await executeSheetsSync(orders);
      return;
    }

    if (action.mode === 'order_status') {
      try {
        await updateOrderStatus(action.order.id, action.nextStatus);
        const updatedOrders = orders.map((item) =>
          item.id === action.order.id ? { ...item, status: action.nextStatus } : item
        );
        if (syncDrive) {
          await executeSheetsSync(updatedOrders);
        } else {
          setStatusMsg(
            `Order #${action.order.orderRef} updated in storefront (Google Sheet unchanged).`
          );
        }
      } catch (err) {
        setErrorMsg(
          err instanceof Error ? err.message : 'Failed to update order status.'
        );
      }
      return;
    }

    if (action.mode === 'order_delete') {
      try {
        await deleteOrderRecord(action.order.id);
        const updatedOrders = orders.filter((item) => item.id !== action.order.id);
        if (syncDrive) {
          await executeSheetsSync(updatedOrders);
        } else {
          setStatusMsg(
            `Order #${action.order.orderRef} deleted from storefront (Google Sheet unchanged).`
          );
        }
      } catch (err) {
        setErrorMsg(err instanceof Error ? err.message : 'Failed to delete order.');
      }
    }
  };

  const handleDownloadXlsx = async () => {
    if (!workspaceToken) {
      setErrorMsg('Reconnect Google Sheets & Drive to export Excel (.xlsx).');
      return;
    }
    if (!sheetsConfig?.spreadsheetId) {
      requestSheetSyncConfirmation('create_and_sync');
      return;
    }

    setExportingXlsx(true);
    setErrorMsg(null);
    try {
      const rangeSuffix =
        dateFrom || dateTo ? `_${dateFrom || 'START'}_to_${dateTo || 'LATEST'}` : '';
      await downloadOrdersAsXlsx({
        accessToken: workspaceToken,
        spreadsheetId: sheetsConfig.spreadsheetId,
        filename: `STREETWARS_Orders${rangeSuffix}.xlsx`,
      });
      setStatusMsg('Downloaded live Excel workbook (.xlsx) from Google Drive.');
    } catch (err) {
      if (err instanceof WorkspaceAuthExpiredError) {
        onClearWorkspaceToken();
      }
      setErrorMsg(
        err instanceof Error ? err.message : 'Failed to export Excel workbook.'
      );
    } finally {
      setExportingXlsx(false);
    }
  };

  const handleSavePaymentConfig = async (e: FormEvent) => {
    e.preventDefault();
    if (!isAdmin) return;
    setSaving(true);
    setErrorMsg(null);
    setStatusMsg(null);
    try {
      await savePaymentConfig({
        upiId: upiInput,
        payeeName: payeeInput,
        merchantNote: noteInput,
      });
      setStatusMsg(
        upiInput.trim()
          ? `Saved Merchant UPI ID "${upiInput.trim()}" for live 0% fee checkout.`
          : 'Cleared Merchant UPI ID.'
      );
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to save UPI settings.');
    } finally {
      setSaving(false);
    }
  };

  const handleSaveAdBanner = async (e: FormEvent) => {
    e.preventDefault();
    if (!isAdmin) return;
    setSaving(true);
    setErrorMsg(null);
    setStatusMsg(null);
    try {
      await saveAdBannerConfig({
        videoUrl: adVideoUrlInput,
        title: adTitleInput,
        caption: adCaptionInput,
      });
      setStatusMsg('Saved 1900 × 400 looped ad video clip to live storefront.');
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : 'Failed to save ad video clip.'
      );
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteAdBanner = async () => {
    if (!isAdmin) return;
    setSaving(true);
    setErrorMsg(null);
    setStatusMsg(null);
    try {
      await deleteAdBannerConfig();
      setAdVideoUrlInput('');
      setAdTitleInput('');
      setAdCaptionInput('');
      setConfirmDeleteAd(false);
      setStatusMsg('Removed ad video clip from the 1900 × 400 showcase screen.');
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : 'Failed to delete ad video clip.'
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      {/* Floating corner button visible ONLY when signed in as verified iamstreetwars@gmail.com */}
      {isAdmin && (
        <div className="fixed bottom-5 right-5 z-40">
          <button
            type="button"
            onClick={() => onOpenChange(!isOpen)}
            aria-expanded={isOpen}
            className="inline-flex items-center gap-gutter-sm px-gutter-md py-gutter-sm bg-dark-surface-container-lowest/95 backdrop-blur-md text-dark-on-surface border border-accent hover:bg-accent hover:text-on-accent transition-colors duration-state-change shadow-xl cursor-pointer whitespace-nowrap"
          >
            <ShieldCheck className="w-4 h-4 text-accent" aria-hidden="true" />
            <span className="font-label text-label-sm uppercase tracking-widest">
              Catalog Dev
            </span>
            <span className="font-label text-label-sm tabular-nums opacity-85">
              {pendingOrdersCount > 0 ? `(${pendingOrdersCount} NEW)` : `(${products.length})`}
            </span>
          </button>
        </div>
      )}

      <AnimatePresence>
        {isOpen && (
          <div
            className="fixed inset-0 z-50 flex justify-end"
            role="dialog"
            aria-modal="true"
            aria-labelledby="admin-dev-panel-title"
          >
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              onClick={() => onOpenChange(false)}
              className="fixed inset-0 bg-[#07080A]/82 backdrop-blur-sm"
            />

            <motion.aside
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ duration: 0.26, ease: [0.16, 1, 0.3, 1] }}
              className="relative z-10 h-full max-h-screen w-full max-w-2xl bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest text-light-on-surface dark:text-dark-on-surface border-l border-light-outline-variant dark:border-dark-outline-variant flex flex-col overflow-hidden"
            >
              {/* Header */}
              <header className="px-gutter-lg py-gutter-md border-b border-light-outline-variant dark:border-dark-outline-variant flex items-center justify-between gap-gutter-md">
                <div className="flex flex-col">
                  <span className="font-label text-label-sm uppercase tracking-widest text-accent">
                    STREETWARS // STUDIO DEV PANEL
                  </span>
                  <h2 id="admin-dev-panel-title" className="font-title text-title-lg uppercase">
                    {isAdmin ? 'Catalog, Orders & UPI' : 'Restricted Admin Access'}
                  </h2>
                </div>
                <div className="flex items-center gap-gutter-sm">
                  {user && (
                    <button
                      type="button"
                      onClick={() => void onSignOut()}
                      className="inline-flex items-center gap-gutter-xs px-gutter-sm py-gutter-xs border border-light-outline-variant dark:border-dark-outline-variant font-label text-label-sm uppercase hover:border-accent hover:text-accent transition-colors cursor-pointer"
                    >
                      <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Sign Out</span>
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => onOpenChange(false)}
                    aria-label="Close catalog dev panel"
                    className="w-9 h-9 inline-flex items-center justify-center border border-light-outline-variant dark:border-dark-outline-variant hover:border-accent hover:text-accent transition-colors cursor-pointer"
                  >
                    <X className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>
              </header>

              {/* Body */}
              <div className="flex-1 overflow-y-auto p-gutter-lg">
                {!authReady ? (
                  <div className="py-gutter-xl text-center font-label text-label-md uppercase text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    Checking Google authentication...
                  </div>
                ) : !user ? (
                  <div className="my-auto max-w-md mx-auto py-gutter-xl flex flex-col gap-gutter-md border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container-low p-gutter-lg">
                    <div className="flex items-center gap-gutter-sm text-accent">
                      <Lock className="w-5 h-5" aria-hidden="true" />
                      <span className="font-label text-label-md uppercase tracking-widest">
                        ADMIN GMAIL REQUIRED
                      </span>
                    </div>
                    <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                      Only the verified Google account <strong className="text-light-on-surface dark:text-dark-on-surface">{ADMIN_EMAIL}</strong> can access listings, customer orders, Google Drive Excel sync, and UPI payment settings.
                    </p>
                    {authError && (
                      <p role="alert" className="font-label text-label-sm uppercase text-accent">
                        {authError}
                      </p>
                    )}
                    <GoogleSignInButton
                      label="Sign in with Google"
                      onClick={() => void onSignIn()}
                    />
                  </div>
                ) : !isAdmin ? (
                  <div className="my-auto max-w-md mx-auto py-gutter-xl flex flex-col gap-gutter-md border border-accent bg-light-surface-container-low dark:bg-dark-surface-container-low p-gutter-lg">
                    <div className="flex items-center gap-gutter-sm text-accent">
                      <ShieldAlert className="w-5 h-5" aria-hidden="true" />
                      <span className="font-label text-label-md uppercase tracking-widest">
                        ACCESS DENIED
                      </span>
                    </div>
                    <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                      Signed in as <strong className="text-light-on-surface dark:text-dark-on-surface">{user.email || 'Unknown Account'}</strong>. This dev panel is locked strictly to <strong className="text-accent">{ADMIN_EMAIL}</strong>.
                    </p>
                    <div className="flex flex-wrap gap-gutter-sm">
                      <button
                        type="button"
                        onClick={() => void onSignIn()}
                        className="flex-1 py-gutter-sm px-gutter-md bg-accent text-on-accent font-label text-label-sm uppercase tracking-widest hover:opacity-90 cursor-pointer"
                      >
                        Switch Account
                      </button>
                      <button
                        type="button"
                        onClick={() => void onSignOut()}
                        className="py-gutter-sm px-gutter-md border border-light-outline-variant dark:border-dark-outline-variant font-label text-label-sm uppercase hover:border-accent cursor-pointer"
                      >
                        Sign Out
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="flex flex-col gap-gutter-md">
                    {/* Verified Admin Bar */}
                    <div className="p-gutter-sm bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant flex flex-wrap items-center justify-between gap-gutter-sm">
                      <div className="flex items-center gap-gutter-xs">
                        <ShieldCheck className="w-4 h-4 text-accent" aria-hidden="true" />
                        <span className="font-label text-label-sm uppercase text-light-on-surface dark:text-dark-on-surface">
                          Verified: {user.email}
                        </span>
                      </div>
                      <span className="font-label text-label-sm uppercase text-accent tabular-nums">
                        {isCloudSynced ? 'CLOUD SYNC ACTIVE' : 'STARTER MODE'}
                      </span>
                    </div>

                    {/* Top-Level Admin Section Tabs */}
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-gutter-xs border-b border-light-outline-variant dark:border-dark-outline-variant pb-gutter-sm">
                      <button
                        type="button"
                        onClick={() => {
                          setActiveTab('listings');
                          setErrorMsg(null);
                        }}
                        className={`py-gutter-xs px-gutter-sm border font-label text-label-sm uppercase tabular-nums whitespace-nowrap cursor-pointer ${
                          activeTab === 'listings'
                            ? 'border-accent bg-accent text-on-accent'
                            : 'border-light-outline-variant dark:border-dark-outline-variant hover:border-accent'
                        }`}
                      >
                        Listings ({products.length})
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setActiveTab('orders');
                          setErrorMsg(null);
                        }}
                        className={`inline-flex items-center justify-center gap-1 py-gutter-xs px-gutter-sm border font-label text-label-sm uppercase tabular-nums whitespace-nowrap cursor-pointer ${
                          activeTab === 'orders'
                            ? 'border-accent bg-accent text-on-accent'
                            : 'border-light-outline-variant dark:border-dark-outline-variant hover:border-accent'
                        }`}
                      >
                        <Package className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Orders ({orders.length})</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setActiveTab('ad');
                          setErrorMsg(null);
                        }}
                        className={`inline-flex items-center justify-center gap-1 py-gutter-xs px-gutter-sm border font-label text-label-sm uppercase whitespace-nowrap cursor-pointer ${
                          activeTab === 'ad'
                            ? 'border-accent bg-accent text-on-accent'
                            : 'border-light-outline-variant dark:border-dark-outline-variant hover:border-accent'
                        }`}
                      >
                        <Film className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Ad Screen</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setActiveTab('payment');
                          setErrorMsg(null);
                        }}
                        className={`inline-flex items-center justify-center gap-1 py-gutter-xs px-gutter-sm border font-label text-label-sm uppercase whitespace-nowrap cursor-pointer ${
                          activeTab === 'payment'
                            ? 'border-accent bg-accent text-on-accent'
                            : 'border-light-outline-variant dark:border-dark-outline-variant hover:border-accent'
                        }`}
                      >
                        <QrCode className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>UPI Setup</span>
                      </button>
                    </div>

                    {statusMsg && (
                      <div
                        role="status"
                        className="p-gutter-sm border border-accent bg-accent/10 font-label text-label-sm uppercase text-accent flex items-center justify-between gap-gutter-sm"
                      >
                        <span>{statusMsg}</span>
                        <button
                          type="button"
                          onClick={() => setStatusMsg(null)}
                          aria-label="Dismiss status"
                          className="cursor-pointer"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    )}

                    {errorMsg && (
                      <div
                        role="alert"
                        className="p-gutter-sm border border-accent bg-accent/15 font-label text-label-sm uppercase text-accent"
                      >
                        {errorMsg}
                      </div>
                    )}

                    {/* TAB 1: PRODUCT LISTINGS */}
                    {activeTab === 'listings' && (
                      <>
                        {(isAdding || editingId) ? (
                          <form
                            onSubmit={handleSave}
                            className="flex flex-col gap-gutter-md border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container-low p-gutter-md"
                          >
                            <div className="flex items-center justify-between border-b border-light-outline-variant dark:border-dark-outline-variant pb-gutter-sm">
                              <h3 className="font-title text-title-md uppercase">
                                {editingId ? 'Edit Product Listing' : 'New Product Listing'}
                              </h3>
                              <button
                                type="button"
                                onClick={cancelForm}
                                className="font-label text-label-sm uppercase text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-accent cursor-pointer"
                              >
                                Back to List
                              </button>
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-sm">
                              <label className="flex flex-col gap-1">
                                <span className="font-label text-label-sm uppercase text-light-on-surface-variant dark:text-dark-on-surface-variant">
                                  Product Name *
                                </span>
                                <input
                                  type="text"
                                  required
                                  minLength={2}
                                  maxLength={90}
                                  value={form.name}
                                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                                  placeholder="E.G. AKATSUKI 310G RIDER TEE"
                                  className="px-gutter-sm py-gutter-xs bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant font-body text-body-md focus:border-accent focus:outline-none"
                                />
                              </label>

                              <label className="flex flex-col gap-1">
                                <span className="font-label text-label-sm uppercase text-light-on-surface-variant dark:text-dark-on-surface-variant">
                                  SKU Code *
                                </span>
                                <input
                                  type="text"
                                  required
                                  minLength={3}
                                  maxLength={32}
                                  value={form.sku}
                                  onChange={(e) => setForm({ ...form, sku: e.target.value.toUpperCase() })}
                                  placeholder="SW-04-TS2"
                                  className="px-gutter-sm py-gutter-xs bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant font-label text-label-sm uppercase focus:border-accent focus:outline-none"
                                />
                              </label>

                              <label className="flex flex-col gap-1">
                                <span className="font-label text-label-sm uppercase text-light-on-surface-variant dark:text-dark-on-surface-variant">
                                  Category *
                                </span>
                                <select
                                  value={form.category}
                                  onChange={(e) =>
                                    setForm({
                                      ...form,
                                      category: e.target.value as Exclude<ProductCategory, 'all'>,
                                    })
                                  }
                                  className="px-gutter-sm py-gutter-xs bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant font-label text-label-sm uppercase focus:border-accent focus:outline-none"
                                >
                                  {DISPLAY_SECTIONS.map((sec) => (
                                    <option key={sec.id} value={sec.id}>
                                      {sec.title}
                                    </option>
                                  ))}
                                </select>
                              </label>

                              <label className="flex flex-col gap-1">
                                <span className="font-label text-label-sm uppercase text-light-on-surface-variant dark:text-dark-on-surface-variant">
                                  Price (₹ INR) *
                                </span>
                                <input
                                  type="number"
                                  required
                                  min={1}
                                  max={500000}
                                  value={form.price}
                                  onChange={(e) => setForm({ ...form, price: e.target.value })}
                                  className="px-gutter-sm py-gutter-xs bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant font-label text-label-sm tabular-nums focus:border-accent focus:outline-none"
                                />
                              </label>

                              <label className="flex flex-col gap-1">
                                <span className="font-label text-label-sm uppercase text-light-on-surface-variant dark:text-dark-on-surface-variant">
                                  Sizes (Comma Separated) *
                                </span>
                                <input
                                  type="text"
                                  required
                                  value={form.sizesText}
                                  onChange={(e) => setForm({ ...form, sizesText: e.target.value })}
                                  placeholder="S, M, L, XL"
                                  className="px-gutter-sm py-gutter-xs bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant font-label text-label-sm uppercase focus:border-accent focus:outline-none"
                                />
                              </label>

                              <label className="flex flex-col gap-1">
                                <span className="font-label text-label-sm uppercase text-light-on-surface-variant dark:text-dark-on-surface-variant">
                                  Default Size *
                                </span>
                                <input
                                  type="text"
                                  required
                                  maxLength={16}
                                  value={form.defaultSize}
                                  onChange={(e) => setForm({ ...form, defaultSize: e.target.value })}
                                  placeholder="M"
                                  className="px-gutter-sm py-gutter-xs bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant font-label text-label-sm uppercase focus:border-accent focus:outline-none"
                                />
                              </label>

                              <label className="flex flex-col gap-1">
                                <span className="font-label text-label-sm uppercase text-light-on-surface-variant dark:text-dark-on-surface-variant">
                                  Badge Label
                                </span>
                                <input
                                  type="text"
                                  required
                                  maxLength={24}
                                  value={form.badge}
                                  onChange={(e) => setForm({ ...form, badge: e.target.value.toUpperCase() })}
                                  placeholder="310GSM / NEW DROP"
                                  className="px-gutter-sm py-gutter-xs bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant font-label text-label-sm uppercase focus:border-accent focus:outline-none"
                                />
                              </label>

                              <label className="flex flex-col gap-1">
                                <span className="font-label text-label-sm uppercase text-light-on-surface-variant dark:text-dark-on-surface-variant">
                                  Badge Style
                                </span>
                                <select
                                  value={form.badgeVariant}
                                  onChange={(e) =>
                                    setForm({
                                      ...form,
                                      badgeVariant: e.target.value === 'accent' ? 'accent' : 'neutral',
                                    })
                                  }
                                  className="px-gutter-sm py-gutter-xs bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant font-label text-label-sm uppercase focus:border-accent focus:outline-none"
                                >
                                  <option value="neutral">Neutral Dark</option>
                                  <option value="accent">Accent Highlight</option>
                                </select>
                              </label>
                            </div>

                            {form.category === 'custom-printed' && (
                              <label className="flex flex-col gap-1">
                                <span className="font-label text-label-sm uppercase text-light-on-surface-variant dark:text-dark-on-surface-variant">
                                  Custom Print Graphic Choices (Comma Separated)
                                </span>
                                <input
                                  type="text"
                                  value={form.printOptionsText}
                                  onChange={(e) =>
                                    setForm({ ...form, printOptionsText: e.target.value })
                                  }
                                  placeholder="AKATSUKI REDLINE, CHASSIS BLUEPRINT, MYSORE NIGHT RUN"
                                  className="px-gutter-sm py-gutter-xs bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant font-label text-label-sm uppercase focus:border-accent focus:outline-none"
                                />
                              </label>
                            )}

                            {/* Image URL + Studio Presets */}
                            <div className="flex flex-col gap-gutter-xs">
                              <span className="font-label text-label-sm uppercase text-light-on-surface-variant dark:text-dark-on-surface-variant">
                                Product Image (Select Studio Preset or Paste HTTPS URL) *
                              </span>
                              <div className="flex flex-wrap gap-1">
                                {STUDIO_IMAGE_PRESETS.map((preset) => (
                                  <button
                                    key={preset.src}
                                    type="button"
                                    onClick={() => setForm({ ...form, frontImg: preset.src })}
                                    className={`px-gutter-xs py-1 border font-label text-label-sm uppercase cursor-pointer ${
                                      form.frontImg === preset.src
                                        ? 'border-accent bg-accent text-on-accent'
                                        : 'border-light-outline-variant dark:border-dark-outline-variant hover:border-accent'
                                    }`}
                                  >
                                    {preset.label}
                                  </button>
                                ))}
                              </div>
                              <div className="flex items-center gap-gutter-sm pt-1">
                                <SafeImage
                                  src={form.frontImg}
                                  alt="Preview"
                                  fallbackLabel="IMG"
                                  className="w-12 h-14 object-cover border border-light-outline-variant dark:border-dark-outline-variant shrink-0 bg-dark-surface-container-lowest"
                                />
                                <input
                                  type="text"
                                  required
                                  maxLength={500}
                                  value={form.frontImg}
                                  onChange={(e) => setForm({ ...form, frontImg: e.target.value })}
                                  placeholder="https://... or /src/assets/images/..."
                                  className="flex-1 px-gutter-sm py-gutter-xs bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant font-label text-label-sm focus:border-accent focus:outline-none"
                                />
                              </div>
                            </div>

                            <label className="flex flex-col gap-1">
                              <span className="font-label text-label-sm uppercase text-light-on-surface-variant dark:text-dark-on-surface-variant">
                                Short Card Description *
                              </span>
                              <input
                                type="text"
                                required
                                minLength={4}
                                maxLength={220}
                                value={form.shortDesc}
                                onChange={(e) => setForm({ ...form, shortDesc: e.target.value })}
                                placeholder="Oversized 310GSM Western-cut tee built for Indian roads."
                                className="px-gutter-sm py-gutter-xs bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant font-body text-body-md focus:border-accent focus:outline-none"
                              />
                            </label>

                            <label className="flex flex-col gap-1">
                              <span className="font-label text-label-sm uppercase text-light-on-surface-variant dark:text-dark-on-surface-variant">
                                Full Quick View Description
                              </span>
                              <textarea
                                rows={2}
                                maxLength={600}
                                value={form.fullDesc}
                                onChange={(e) => setForm({ ...form, fullDesc: e.target.value })}
                                placeholder="Detailed description shown when customers inspect the product..."
                                className="px-gutter-sm py-gutter-xs bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant font-body text-body-md focus:border-accent focus:outline-none"
                              />
                            </label>

                            <div className="flex items-center justify-end gap-gutter-sm pt-gutter-xs">
                              <button
                                type="button"
                                onClick={cancelForm}
                                className="px-gutter-md py-gutter-sm border border-light-outline-variant dark:border-dark-outline-variant font-label text-label-sm uppercase hover:border-accent cursor-pointer"
                              >
                                Cancel
                              </button>
                              <button
                                type="submit"
                                disabled={saving}
                                className="inline-flex items-center gap-gutter-xs px-gutter-lg py-gutter-sm bg-accent text-on-accent font-label text-label-sm uppercase tracking-widest hover:opacity-90 disabled:opacity-50 cursor-pointer"
                              >
                                <Check className="w-3.5 h-3.5" aria-hidden="true" />
                                <span>{saving ? 'Saving...' : editingId ? 'Save Changes' : 'Add Listing'}</span>
                              </button>
                            </div>
                          </form>
                        ) : (
                          <>
                            <div className="flex flex-wrap items-center justify-between gap-gutter-sm">
                              <button
                                type="button"
                                onClick={startCreate}
                                className="inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-sm bg-accent text-on-accent font-label text-label-sm uppercase tracking-widest hover:opacity-90 cursor-pointer"
                              >
                                <Plus className="w-4 h-4" aria-hidden="true" />
                                <span>Add Product Listing</span>
                              </button>

                              {!confirmSeed ? (
                                <button
                                  type="button"
                                  onClick={() => setConfirmSeed(true)}
                                  className="inline-flex items-center gap-gutter-xs px-gutter-sm py-gutter-xs border border-light-outline-variant dark:border-dark-outline-variant font-label text-label-sm uppercase hover:border-accent hover:text-accent cursor-pointer"
                                >
                                  <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                                  <span>Restore Defaults</span>
                                </button>
                              ) : (
                                <div className="flex items-center gap-gutter-xs">
                                  <button
                                    type="button"
                                    disabled={saving}
                                    onClick={() => void handleRestoreDefaults()}
                                    className="px-gutter-sm py-gutter-xs bg-accent text-on-accent font-label text-label-sm uppercase cursor-pointer"
                                  >
                                    Confirm Restore
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => setConfirmSeed(false)}
                                    className="px-gutter-sm py-gutter-xs border border-light-outline-variant dark:border-dark-outline-variant font-label text-label-sm uppercase cursor-pointer"
                                  >
                                    Cancel
                                  </button>
                                </div>
                              )}
                            </div>

                            <div className="flex flex-wrap gap-gutter-xs">
                              <button
                                type="button"
                                onClick={() => setFilterCat('all')}
                                className={`px-gutter-sm py-gutter-xs border font-label text-label-sm uppercase cursor-pointer ${
                                  filterCat === 'all'
                                    ? 'border-accent bg-accent text-on-accent'
                                    : 'border-light-outline-variant dark:border-dark-outline-variant hover:border-accent'
                                }`}
                              >
                                All ({products.length})
                              </button>
                              {DISPLAY_SECTIONS.map((sec) => (
                                <button
                                  key={sec.id}
                                  type="button"
                                  onClick={() => setFilterCat(sec.id)}
                                  className={`px-gutter-sm py-gutter-xs border font-label text-label-sm uppercase cursor-pointer ${
                                    filterCat === sec.id
                                      ? 'border-accent bg-accent text-on-accent'
                                      : 'border-light-outline-variant dark:border-dark-outline-variant hover:border-accent'
                                  }`}
                                >
                                  {sec.title}
                                </button>
                              ))}
                            </div>

                            {filteredProducts.length === 0 ? (
                              <div className="p-gutter-lg border border-light-outline-variant dark:border-dark-outline-variant text-center font-label text-label-sm uppercase text-light-on-surface-variant dark:text-dark-on-surface-variant">
                                No listings in this category. Click &quot;Add Product Listing&quot; above.
                              </div>
                            ) : (
                              <div className="flex flex-col gap-gutter-sm">
                                {filteredProducts.map((product) => {
                                  const isConfirmingDel = confirmDeleteId === product.id;
                                  return (
                                    <div
                                      key={product.id}
                                      className="p-gutter-sm border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container-low flex items-center justify-between gap-gutter-sm"
                                    >
                                      <div className="flex items-center gap-gutter-sm min-w-0">
                                        <SafeImage
                                          src={product.frontImg}
                                          alt={product.name}
                                          fallbackLabel={product.sku}
                                          className="w-14 h-16 object-cover bg-dark-surface-container-lowest shrink-0"
                                        />
                                        <div className="flex flex-col min-w-0">
                                          <div className="flex items-center gap-gutter-xs">
                                            <span className="font-label text-label-sm uppercase text-accent">
                                              {product.category}
                                            </span>
                                            <span className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                                              · {product.sku}
                                            </span>
                                          </div>
                                          <p className="font-title text-title-md truncate">
                                            {product.name}
                                          </p>
                                          <span className="font-label text-label-sm tabular-nums text-light-on-surface-variant dark:text-dark-on-surface-variant">
                                            ₹{product.price.toLocaleString('en-IN')} · Sizes: {product.sizes.join(', ')}
                                          </span>
                                        </div>
                                      </div>

                                      <div className="flex items-center gap-gutter-xs shrink-0">
                                        {isConfirmingDel ? (
                                          <>
                                            <button
                                              type="button"
                                              disabled={saving}
                                              onClick={() => void handleDelete(product)}
                                              className="px-gutter-sm py-gutter-xs bg-accent text-on-accent font-label text-label-sm uppercase cursor-pointer"
                                            >
                                              Delete
                                            </button>
                                            <button
                                              type="button"
                                              onClick={() => setConfirmDeleteId(null)}
                                              className="px-gutter-sm py-gutter-xs border border-light-outline-variant dark:border-dark-outline-variant font-label text-label-sm uppercase cursor-pointer"
                                            >
                                              Cancel
                                            </button>
                                          </>
                                        ) : (
                                          <>
                                            <button
                                              type="button"
                                              onClick={() => startEdit(product)}
                                              aria-label={`Edit ${product.name}`}
                                              className="inline-flex items-center gap-1 px-gutter-sm py-gutter-xs border border-light-outline-variant dark:border-dark-outline-variant hover:border-accent hover:text-accent font-label text-label-sm uppercase cursor-pointer"
                                            >
                                              <Edit3 className="w-3.5 h-3.5" aria-hidden="true" />
                                              <span>Edit</span>
                                            </button>
                                            <button
                                              type="button"
                                              onClick={() => setConfirmDeleteId(product.id)}
                                              aria-label={`Remove ${product.name}`}
                                              className="inline-flex items-center justify-center w-8 h-8 border border-light-outline-variant dark:border-dark-outline-variant hover:border-accent hover:text-accent cursor-pointer"
                                            >
                                              <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                                            </button>
                                          </>
                                        )}
                                      </div>
                                    </div>
                                  );
                                })}
                              </div>
                            )}
                          </>
                        )}
                      </>
                    )}

                    {/* TAB 2: CUSTOMER ORDERS, DATE FILTER & GOOGLE DRIVE EXCEL SYNC */}
                    {activeTab === 'orders' && (
                      <div className="flex flex-col gap-gutter-md">
                        {/* Google Drive & Excel Sync Card */}
                        <div className="p-gutter-md border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container-low flex flex-col gap-gutter-sm">
                          <div className="flex flex-wrap items-center justify-between gap-gutter-sm">
                            <div className="flex items-center gap-gutter-xs">
                              <FileSpreadsheet className="w-4 h-4 text-accent" aria-hidden="true" />
                              <span className="font-label text-label-sm uppercase tracking-widest text-accent">
                                GOOGLE DRIVE // EXCEL &amp; SHEETS SYNC
                              </span>
                            </div>
                            {sheetsConfig?.lastSyncedAt && (
                              <span className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                                Last Sync:{' '}
                                {new Date(sheetsConfig.lastSyncedAt).toLocaleString('en-IN', {
                                  dateStyle: 'short',
                                  timeStyle: 'short',
                                })}
                              </span>
                            )}
                          </div>

                          {!workspaceToken ? (
                            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-sm pt-1">
                              <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                                Connect <strong className="text-light-on-surface dark:text-dark-on-surface">{ADMIN_EMAIL}</strong>&apos;s Google Drive to create, auto-sync, and export your live Excel order sheet.
                              </p>
                              <div className="shrink-0">
                                <GoogleSignInButton
                                  label="Connect Google Sheets & Drive"
                                  onClick={() => void onSignIn()}
                                />
                              </div>
                            </div>
                          ) : !sheetsConfig?.spreadsheetId ? (
                            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-sm pt-1">
                              <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                                Create <strong className="text-light-on-surface dark:text-dark-on-surface">{MASTER_SHEET_TITLE}</strong> in Google Drive with full details &amp; date-filtered tabs.
                              </p>
                              <button
                                type="button"
                                disabled={syncingSheets}
                                onClick={() => requestSheetSyncConfirmation('create_and_sync')}
                                className="inline-flex items-center justify-center gap-gutter-xs px-gutter-md py-gutter-sm bg-accent text-on-accent font-label text-label-sm uppercase tracking-widest hover:opacity-90 disabled:opacity-50 cursor-pointer shrink-0"
                              >
                                <FileSpreadsheet className="w-4 h-4" aria-hidden="true" />
                                <span>
                                  {syncingSheets ? 'Creating...' : 'Create Sheet in Google Drive'}
                                </span>
                              </button>
                            </div>
                          ) : (
                            <div className="flex flex-col gap-gutter-sm pt-1">
                              <div className="flex flex-wrap items-center justify-between gap-gutter-sm">
                                <div className="flex flex-col">
                                  <span className="font-title text-title-md">
                                    {sheetsConfig.title}
                                  </span>
                                  <span className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                                    Saved in {ADMIN_EMAIL} Google Drive · Two tabs: All Orders &amp; Date Filtered
                                  </span>
                                </div>
                                <a
                                  href={sheetsConfig.spreadsheetUrl}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="inline-flex items-center gap-1 px-gutter-sm py-gutter-xs border border-light-outline-variant dark:border-dark-outline-variant hover:border-accent hover:text-accent font-label text-label-sm uppercase"
                                >
                                  <span>Open Sheet</span>
                                  <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                                </a>
                              </div>

                              <div className="flex flex-wrap items-center gap-gutter-sm">
                                <button
                                  type="button"
                                  disabled={syncingSheets}
                                  onClick={() => requestSheetSyncConfirmation('sync_only')}
                                  className="inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-xs bg-accent text-on-accent font-label text-label-sm uppercase tracking-widest hover:opacity-90 disabled:opacity-50 cursor-pointer"
                                >
                                  <RefreshCw
                                    className={`w-3.5 h-3.5 ${syncingSheets ? 'animate-spin' : ''}`}
                                    aria-hidden="true"
                                  />
                                  <span>
                                    {syncingSheets ? 'Syncing...' : 'Sync All & Filtered to Sheet'}
                                  </span>
                                </button>

                                <button
                                  type="button"
                                  disabled={exportingXlsx || syncingSheets}
                                  onClick={() => void handleDownloadXlsx()}
                                  className="inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-xs border border-light-outline-variant dark:border-dark-outline-variant hover:border-accent hover:text-accent font-label text-label-sm uppercase disabled:opacity-50 cursor-pointer"
                                >
                                  <Download className="w-3.5 h-3.5" aria-hidden="true" />
                                  <span>
                                    {exportingXlsx ? 'Exporting...' : 'Download Excel (.xlsx)'}
                                  </span>
                                </button>
                              </div>
                            </div>
                          )}
                        </div>

                        {/* Date Range & Status Filters */}
                        <div className="p-gutter-md border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container-low flex flex-col gap-gutter-sm">
                          <div className="flex flex-wrap items-center justify-between gap-gutter-xs">
                            <div className="flex items-center gap-gutter-xs">
                              <Calendar className="w-4 h-4 text-accent" aria-hidden="true" />
                              <span className="font-label text-label-sm uppercase tracking-widest">
                                Date Filter &amp; Order View
                              </span>
                            </div>
                            <span className="font-label text-label-sm uppercase tabular-nums text-accent">
                              {filteredOrders.length} / {orders.length} Orders · ₹
                              {filteredRevenue.toLocaleString('en-IN')}
                            </span>
                          </div>

                          <div className="flex flex-wrap gap-1">
                            {(
                              [
                                { id: 'all', label: 'All Dates' },
                                { id: 'today', label: 'Today' },
                                { id: '7d', label: 'Last 7 Days' },
                                { id: 'month', label: 'This Month' },
                              ] as { id: DatePreset; label: string }[]
                            ).map((p) => (
                              <button
                                key={p.id}
                                type="button"
                                onClick={() => applyDatePreset(p.id)}
                                className={`px-gutter-sm py-1 border font-label text-label-sm uppercase cursor-pointer ${
                                  datePreset === p.id
                                    ? 'border-accent bg-accent text-on-accent'
                                    : 'border-light-outline-variant dark:border-dark-outline-variant hover:border-accent'
                                }`}
                              >
                                {p.label}
                              </button>
                            ))}
                          </div>

                          <div className="grid grid-cols-1 sm:grid-cols-3 gap-gutter-xs">
                            <label className="flex flex-col gap-1">
                              <span className="font-label text-label-sm uppercase text-light-on-surface-variant dark:text-dark-on-surface-variant">
                                From Date (IST)
                              </span>
                              <input
                                type="date"
                                value={dateFrom}
                                onChange={(e) => {
                                  setDatePreset('all');
                                  setDateFrom(e.target.value);
                                }}
                                className="px-gutter-xs py-1 bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant font-label text-label-sm focus:border-accent focus:outline-none"
                              />
                            </label>

                            <label className="flex flex-col gap-1">
                              <span className="font-label text-label-sm uppercase text-light-on-surface-variant dark:text-dark-on-surface-variant">
                                To Date (IST)
                              </span>
                              <input
                                type="date"
                                value={dateTo}
                                onChange={(e) => {
                                  setDatePreset('all');
                                  setDateTo(e.target.value);
                                }}
                                className="px-gutter-xs py-1 bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant font-label text-label-sm focus:border-accent focus:outline-none"
                              />
                            </label>

                            <label className="flex flex-col gap-1">
                              <span className="font-label text-label-sm uppercase text-light-on-surface-variant dark:text-dark-on-surface-variant">
                                Status Filter
                              </span>
                              <select
                                value={orderStatusFilter}
                                onChange={(e) =>
                                  setOrderStatusFilter(
                                    e.target.value as 'all' | OrderStatus
                                  )
                                }
                                className="px-gutter-xs py-1 bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant font-label text-label-sm uppercase focus:border-accent focus:outline-none"
                              >
                                <option value="all">All Statuses</option>
                                {ORDER_STATUS_OPTIONS.map((opt) => (
                                  <option key={opt.value} value={opt.value}>
                                    {opt.label}
                                  </option>
                                ))}
                              </select>
                            </label>
                          </div>
                        </div>

                        {filteredOrders.length === 0 ? (
                          <div className="p-gutter-lg border border-light-outline-variant dark:border-dark-outline-variant text-center font-label text-label-sm uppercase text-light-on-surface-variant dark:text-dark-on-surface-variant">
                            {orders.length === 0
                              ? 'No customer orders yet. Orders placed via UPI checkout will appear here.'
                              : 'No orders match the selected date range or status filter.'}
                          </div>
                        ) : (
                          filteredOrders.map((order) => {
                            const isConfirmingDel = confirmDeleteOrderId === order.id;
                            return (
                              <div
                                key={order.id}
                                className="p-gutter-md border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container-low flex flex-col gap-gutter-sm"
                              >
                                <div className="flex flex-wrap items-start justify-between gap-gutter-sm border-b border-light-outline-variant dark:border-dark-outline-variant pb-gutter-xs">
                                  <div className="flex flex-col">
                                    <span className="font-label text-label-sm uppercase text-accent">
                                      ORDER #{order.orderRef} · ₹{order.totalAmount.toLocaleString('en-IN')}
                                    </span>
                                    <span className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                                      {order.createdAtText} ({order.createdDateIso})
                                    </span>
                                  </div>

                                  <div className="flex items-center gap-gutter-xs">
                                    <select
                                      value={order.status}
                                      onChange={(e) =>
                                        void handleOrderStatusChange(
                                          order,
                                          e.target.value as OrderStatus
                                        )
                                      }
                                      aria-label={`Update status for order ${order.orderRef}`}
                                      className="px-gutter-xs py-1 bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant font-label text-label-sm uppercase focus:border-accent focus:outline-none"
                                    >
                                      {ORDER_STATUS_OPTIONS.map((opt) => (
                                        <option key={opt.value} value={opt.value}>
                                          {opt.label}
                                        </option>
                                      ))}
                                    </select>

                                    {isConfirmingDel ? (
                                      <div className="flex items-center gap-1">
                                        <button
                                          type="button"
                                          onClick={() => void handleDeleteOrder(order)}
                                          className="px-gutter-xs py-1 bg-accent text-on-accent font-label text-label-sm uppercase cursor-pointer"
                                        >
                                          Confirm
                                        </button>
                                        <button
                                          type="button"
                                          onClick={() => setConfirmDeleteOrderId(null)}
                                          className="px-gutter-xs py-1 border border-light-outline-variant dark:border-dark-outline-variant font-label text-label-sm uppercase cursor-pointer"
                                        >
                                          Cancel
                                        </button>
                                      </div>
                                    ) : (
                                      <button
                                        type="button"
                                        onClick={() => setConfirmDeleteOrderId(order.id)}
                                        aria-label={`Delete order ${order.orderRef}`}
                                        className="w-7 h-7 inline-flex items-center justify-center border border-light-outline-variant dark:border-dark-outline-variant hover:border-accent hover:text-accent cursor-pointer"
                                      >
                                        <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                                      </button>
                                    )}
                                  </div>
                                </div>

                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-sm font-body text-body-md">
                                  <div className="flex flex-col">
                                    <span className="font-label text-label-sm uppercase text-light-on-surface-variant dark:text-dark-on-surface-variant">
                                      Customer &amp; Phone
                                    </span>
                                    <span>{order.customerName}</span>
                                    <span className="font-label text-label-sm tabular-nums text-accent">
                                      +91 {order.phone} {order.email ? `· ${order.email}` : ''}
                                    </span>
                                  </div>

                                  <div className="flex flex-col">
                                    <span className="font-label text-label-sm uppercase text-light-on-surface-variant dark:text-dark-on-surface-variant">
                                      UPI UTR Reference
                                    </span>
                                    <code className="font-label text-label-md text-light-on-surface dark:text-dark-on-surface">
                                      {order.utrNumber}
                                    </code>
                                    <span className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                                      Paid to: {order.upiIdUsed}
                                    </span>
                                  </div>
                                </div>

                                <div className="flex flex-col">
                                  <span className="font-label text-label-sm uppercase text-light-on-surface-variant dark:text-dark-on-surface-variant">
                                    Shipping Address
                                  </span>
                                  <p className="font-body text-body-md">
                                    {order.addressLine}, {order.city}, {order.state} — {order.pincode}
                                  </p>
                                </div>

                                <div className="pt-gutter-xs border-t border-light-outline-variant dark:border-dark-outline-variant flex flex-col gap-1">
                                  {order.items.map((item, idx) => (
                                    <div
                                      key={`${order.id}-item-${idx}`}
                                      className="flex items-center justify-between font-label text-label-sm uppercase"
                                    >
                                      <span>
                                        {item.qty}× {item.name} ({item.size}
                                        {item.printOption ? ` · ${item.printOption}` : ''})
                                      </span>
                                      <span className="tabular-nums">
                                        ₹{(item.price * item.qty).toLocaleString('en-IN')}
                                      </span>
                                    </div>
                                  ))}
                                </div>
                              </div>
                            );
                          })
                        )}
                      </div>
                    )}

                    {/* TAB 3: 1900x400 LOOPED AD SCREEN CONTROLS */}
                    {activeTab === 'ad' && (
                      <form
                        onSubmit={handleSaveAdBanner}
                        className="flex flex-col gap-gutter-md border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container-low p-gutter-md"
                      >
                        <div className="flex flex-col gap-1 border-b border-light-outline-variant dark:border-dark-outline-variant pb-gutter-sm">
                          <span className="font-label text-label-sm uppercase text-accent">
                            1900 × 400 LOOPED CINEMA SCREEN
                          </span>
                          <h3 className="font-title text-title-md uppercase">
                            Add or Remove Campaign Video Clip
                          </h3>
                          <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                            Paste a direct HTTPS video clip URL (.mp4, .webm, or .mov). It loops automatically in the 1900 × 400 animated widescreen above the catalog.
                          </p>
                        </div>

                        <label className="flex flex-col gap-1">
                          <span className="font-label text-label-sm uppercase text-light-on-surface-variant dark:text-dark-on-surface-variant">
                            Video Clip URL (HTTPS MP4 / WebM / MOV) *
                          </span>
                          <input
                            type="url"
                            required
                            maxLength={800}
                            value={adVideoUrlInput}
                            onChange={(e) => setAdVideoUrlInput(e.target.value)}
                            placeholder="https://cdn.example.com/streetwars-drop04-1900x400.mp4"
                            className="px-gutter-sm py-gutter-xs bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant font-label text-label-sm focus:border-accent focus:outline-none"
                          />
                        </label>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-sm">
                          <label className="flex flex-col gap-1">
                            <span className="font-label text-label-sm uppercase text-light-on-surface-variant dark:text-dark-on-surface-variant">
                              Screen Title (Optional)
                            </span>
                            <input
                              type="text"
                              maxLength={80}
                              value={adTitleInput}
                              onChange={(e) => setAdTitleInput(e.target.value)}
                              placeholder="STREETWARS DROP 04 FILM"
                              className="px-gutter-sm py-gutter-xs bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant font-body text-body-md focus:border-accent focus:outline-none"
                            />
                          </label>

                          <label className="flex flex-col gap-1">
                            <span className="font-label text-label-sm uppercase text-light-on-surface-variant dark:text-dark-on-surface-variant">
                              Bottom Caption (Optional)
                            </span>
                            <input
                              type="text"
                              maxLength={160}
                              value={adCaptionInput}
                              onChange={(e) => setAdCaptionInput(e.target.value)}
                              placeholder="Shot on the Mysore–Bangalore highway · Limited Drop 04"
                              className="px-gutter-sm py-gutter-xs bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant font-body text-body-md focus:border-accent focus:outline-none"
                            />
                          </label>
                        </div>

                        {/^https:\/\/.{4,}$/.test(adVideoUrlInput.trim()) && (
                          <div className="flex flex-col gap-1">
                            <span className="font-label text-label-sm uppercase text-accent">
                              1900 × 400 Live Loop Preview
                            </span>
                            <div className="w-full aspect-[19/4] bg-[#07080A] border border-dark-outline-variant overflow-hidden">
                              <video
                                key={adVideoUrlInput.trim()}
                                src={adVideoUrlInput.trim()}
                                autoPlay
                                loop
                                muted
                                playsInline
                                className="w-full h-full object-cover"
                              />
                            </div>
                          </div>
                        )}

                        <div className="flex flex-wrap items-center justify-between gap-gutter-sm pt-gutter-xs">
                          <div>
                            {adBanner?.videoUrl && (
                              confirmDeleteAd ? (
                                <div className="flex items-center gap-gutter-xs">
                                  <button
                                    type="button"
                                    disabled={saving}
                                    onClick={() => void handleDeleteAdBanner()}
                                    className="px-gutter-sm py-gutter-xs bg-accent text-on-accent font-label text-label-sm uppercase cursor-pointer"
                                  >
                                    Confirm Delete Clip
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => setConfirmDeleteAd(false)}
                                    className="px-gutter-sm py-gutter-xs border border-light-outline-variant dark:border-dark-outline-variant font-label text-label-sm uppercase cursor-pointer"
                                  >
                                    Cancel
                                  </button>
                                </div>
                              ) : (
                                <button
                                  type="button"
                                  onClick={() => setConfirmDeleteAd(true)}
                                  className="inline-flex items-center gap-gutter-xs px-gutter-sm py-gutter-xs border border-light-outline-variant dark:border-dark-outline-variant hover:border-accent hover:text-accent font-label text-label-sm uppercase cursor-pointer"
                                >
                                  <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                                  <span>Delete Clip</span>
                                </button>
                              )
                            )}
                          </div>

                          <button
                            type="submit"
                            disabled={saving}
                            className="inline-flex items-center gap-gutter-xs px-gutter-lg py-gutter-sm bg-accent text-on-accent font-label text-label-sm uppercase tracking-widest hover:opacity-90 disabled:opacity-50 cursor-pointer"
                          >
                            <Check className="w-4 h-4" aria-hidden="true" />
                            <span>
                              {saving
                                ? 'Saving...'
                                : adBanner?.videoUrl
                                  ? 'Update Clip'
                                  : 'Add Clip'}
                            </span>
                          </button>
                        </div>
                      </form>
                    )}

                    {/* TAB 4: DIRECT UPI PAYMENT SETTINGS */}
                    {activeTab === 'payment' && (
                      <form
                        onSubmit={handleSavePaymentConfig}
                        className="flex flex-col gap-gutter-md border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container-low p-gutter-md"
                      >
                        <div className="flex flex-col gap-1 border-b border-light-outline-variant dark:border-dark-outline-variant pb-gutter-sm">
                          <span className="font-label text-label-sm uppercase text-accent">
                            0% PLATFORM FEE // DIRECT UPI COLLECTION
                          </span>
                          <h3 className="font-title text-title-md uppercase">
                            Configure Merchant UPI ID
                          </h3>
                          <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                            Enter your Google Pay for Business, PhonePe Business, Paytm Business, or bank UPI ID. Shoppers scan the dynamically generated QR code with zero gateway fees.
                          </p>
                        </div>

                        <label className="flex flex-col gap-1">
                          <span className="font-label text-label-sm uppercase text-light-on-surface-variant dark:text-dark-on-surface-variant">
                            Merchant UPI ID (VPA) *
                          </span>
                          <input
                            type="text"
                            required
                            maxLength={80}
                            value={upiInput}
                            onChange={(e) => setUpiInput(e.target.value)}
                            placeholder="streetwars@okicici or 9449399228@ybl"
                            className="px-gutter-sm py-gutter-xs bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant font-label text-label-md focus:border-accent focus:outline-none"
                          />
                        </label>

                        <label className="flex flex-col gap-1">
                          <span className="font-label text-label-sm uppercase text-light-on-surface-variant dark:text-dark-on-surface-variant">
                            Payee Display Name *
                          </span>
                          <input
                            type="text"
                            required
                            minLength={2}
                            maxLength={60}
                            value={payeeInput}
                            onChange={(e) => setPayeeInput(e.target.value)}
                            placeholder="STREETWARS"
                            className="px-gutter-sm py-gutter-xs bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant font-body text-body-md focus:border-accent focus:outline-none"
                          />
                        </label>

                        <label className="flex flex-col gap-1">
                          <span className="font-label text-label-sm uppercase text-light-on-surface-variant dark:text-dark-on-surface-variant">
                            Note Displayed Under QR Code
                          </span>
                          <input
                            type="text"
                            maxLength={140}
                            value={noteInput}
                            onChange={(e) => setNoteInput(e.target.value)}
                            placeholder="0% Fee Direct UPI · Mysore – Bangalore Studio Dispatch"
                            className="px-gutter-sm py-gutter-xs bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant font-body text-body-md focus:border-accent focus:outline-none"
                          />
                        </label>

                        {upiInput.trim() && /^[a-zA-Z0-9.\-_]+@[a-zA-Z0-9]+$/.test(upiInput.trim()) && (
                          <div className="p-gutter-sm border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container dark:bg-dark-surface-container flex items-center gap-gutter-md">
                            <div className="bg-white p-2 shrink-0">
                              <QRCodeSVG
                                value={buildUpiUri({
                                  upiId: upiInput.trim(),
                                  payeeName: payeeInput || 'STREETWARS',
                                  amount: 1499,
                                  orderRef: 'PREVIEW',
                                })}
                                size={96}
                              />
                            </div>
                            <div className="flex flex-col gap-1">
                              <span className="font-label text-label-sm uppercase text-accent">
                                LIVE QR PREVIEW (₹1,499 TEST)
                              </span>
                              <span className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                                VPA: {upiInput.trim()}
                              </span>
                            </div>
                          </div>
                        )}

                        <div className="flex justify-end">
                          <button
                            type="submit"
                            disabled={saving}
                            className="inline-flex items-center gap-gutter-xs px-gutter-lg py-gutter-sm bg-accent text-on-accent font-label text-label-sm uppercase tracking-widest hover:opacity-90 disabled:opacity-50 cursor-pointer"
                          >
                            <Check className="w-4 h-4" aria-hidden="true" />
                            <span>{saving ? 'Saving...' : 'Save UPI Settings'}</span>
                          </button>
                        </div>
                      </form>
                    )}
                  </div>
                )}
              </div>
            </motion.aside>

            {/* Explicit Confirmation Dialog Before Modifying Google Drive / Sheets */}
            {pendingConfirm && (
              <div
                role="alertdialog"
                aria-modal="true"
                aria-labelledby="drive-confirm-title"
                className="fixed inset-0 z-20 flex items-center justify-center p-gutter-md bg-[#07080A]/80 backdrop-blur-sm"
              >
                <div className="w-full max-w-md bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-accent p-gutter-lg flex flex-col gap-gutter-md shadow-2xl">
                  <div className="flex items-start justify-between gap-gutter-sm">
                    <div className="flex items-center gap-gutter-xs text-accent">
                      <FileSpreadsheet className="w-5 h-5" aria-hidden="true" />
                      <span className="font-label text-label-sm uppercase tracking-widest">
                        CONFIRM GOOGLE DRIVE ACTION
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => setPendingConfirm(null)}
                      aria-label="Cancel Google Drive sync"
                      className="text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-accent cursor-pointer"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>

                  <h3 id="drive-confirm-title" className="font-title text-title-md uppercase">
                    {pendingConfirm.title}
                  </h3>

                  <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    {pendingConfirm.summary}
                  </p>

                  <ul className="border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container-low p-gutter-sm flex flex-col gap-1">
                    {pendingConfirm.details.map((line, i) => (
                      <li
                        key={i}
                        className="font-label text-label-sm text-light-on-surface dark:text-dark-on-surface"
                      >
                        • {line}
                      </li>
                    ))}
                  </ul>

                  <div className="flex flex-wrap items-center justify-end gap-gutter-xs pt-1">
                    <button
                      type="button"
                      onClick={() => setPendingConfirm(null)}
                      className="px-gutter-md py-gutter-xs border border-light-outline-variant dark:border-dark-outline-variant font-label text-label-sm uppercase hover:border-accent cursor-pointer"
                    >
                      Cancel
                    </button>

                    {(pendingConfirm.mode === 'order_status' ||
                      pendingConfirm.mode === 'order_delete') && (
                      <button
                        type="button"
                        onClick={() => void handleConfirmPendingAction(false)}
                        className="px-gutter-sm py-gutter-xs border border-light-outline-variant dark:border-dark-outline-variant font-label text-label-sm uppercase hover:border-accent cursor-pointer"
                      >
                        Storefront Only
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() => void handleConfirmPendingAction(true)}
                      className="px-gutter-md py-gutter-xs bg-accent text-on-accent font-label text-label-sm uppercase tracking-widest hover:opacity-90 cursor-pointer"
                    >
                      {pendingConfirm.confirmLabel}
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
