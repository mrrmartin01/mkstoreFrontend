import type { PosCatalogueItem } from "@/types/store";

const DB_NAME = "mk-pos";
const DB_VERSION = 1;

export type QueuedSale = {
  clientSaleId: string;
  items: Array<{ variantId: string; quantity: number }>;
  paymentMethod: "CASH" | "CARD";
  customerName?: string;
  status: "pending" | "synced" | "conflict";
  createdAt: string;
  error?: string;
  /** Display snapshot taken when the sale was queued (survives catalogue changes). */
  total?: number;
  itemCount?: number;
  summary?: string;
};

export type QueuedSaleDisplay = {
  total: number;
  itemCount: number;
  summary: string;
};

export function queuedSaleDisplay(
  sale: QueuedSale,
  catalogue: Array<{
    id: string;
    name: string;
    price: number;
  }> = [],
): QueuedSaleDisplay {
  if (
    typeof sale.total === "number" &&
    typeof sale.itemCount === "number" &&
    sale.summary
  ) {
    return {
      total: sale.total,
      itemCount: sale.itemCount,
      summary: sale.summary,
    };
  }

  const byId = new Map(catalogue.map((item) => [item.id, item]));
  let total = 0;
  let itemCount = 0;
  const names: string[] = [];

  for (const line of sale.items) {
    itemCount += line.quantity;
    const variant = byId.get(line.variantId);
    if (variant) {
      total += variant.price * line.quantity;
      if (!names.includes(variant.name)) names.push(variant.name);
    }
  }

  const summary =
    names.length === 0
      ? `${sale.items.length} line${sale.items.length === 1 ? "" : "s"}`
      : names.length === 1
        ? names[0]
        : `${names[0]} +${names.length - 1}`;

  return {
    total: typeof sale.total === "number" ? sale.total : total,
    itemCount: typeof sale.itemCount === "number" ? sale.itemCount : itemCount,
    summary: sale.summary || summary,
  };
}

function openDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains("catalogue")) {
        db.createObjectStore("catalogue");
      }
      if (!db.objectStoreNames.contains("sales")) {
        db.createObjectStore("sales", { keyPath: "clientSaleId" });
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

function requestToPromise<T>(request: IDBRequest<T>): Promise<T> {
  return new Promise((resolve, reject) => {
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

async function withWriteStore(
  storeName: "catalogue" | "sales",
  run: (store: IDBObjectStore) => void,
): Promise<void> {
  const db = await openDb();
  const tx = db.transaction(storeName, "readwrite");
  run(tx.objectStore(storeName));
  await new Promise<void>((resolve, reject) => {
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
  db.close();
}

export async function saveCatalogue(items: PosCatalogueItem[]): Promise<void> {
  await withWriteStore("catalogue", (store) => {
    store.put({ items, savedAt: Date.now() }, "snapshot");
  });
}

export async function loadCatalogue(): Promise<PosCatalogueItem[]> {
  const db = await openDb();
  const row = await requestToPromise<{ items: PosCatalogueItem[] } | undefined>(
    db.transaction("catalogue").objectStore("catalogue").get("snapshot"),
  );
  db.close();
  return row?.items ?? [];
}

export async function applyLocalSale(
  items: Array<{ variantId: string; quantity: number }>,
): Promise<PosCatalogueItem[]> {
  const catalogue = await loadCatalogue();
  if (catalogue.length === 0) return catalogue;

  const deltas = new Map(
    items.map((item) => [item.variantId, item.quantity] as const),
  );
  const next = catalogue.map((variant) => {
    const sold = deltas.get(variant.id);
    if (!sold) return variant;
    return {
      ...variant,
      stock: Math.max(0, variant.stock - sold),
    };
  });
  await saveCatalogue(next);
  return next;
}

export async function queueSale(sale: QueuedSale): Promise<void> {
  await withWriteStore("sales", (store) => {
    store.put(sale);
  });
}

export async function listQueuedSales(): Promise<QueuedSale[]> {
  const db = await openDb();
  const rows = await requestToPromise<QueuedSale[]>(
    db.transaction("sales").objectStore("sales").getAll(),
  );
  db.close();
  return rows.sort((a, b) => a.createdAt.localeCompare(b.createdAt));
}

export async function updateQueuedSale(sale: QueuedSale): Promise<void> {
  await queueSale(sale);
}

export async function removeQueuedSale(clientSaleId: string): Promise<void> {
  await withWriteStore("sales", (store) => {
    store.delete(clientSaleId);
  });
}

export function isDuplicateSaleConflict(error?: string) {
  if (!error) return false;
  const normalized = error.toLowerCase();
  return (
    normalized.includes("already exists") ||
    normalized.includes("already saved") ||
    normalized.includes("duplicate")
  );
}

export function newClientSaleId(): string {
  if (typeof crypto !== "undefined" && crypto.randomUUID) {
    return crypto.randomUUID();
  }
  return `pos-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}
