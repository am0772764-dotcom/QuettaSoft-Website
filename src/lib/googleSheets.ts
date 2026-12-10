import type { InquiryRecord, ProjectRequestRecord } from '../types/content';

export interface SpreadsheetSummary {
  spreadsheetId: string;
  spreadsheetUrl: string;
  title: string;
  sheetTitles: string[];
}

export interface SheetRowsPreview {
  sheetTitle: string;
  rows: string[][];
}

export function extractSpreadsheetId(input: string): string {
  const trimmed = input.trim();
  if (!trimmed) return '';
  const urlMatch = /\/spreadsheets\/d\/([a-zA-Z0-9-_]+)/.exec(trimmed);
  if (urlMatch?.[1]) {
    return urlMatch[1];
  }
  return trimmed.replace(/[^a-zA-Z0-9-_]/g, '');
}

async function parseGoogleError(res: Response, fallback: string): Promise<never> {
  let detail = fallback;
  try {
    const body = (await res.json()) as {
      error?: { message?: string; status?: string };
    };
    if (body?.error?.message) {
      detail = body.error.message;
    }
  } catch {
    // Ignore parse error
  }
  if (res.status === 401) {
    throw new Error(
      'Your Google Sheets session expired. Please reconnect with Google to continue.'
    );
  }
  if (res.status === 403) {
    throw new Error(
      'Permission denied for this Google Sheet. Make sure your Google account has editor access and granted Google Sheets permission.'
    );
  }
  throw new Error(detail);
}

export async function createProjectTrackerSheet(
  accessToken: string,
  title = 'QuettaSoft Project Requests Tracker'
): Promise<SpreadsheetSummary> {
  const res = await fetch('https://sheets.googleapis.com/v4/spreadsheets', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      properties: { title },
      sheets: [
        {
          properties: {
            title: 'Project Requests',
            gridProperties: { frozenRowCount: 1 },
          },
        },
      ],
    }),
  });

  if (!res.ok) {
    return parseGoogleError(res, 'Could not create Google Sheet.');
  }

  const data = (await res.json()) as {
    spreadsheetId: string;
    spreadsheetUrl: string;
    properties?: { title?: string };
    sheets?: { properties?: { title?: string } }[];
  };

  const sheetTitles =
    data.sheets?.map((s) => s.properties?.title || 'Project Requests') || [
      'Project Requests',
    ];

  return {
    spreadsheetId: data.spreadsheetId,
    spreadsheetUrl: data.spreadsheetUrl,
    title: data.properties?.title || title,
    sheetTitles,
  };
}

export async function getSpreadsheetMetadata(
  accessToken: string,
  rawSpreadsheetIdOrUrl: string
): Promise<SpreadsheetSummary> {
  const spreadsheetId = extractSpreadsheetId(rawSpreadsheetIdOrUrl);
  if (!spreadsheetId) {
    throw new Error('Please enter a valid Google Sheet URL or ID.');
  }

  const res = await fetch(
    `https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(
      spreadsheetId
    )}?fields=spreadsheetId,spreadsheetUrl,properties.title,sheets.properties.title`,
    {
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    }
  );

  if (!res.ok) {
    return parseGoogleError(res, 'Could not open that Google Sheet.');
  }

  const data = (await res.json()) as {
    spreadsheetId: string;
    spreadsheetUrl: string;
    properties?: { title?: string };
    sheets?: { properties?: { title?: string } }[];
  };

  const sheetTitles =
    data.sheets
      ?.map((s) => s.properties?.title)
      .filter((t): t is string => Boolean(t)) || [];

  return {
    spreadsheetId: data.spreadsheetId,
    spreadsheetUrl: data.spreadsheetUrl,
    title: data.properties?.title || 'Untitled Spreadsheet',
    sheetTitles,
  };
}

export async function readSheetRows(
  accessToken: string,
  spreadsheetId: string,
  sheetTitle: string
): Promise<SheetRowsPreview> {
  const safeRange = `'${sheetTitle.replace(/'/g, "''")}'!A1:H50`;
  const res = await fetch(
    `https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(
      spreadsheetId
    )}/values/${encodeURIComponent(safeRange)}`,
    {
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    }
  );

  if (!res.ok) {
    return parseGoogleError(res, 'Could not read rows from Google Sheet.');
  }

  const data = (await res.json()) as { values?: string[][] };
  return {
    sheetTitle,
    rows: data.values || [],
  };
}

function formatCreatedAt(value: unknown): string {
  if (!value) return new Date().toISOString().slice(0, 10);
  if (typeof value === 'object' && value !== null && 'toDate' in value) {
    const dt = (value as { toDate: () => Date }).toDate();
    return dt.toISOString().slice(0, 10);
  }
  return String(value).slice(0, 24);
}

export async function syncProjectRequestsToSheet(
  accessToken: string,
  spreadsheetId: string,
  sheetTitle: string,
  requests: ProjectRequestRecord[]
): Promise<{ updatedRows: number }> {
  const header = [
    'Request ID',
    'Client Name',
    'Email',
    'Project Type',
    'Budget',
    'Status',
    'Message',
    'Date',
  ];

  const dataRows = requests.map((item) => [
    item.id,
    item.userName,
    item.userEmail,
    item.projectType,
    item.budget,
    item.status,
    item.message,
    formatCreatedAt(item.createdAt),
  ]);

  const values = [header, ...dataRows];
  const endRow = Math.max(2, values.length);
  const range = `'${sheetTitle.replace(/'/g, "''")}'!A1:H${endRow}`;

  const res = await fetch(
    `https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(
      spreadsheetId
    )}/values/${encodeURIComponent(range)}?valueInputOption=USER_ENTERED`,
    {
      method: 'PUT',
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        range,
        majorDimension: 'ROWS',
        values,
      }),
    }
  );

  if (!res.ok) {
    return parseGoogleError(res, 'Failed to sync project requests to Google Sheet.');
  }

  return { updatedRows: requests.length };
}

export async function createLeadsSheet(
  accessToken: string,
  title = 'QuettaSoft - Leads'
): Promise<SpreadsheetSummary> {
  const res = await fetch('https://sheets.googleapis.com/v4/spreadsheets', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      properties: { title },
      sheets: [
        {
          properties: {
            title: 'Leads',
            gridProperties: { frozenRowCount: 1 },
          },
        },
      ],
    }),
  });

  if (!res.ok) {
    return parseGoogleError(res, 'Could not create QuettaSoft - Leads Google Sheet.');
  }

  const data = (await res.json()) as {
    spreadsheetId: string;
    spreadsheetUrl: string;
    properties?: { title?: string };
    sheets?: { properties?: { title?: string } }[];
  };

  const sheetTitles =
    data.sheets?.map((s) => s.properties?.title || 'Leads') || ['Leads'];

  return {
    spreadsheetId: data.spreadsheetId,
    spreadsheetUrl: data.spreadsheetUrl,
    title: data.properties?.title || title,
    sheetTitles,
  };
}

export async function syncAdminInquiriesToSheet(
  accessToken: string,
  spreadsheetId: string,
  sheetTitle: string,
  inquiries: InquiryRecord[]
): Promise<{ updatedRows: number }> {
  const header = ['Date', 'Name', 'email', 'Phone', 'Service', 'Budget'];

  const dataRows = inquiries.map((item) => [
    formatCreatedAt(item.createdAt),
    item.name,
    item.email,
    item.phone || '',
    item.interest || item.inquiryType,
    item.budget || 'Not specified',
  ]);

  const values = [header, ...dataRows];
  const endRow = Math.max(2, values.length);
  const range = `'${sheetTitle.replace(/'/g, "''")}'!A1:F${endRow}`;

  const res = await fetch(
    `https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(
      spreadsheetId
    )}/values/${encodeURIComponent(range)}?valueInputOption=USER_ENTERED`,
    {
      method: 'PUT',
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        range,
        majorDimension: 'ROWS',
        values,
      }),
    }
  );

  if (!res.ok) {
    return parseGoogleError(res, 'Failed to sync leads to Google Sheet.');
  }

  return { updatedRows: inquiries.length };
}

