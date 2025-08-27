"use client";

const DB_NAME = 'HermesHTMLViewerDB';
const STORE_NAME = 'html_instances';
const DB_VERSION = 1;

export interface HtmlInstance {
  id: string;
  name: string;
  html: string;
  createdAt: Date;
  password?: string;
  logo?: string; // Changed from logoUrl to logo to store base64 Data URL
}

const openDB = (): Promise<IDBDatabase> => {
  return new Promise((resolve, reject) => {
    // indexedDB is a browser API, ensure this code does not run on the server.
    if (typeof window === 'undefined') {
        reject(new Error("IndexedDB can only be used in the browser."));
        return;
    }
    
    const request = window.indexedDB.open(DB_NAME, DB_VERSION);

    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME, { keyPath: 'id' });
      }
    };

    request.onsuccess = () => {
      resolve(request.result);
    };

    request.onerror = () => {
      reject(request.error);
    };
  });
};

export const addInstance = async (instance: HtmlInstance): Promise<void> => {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(STORE_NAME, 'readwrite');
    const store = transaction.objectStore(STORE_NAME);
    store.add(instance);
    transaction.oncomplete = () => resolve();
    transaction.onerror = () => reject(transaction.error);
  });
};

export const updateInstance = async (instance: HtmlInstance): Promise<void> => {
    const db = await openDB();
    return new Promise((resolve, reject) => {
      const transaction = db.transaction(STORE_NAME, 'readwrite');
      const store = transaction.objectStore(STORE_NAME);
      store.put(instance);
      transaction.oncomplete = () => resolve();
      transaction.onerror = () => reject(transaction.error);
    });
  };

export const getAllInstances = async (): Promise<HtmlInstance[]> => {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(STORE_NAME, 'readonly');
    const store = transaction.objectStore(STORE_NAME);
    const request = store.getAll();
    request.onsuccess = () => {
        const resultWithDates = request.result.map(r => ({...r, createdAt: new Date(r.createdAt)}));
        const sorted = resultWithDates.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
        resolve(sorted);
    };
    request.onerror = () => reject(request.error);
  });
};

export const getInstanceById = async (id: string): Promise<HtmlInstance | undefined> => {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(STORE_NAME, 'readonly');
    const store = transaction.objectStore(STORE_NAME);
    const request = store.get(id);
    request.onsuccess = () => resolve(request.result ? {...request.result, createdAt: new Date(request.result.createdAt)} : undefined);
    request.onerror = () => reject(request.error);
  });
};

export const deleteInstance = async (id: string): Promise<void> => {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(STORE_NAME, 'readwrite');
    const store = transaction.objectStore(STORE_NAME);
    store.delete(id);
    transaction.oncomplete = () => resolve();
    transaction.onerror = () => reject(transaction.error);
  });
};
