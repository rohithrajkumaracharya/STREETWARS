import { clearWorkspaceAccessToken } from './firebase';
import type { OrderRecord, SheetsConfig } from './orderStore';

export const MASTER_SHEET_TITLE = 'STREETWARS_Orders_Master';
export const TAB_ALL_ORDERS = 'All Orders';
export const TAB_DATE_FILTERED = 'Date Filtered';

export class WorkspaceAuthExpiredError extends Error {
  constructor(message = 'Google Drive session expired. Please reconnect Google Sheets & Drive.') {
    super(message);
    this.name = 'WorkspaceAuthExpiredError';
  }
}

interface SheetProperties {
  sheetId: number;
  title: string;
}

interface SpreadsheetMetaResponse {
  spreadsheetId: string;
  spreadsheetUrl: string;
  properties?: {
    title?: string;
  };
  sheets?: { properties?: SheetProperties }[];
}

const ORDER_HEADERS = [
  'Order Ref',
  'Order Date (IST)',
  'Placed At',
  'Status',
  'Customer Name',
  'Mobile (+91)',
  'Email',
  'Address Line',
  'City',
  'State',
  'PIN Code',
  'Items Ordered',
  'Subtotal (INR)',
  'Shipping (INR)',
  'Total (INR)',
  'Merchant UPI ID',
  'UPI UTR Ref',
  'Order ID',
];

async function authorizedFetch(
  url: string,
  accessToken: string,
  init: RequestInit = {}
): Promise<Response> {
  const headers = new Headers(init.headers);
  headers.set('Authorization', `Bearer ${accessToken}`);
  if (init.body && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }

  const res = await fetch(url, {
    ...init,
    headers,
  });

  if (res.status === 401) {
    clearWorkspaceAccessToken();
    throw new WorkspaceAuthExpiredError();
  }

  if (!res.ok) {
    let errText = `Google API error (${res.status})`;
    try {
      const json = (await res.json()) as { error?: { message?: string } };
      if (json?.error?.message) {
        errText = json.error.message;
      }
    } catch {
      // keep default status text
    }
    throw new Error(errText);
  }

  return res;
}

function formatStatusLabel(status: OrderRecord['status']): string {
  switch (status) {
    case 'pending_verification':
      return 'Pending Verification';
    case 'payment_verified':
      return 'Payment Verified';
    case 'dispatched':
      return 'Dispatched';
    case 'cancelled':
      return 'Cancelled';
    default:
      return status;
  }
}

function orderToRow(order: OrderRecord): (string | number)[] {
  const itemsSummary = order.items
    .map(
      (item) =>
        `${item.qty}x ${item.name} (${item.size}${item.printOption ? ` / ${item.printOption}` : ''}) - INR ${item.price * item.qty}`
    )
    .join('; ');

  return [
    order.orderRef,
    order.createdDateIso,
    order.createdAtText,
    formatStatusLabel(order.status),
    order.customerName,
    `+91 ${order.phone}`,
    order.email || '-',
    order.addressLine,
    order.city,
    order.state,
    order.pincode,
    itemsSummary,
    order.subtotal,
    order.shippingFee,
    order.totalAmount,
    order.upiIdUsed,
    order.utrNumber,
    order.id,
  ];
}

function quoteSheetRange(sheetTitle: string, a1Range: string): string {
  const escaped = sheetTitle.replace(/'/g, "''");
  return `'${escaped}'!${a1Range}`;
}

export async function findOrCreateOrdersSpreadsheet(
  accessToken: string
): Promise<SheetsConfig> {
  const q = encodeURIComponent(
    `name='${MASTER_SHEET_TITLE}' and mimeType='application/vnd.google-apps.spreadsheet' and trashed=false`
  );
  const searchRes = await authorizedFetch(
    `https://www.googleapis.com/drive/v3/files?q=${q}&fields=files(id,name,webViewLink)&pageSize=5`,
    accessToken
  );
  const searchData = (await searchRes.json()) as {
    files?: { id?: string; name?: string; webViewLink?: string }[];
  };

  const existing = searchData.files?.[0];
  if (existing?.id) {
    const metaRes = await authorizedFetch(
      `https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(
        existing.id
      )}?fields=spreadsheetId,spreadsheetUrl,properties.title`,
      accessToken
    );
    const meta = (await metaRes.json()) as SpreadsheetMetaResponse;
    return {
      spreadsheetId: meta.spreadsheetId,
      spreadsheetUrl:
        meta.spreadsheetUrl ||
        `https://docs.google.com/spreadsheets/d/${meta.spreadsheetId}/edit`,
      title: meta.properties?.title || MASTER_SHEET_TITLE,
      lastSyncedAt: new Date().toISOString(),
    };
  }

  const createRes = await authorizedFetch(
    'https://sheets.googleapis.com/v4/spreadsheets',
    accessToken,
    {
      method: 'POST',
      body: JSON.stringify({
        properties: {
          title: MASTER_SHEET_TITLE,
          locale: 'en_IN',
          timeZone: 'Asia/Kolkata',
        },
        sheets: [
          { properties: { title: TAB_ALL_ORDERS } },
          { properties: { title: TAB_DATE_FILTERED } },
        ],
      }),
    }
  );
  const created = (await createRes.json()) as SpreadsheetMetaResponse;
  return {
    spreadsheetId: created.spreadsheetId,
    spreadsheetUrl:
      created.spreadsheetUrl ||
      `https://docs.google.com/spreadsheets/d/${created.spreadsheetId}/edit`,
    title: created.properties?.title || MASTER_SHEET_TITLE,
    lastSyncedAt: new Date().toISOString(),
  };
}

export async function syncOrdersToSpreadsheet(params: {
  accessToken: string;
  spreadsheetId: string;
  allOrders: OrderRecord[];
  filteredOrders: OrderRecord[];
}): Promise<SheetsConfig> {
  const { accessToken, spreadsheetId, allOrders, filteredOrders } = params;

  const fetchMeta = async (): Promise<SpreadsheetMetaResponse> => {
    const res = await authorizedFetch(
      `https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(
        spreadsheetId
      )}?fields=spreadsheetId,spreadsheetUrl,properties.title,sheets(properties(sheetId,title))`,
      accessToken
    );
    return (await res.json()) as SpreadsheetMetaResponse;
  };

  let meta = await fetchMeta();
  const existingTabs = new Map<string, number>();
  (meta.sheets || []).forEach((s) => {
    if (s.properties?.title !== undefined && s.properties?.sheetId !== undefined) {
      existingTabs.set(s.properties.title, s.properties.sheetId);
    }
  });

  const missingTabs = [TAB_ALL_ORDERS, TAB_DATE_FILTERED].filter(
    (name) => !existingTabs.has(name)
  );

  if (missingTabs.length > 0) {
    await authorizedFetch(
      `https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(
        spreadsheetId
      )}:batchUpdate`,
      accessToken,
      {
        method: 'POST',
        body: JSON.stringify({
          requests: missingTabs.map((title) => ({
            addSheet: { properties: { title } },
          })),
        }),
      }
    );
    meta = await fetchMeta();
    existingTabs.clear();
    (meta.sheets || []).forEach((s) => {
      if (s.properties?.title !== undefined && s.properties?.sheetId !== undefined) {
        existingTabs.set(s.properties.title, s.properties.sheetId);
      }
    });
  }

  const allTabId = existingTabs.get(TAB_ALL_ORDERS);
  const filteredTabId = existingTabs.get(TAB_DATE_FILTERED);

  // Clear both tabs cleanly before writing updated records
  await authorizedFetch(
    `https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(
      spreadsheetId
    )}/values:batchClear`,
    accessToken,
    {
      method: 'POST',
      body: JSON.stringify({
        ranges: [
          quoteSheetRange(TAB_ALL_ORDERS, 'A1:R5000'),
          quoteSheetRange(TAB_DATE_FILTERED, 'A1:R5000'),
        ],
      }),
    }
  );

  const allRows = [ORDER_HEADERS, ...allOrders.map(orderToRow)];
  const filteredRows = [ORDER_HEADERS, ...filteredOrders.map(orderToRow)];

  await authorizedFetch(
    `https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(
      spreadsheetId
    )}/values:batchUpdate`,
    accessToken,
    {
      method: 'POST',
      body: JSON.stringify({
        valueInputOption: 'USER_ENTERED',
        data: [
          {
            range: quoteSheetRange(TAB_ALL_ORDERS, 'A1'),
            majorDimension: 'ROWS',
            values: allRows,
          },
          {
            range: quoteSheetRange(TAB_DATE_FILTERED, 'A1'),
            majorDimension: 'ROWS',
            values: filteredRows,
          },
        ],
      }),
    }
  );

  const styleRequests: Record<string, unknown>[] = [];
  const tabsToStyle: { sheetId: number | undefined; rowCount: number }[] = [
    { sheetId: allTabId, rowCount: Math.max(2, allRows.length) },
    { sheetId: filteredTabId, rowCount: Math.max(2, filteredRows.length) },
  ];

  tabsToStyle.forEach(({ sheetId, rowCount }) => {
    if (sheetId === undefined) return;
    styleRequests.push(
      {
        updateSheetProperties: {
          properties: {
            sheetId,
            gridProperties: { frozenRowCount: 1 },
          },
          fields: 'gridProperties.frozenRowCount',
        },
      },
      {
        repeatCell: {
          range: {
            sheetId,
            startRowIndex: 0,
            endRowIndex: 1,
            startColumnIndex: 0,
            endColumnIndex: ORDER_HEADERS.length,
          },
          cell: {
            userEnteredFormat: {
              backgroundColor: { red: 0.08, green: 0.09, blue: 0.12 },
              textFormat: {
                foregroundColor: { red: 1, green: 1, blue: 1 },
                bold: true,
                fontSize: 10,
              },
            },
          },
          fields: 'userEnteredFormat(backgroundColor,textFormat)',
        },
      },
      {
        setBasicFilter: {
          filter: {
            range: {
              sheetId,
              startRowIndex: 0,
              endRowIndex: rowCount,
              startColumnIndex: 0,
              endColumnIndex: ORDER_HEADERS.length,
            },
          },
        },
      },
      {
        autoResizeDimensions: {
          dimensions: {
            sheetId,
            dimension: 'COLUMNS',
            startIndex: 0,
            endIndex: ORDER_HEADERS.length,
          },
        },
      }
    );
  });

  if (styleRequests.length > 0) {
    await authorizedFetch(
      `https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(
        spreadsheetId
      )}:batchUpdate`,
      accessToken,
      {
        method: 'POST',
        body: JSON.stringify({ requests: styleRequests }),
      }
    );
  }

  return {
    spreadsheetId: meta.spreadsheetId,
    spreadsheetUrl:
      meta.spreadsheetUrl ||
      `https://docs.google.com/spreadsheets/d/${meta.spreadsheetId}/edit`,
    title: meta.properties?.title || MASTER_SHEET_TITLE,
    lastSyncedAt: new Date().toISOString(),
  };
}

export async function downloadOrdersAsXlsx(params: {
  accessToken: string;
  spreadsheetId: string;
  filename?: string;
}): Promise<void> {
  const { accessToken, spreadsheetId, filename = 'STREETWARS_Orders.xlsx' } = params;
  const exportMime = encodeURIComponent(
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
  );
  const res = await authorizedFetch(
    `https://www.googleapis.com/drive/v3/files/${encodeURIComponent(
      spreadsheetId
    )}/export?mimeType=${exportMime}`,
    accessToken
  );

  const blob = await res.blob();
  const objectUrl = URL.createObjectURL(blob);
  try {
    const anchor = document.createElement('a');
    anchor.href = objectUrl;
    anchor.download = filename;
    document.body.appendChild(anchor);
    anchor.click();
    document.body.removeChild(anchor);
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}
