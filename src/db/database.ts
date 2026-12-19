import { openDB, type DBSchema, type IDBPDatabase } from 'idb';
import type {
  AppSettings,
  AttachmentRecord,
  CaseRecord,
  GeneratedDocument,
  Person,
  ReminderRecord,
  Vehicle,
} from '../types';
import { createDefaultSettings } from '../utils/defaults';

interface ZeroMultasDB extends DBSchema {
  people: {
    key: string;
    value: Person;
    indexes: { 'by-updated': string };
  };
  vehicles: {
    key: string;
    value: Vehicle;
    indexes: { 'by-plate': string };
  };
  cases: {
    key: string;
    value: CaseRecord;
    indexes: { 'by-updated': string; 'by-status': string };
  };
  documents: {
    key: string;
    value: GeneratedDocument;
    indexes: { 'by-case': string };
  };
  attachments: {
    key: string;
    value: AttachmentRecord;
    indexes: { 'by-case': string };
  };
  reminders: {
    key: string;
    value: ReminderRecord;
    indexes: { 'by-date': string };
  };
  settings: {
    key: string;
    value: AppSettings;
  };
}

const DB_NAME = 'protocolo-zero-multas-db';
const DB_VERSION = 1;

let dbPromise: Promise<IDBPDatabase<ZeroMultasDB>> | null = null;

export function getDB(): Promise<IDBPDatabase<ZeroMultasDB>> {
  if (!dbPromise) {
    dbPromise = openDB<ZeroMultasDB>(DB_NAME, DB_VERSION, {
      upgrade(db) {
        if (!db.objectStoreNames.contains('people')) {
          const store = db.createObjectStore('people', { keyPath: 'id' });
          store.createIndex('by-updated', 'updatedAt');
        }
        if (!db.objectStoreNames.contains('vehicles')) {
          const store = db.createObjectStore('vehicles', { keyPath: 'id' });
          store.createIndex('by-plate', 'plate');
        }
        if (!db.objectStoreNames.contains('cases')) {
          const store = db.createObjectStore('cases', { keyPath: 'id' });
          store.createIndex('by-updated', 'updatedAt');
          store.createIndex('by-status', 'status');
        }
        if (!db.objectStoreNames.contains('documents')) {
          const store = db.createObjectStore('documents', { keyPath: 'id' });
          store.createIndex('by-case', 'caseId');
        }
        if (!db.objectStoreNames.contains('attachments')) {
          const store = db.createObjectStore('attachments', { keyPath: 'id' });
          store.createIndex('by-case', 'caseId');
        }
        if (!db.objectStoreNames.contains('reminders')) {
          const store = db.createObjectStore('reminders', { keyPath: 'id' });
          store.createIndex('by-date', 'date');
        }
        if (!db.objectStoreNames.contains('settings')) {
          db.createObjectStore('settings', { keyPath: 'id' });
        }
      },
    });
  }
  return dbPromise;
}

export interface FullBackupPayload {
  people: Person[];
  vehicles: Vehicle[];
  cases: CaseRecord[];
  documents: GeneratedDocument[];
  attachments: AttachmentRecord[];
  reminders: ReminderRecord[];
  settings: AppSettings;
}

export const dbService = {
  // People
  async listPeople(): Promise<Person[]> {
    const db = await getDB();
    const all = await db.getAll('people');
    return all.sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
  },
  async savePerson(person: Person): Promise<void> {
    const db = await getDB();
    await db.put('people', person);
  },
  async deletePerson(id: string): Promise<void> {
    const db = await getDB();
    await db.delete('people', id);
  },

  // Vehicles
  async listVehicles(): Promise<Vehicle[]> {
    const db = await getDB();
    const all = await db.getAll('vehicles');
    return all.sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
  },
  async saveVehicle(vehicle: Vehicle): Promise<void> {
    const db = await getDB();
    await db.put('vehicles', vehicle);
  },
  async deleteVehicle(id: string): Promise<void> {
    const db = await getDB();
    await db.delete('vehicles', id);
  },

  // Cases
  async listCases(): Promise<CaseRecord[]> {
    const db = await getDB();
    const all = await db.getAll('cases');
    return all.sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
  },
  async getCase(id: string): Promise<CaseRecord | undefined> {
    const db = await getDB();
    return db.get('cases', id);
  },
  async saveCase(record: CaseRecord): Promise<void> {
    const db = await getDB();
    await db.put('cases', record);
  },
  async deleteCase(id: string): Promise<void> {
    const db = await getDB();
    const tx = db.transaction(['cases', 'documents', 'attachments', 'reminders'], 'readwrite');
    await tx.objectStore('cases').delete(id);
    const docs = await tx.objectStore('documents').index('by-case').getAllKeys(id);
    for (const k of docs) await tx.objectStore('documents').delete(k);
    const atts = await tx.objectStore('attachments').index('by-case').getAllKeys(id);
    for (const k of atts) await tx.objectStore('attachments').delete(k);
    const rems = await tx.objectStore('reminders').getAll();
    for (const r of rems) {
      if (r.caseId === id) await tx.objectStore('reminders').delete(r.id);
    }
    await tx.done;
  },

  // Documents
  async listDocumentsByCase(caseId: string): Promise<GeneratedDocument[]> {
    const db = await getDB();
    const docs = await db.getAllFromIndex('documents', 'by-case', caseId);
    return docs.sort((a, b) => b.version - a.version);
  },
  async listAllDocuments(): Promise<GeneratedDocument[]> {
    const db = await getDB();
    return db.getAll('documents');
  },
  async saveDocument(doc: GeneratedDocument): Promise<void> {
    const db = await getDB();
    await db.put('documents', doc);
  },
  async deleteDocument(id: string): Promise<void> {
    const db = await getDB();
    await db.delete('documents', id);
  },

  // Attachments
  async listAttachmentsByCase(caseId: string): Promise<AttachmentRecord[]> {
    const db = await getDB();
    const atts = await db.getAllFromIndex('attachments', 'by-case', caseId);
    return atts.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  },
  async saveAttachment(att: AttachmentRecord): Promise<void> {
    const db = await getDB();
    await db.put('attachments', att);
  },
  async deleteAttachment(id: string): Promise<void> {
    const db = await getDB();
    await db.delete('attachments', id);
  },

  // Reminders
  async listReminders(): Promise<ReminderRecord[]> {
    const db = await getDB();
    const list = await db.getAll('reminders');
    return list.sort((a, b) => a.date.localeCompare(b.date));
  },
  async saveReminder(reminder: ReminderRecord): Promise<void> {
    const db = await getDB();
    await db.put('reminders', reminder);
  },
  async deleteReminder(id: string): Promise<void> {
    const db = await getDB();
    await db.delete('reminders', id);
  },

  // Settings
  async getSettings(): Promise<AppSettings> {
    const db = await getDB();
    const found = await db.get('settings', 'default');
    if (found) {
      // Ensure official support email is always preserved
      return {
        ...createDefaultSettings(),
        ...found,
        supportEmail: 'app-suporteonline@hotmail.com',
      };
    }
    const defaults = createDefaultSettings();
    await db.put('settings', defaults);
    return defaults;
  },
  async saveSettings(settings: AppSettings): Promise<void> {
    const db = await getDB();
    await db.put('settings', {
      ...settings,
      id: 'default',
      supportEmail: 'app-suporteonline@hotmail.com',
    });
  },

  // Full backup & wipe
  async exportAll(): Promise<FullBackupPayload> {
    const db = await getDB();
    const [people, vehicles, cases, documents, attachments, reminders, settings] = await Promise.all([
      db.getAll('people'),
      db.getAll('vehicles'),
      db.getAll('cases'),
      db.getAll('documents'),
      db.getAll('attachments'),
      db.getAll('reminders'),
      this.getSettings(),
    ]);
    return { people, vehicles, cases, documents, attachments, reminders, settings };
  },

  async importAll(payload: Partial<FullBackupPayload>): Promise<void> {
    const db = await getDB();
    const tx = db.transaction(
      ['people', 'vehicles', 'cases', 'documents', 'attachments', 'reminders', 'settings'],
      'readwrite'
    );
    if (Array.isArray(payload.people)) {
      for (const item of payload.people) await tx.objectStore('people').put(item);
    }
    if (Array.isArray(payload.vehicles)) {
      for (const item of payload.vehicles) await tx.objectStore('vehicles').put(item);
    }
    if (Array.isArray(payload.cases)) {
      for (const item of payload.cases) await tx.objectStore('cases').put(item);
    }
    if (Array.isArray(payload.documents)) {
      for (const item of payload.documents) await tx.objectStore('documents').put(item);
    }
    if (Array.isArray(payload.attachments)) {
      for (const item of payload.attachments) await tx.objectStore('attachments').put(item);
    }
    if (Array.isArray(payload.reminders)) {
      for (const item of payload.reminders) await tx.objectStore('reminders').put(item);
    }
    if (payload.settings) {
      await tx.objectStore('settings').put({
        ...createDefaultSettings(),
        ...payload.settings,
        id: 'default',
        supportEmail: 'app-suporteonline@hotmail.com',
      });
    }
    await tx.done;
  },

  async clearAllData(): Promise<void> {
    const db = await getDB();
    const tx = db.transaction(
      ['people', 'vehicles', 'cases', 'documents', 'attachments', 'reminders', 'settings'],
      'readwrite'
    );
    await Promise.all([
      tx.objectStore('people').clear(),
      tx.objectStore('vehicles').clear(),
      tx.objectStore('cases').clear(),
      tx.objectStore('documents').clear(),
      tx.objectStore('attachments').clear(),
      tx.objectStore('reminders').clear(),
      tx.objectStore('settings').clear(),
    ]);
    await tx.done;
  },
};
