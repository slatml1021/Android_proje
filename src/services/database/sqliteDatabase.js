import * as SQLite from 'expo-sqlite';

const DB_NAME = 'budget.db';

let database = null;

const openDb = () => {
  if (!database) {
    database = SQLite.openDatabaseSync(DB_NAME);
  }

  return database;
};

const execSql = sql => {
  openDb().execSync(sql);
};

const runSql = (sql, params = []) => {
  openDb().runSync(sql, params);
};

const allRows = (sql, params = []) => openDb().getAllSync(sql, params);

const firstRow = (sql, params = []) => openDb().getFirstSync(sql, params);

export const SYNC_STATUS = {
  SYNCED: 'synced',
  PENDING: 'pending',
  DELETED: 'deleted',
};

export const initDatabase = () => {
  const db = openDb();

  execSql(`
    CREATE TABLE IF NOT EXISTS budget_items (
      id TEXT PRIMARY KEY NOT NULL,
      user_id TEXT NOT NULL,
      title TEXT NOT NULL,
      amount REAL NOT NULL DEFAULT 0,
      category TEXT,
      date TEXT,
      note TEXT,
      created_at TEXT,
      updated_at TEXT,
      sync_status TEXT DEFAULT 'pending'
    )
  `);

  execSql(`
    CREATE TABLE IF NOT EXISTS budget_settings (
      user_id TEXT PRIMARY KEY NOT NULL,
      monthly_budget REAL DEFAULT 0,
      updated_at TEXT
    )
  `);

  execSql(`
    CREATE TABLE IF NOT EXISTS planned_expenses (
      id TEXT PRIMARY KEY NOT NULL,
      user_id TEXT NOT NULL,
      title TEXT NOT NULL,
      target_amount REAL NOT NULL DEFAULT 0,
      saved_amount REAL NOT NULL DEFAULT 0,
      note TEXT,
      deadline TEXT,
      created_at TEXT,
      updated_at TEXT
    )
  `);

  execSql(`
    CREATE TABLE IF NOT EXISTS subscriptions (
      id TEXT PRIMARY KEY NOT NULL,
      user_id TEXT NOT NULL,
      name TEXT NOT NULL,
      price REAL NOT NULL DEFAULT 0,
      renewal_date TEXT,
      is_active INTEGER NOT NULL DEFAULT 1,
      created_at TEXT,
      updated_at TEXT,
      sync_status TEXT DEFAULT 'pending'
    )
  `);

  execSql(`
    CREATE TABLE IF NOT EXISTS planned_payments (
      id TEXT PRIMARY KEY NOT NULL,
      user_id TEXT NOT NULL,
      title TEXT NOT NULL,
      amount REAL NOT NULL DEFAULT 0,
      due_date TEXT,
      is_paid INTEGER NOT NULL DEFAULT 0,
      created_at TEXT,
      updated_at TEXT,
      sync_status TEXT DEFAULT 'pending'
    )
  `);

  execSql(`
    CREATE TABLE IF NOT EXISTS user_media (
      user_id TEXT PRIMARY KEY NOT NULL,
      photo_uri TEXT,
      location_lat REAL,
      location_lng REAL,
      location_label TEXT,
      updated_at TEXT
    )
  `);

  migrateBudgetItemsTable();

  return openDb();
};

const migrateBudgetItemsTable = () => {
  const columnNames = allRows('PRAGMA table_info(budget_items)').map(
    column => column.name,
  );

  if (!columnNames.includes('type')) {
    execSql(`ALTER TABLE budget_items ADD COLUMN type TEXT NOT NULL DEFAULT 'expense'`);
  }

  if (!columnNames.includes('is_paid')) {
    execSql(`ALTER TABLE budget_items ADD COLUMN is_paid INTEGER NOT NULL DEFAULT 0`);
  }

  if (!columnNames.includes('description')) {
    execSql(`ALTER TABLE budget_items ADD COLUMN description TEXT DEFAULT ''`);
  }

  if (!columnNames.includes('photo_uri')) {
    execSql(`ALTER TABLE budget_items ADD COLUMN photo_uri TEXT`);
  }

  if (!columnNames.includes('location_lat')) {
    execSql(`ALTER TABLE budget_items ADD COLUMN location_lat REAL`);
    execSql(`ALTER TABLE budget_items ADD COLUMN location_lng REAL`);
    execSql(`ALTER TABLE budget_items ADD COLUMN location_label TEXT`);
  }
};

export const getDatabase = () => {
  if (!database) {
    initDatabase();
  }

  return database;
};

const mapRowToItem = row => ({
  id: row.id,
  userId: row.user_id,
  title: row.title,
  amount: row.amount,
  category: row.category,
  type: row.type ?? 'expense',
  date: row.date,
  note: row.note ?? row.description ?? '',
  description: row.description ?? row.note ?? '',
  photoUri: row.photo_uri ?? null,
  location: row.location_lat
    ? {
        latitude: row.location_lat,
        longitude: row.location_lng,
        label: row.location_label ?? '',
      }
    : null,
  isPaid: Boolean(row.is_paid),
  createdAt: row.created_at,
  updatedAt: row.updated_at,
  syncStatus: row.sync_status,
});

export const upsertBudgetItem = item => {
  const location = item.location ?? null;

  runSql(
    `INSERT OR REPLACE INTO budget_items
      (id, user_id, title, amount, category, type, date, note, description, photo_uri,
       location_lat, location_lng, location_label, is_paid, created_at, updated_at, sync_status)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      item.id,
      item.userId,
      item.title,
      item.amount,
      item.category ?? '',
      item.type ?? 'expense',
      item.date ?? '',
      item.note ?? item.description ?? '',
      item.description ?? item.note ?? '',
      item.photoUri ?? null,
      location?.latitude ?? null,
      location?.longitude ?? null,
      location?.label ?? null,
      item.isPaid ? 1 : 0,
      item.createdAt,
      item.updatedAt,
      item.syncStatus ?? SYNC_STATUS.PENDING,
    ],
  );
};

export const getAllBudgetItems = userId =>
  allRows(
    `SELECT * FROM budget_items
     WHERE user_id = ? AND sync_status != ?
     ORDER BY updated_at DESC`,
    [userId, SYNC_STATUS.DELETED],
  ).map(mapRowToItem);

export const getPendingBudgetItems = userId =>
  allRows(
    `SELECT * FROM budget_items
     WHERE user_id = ? AND sync_status IN (?, ?)
     ORDER BY updated_at ASC`,
    [userId, SYNC_STATUS.PENDING, SYNC_STATUS.DELETED],
  ).map(mapRowToItem);

export const getBudgetItemById = (userId, itemId) => {
  const row = firstRow(
    'SELECT * FROM budget_items WHERE user_id = ? AND id = ? LIMIT 1',
    [userId, itemId],
  );
  return row ? mapRowToItem(row) : null;
};

export const deleteBudgetItemLocally = itemId => {
  runSql('DELETE FROM budget_items WHERE id = ?', [itemId]);
};

export const markBudgetItemAsDeleted = (userId, itemId) => {
  const now = new Date().toISOString();

  runSql(
    `UPDATE budget_items
     SET sync_status = ?, updated_at = ?
     WHERE user_id = ? AND id = ?`,
    [SYNC_STATUS.DELETED, now, userId, itemId],
  );
};

export const updateBudgetItemSyncStatus = (itemId, syncStatus) => {
  runSql('UPDATE budget_items SET sync_status = ? WHERE id = ?', [syncStatus, itemId]);
};

export const upsertBudgetSettings = (userId, monthlyBudget) => {
  const now = new Date().toISOString();

  runSql(
    `INSERT OR REPLACE INTO budget_settings (user_id, monthly_budget, updated_at)
     VALUES (?, ?, ?)`,
    [userId, monthlyBudget, now],
  );
};

export const getBudgetSettings = userId => {
  const row = firstRow('SELECT * FROM budget_settings WHERE user_id = ? LIMIT 1', [
    userId,
  ]);

  if (!row) {
    return {userId, monthlyBudget: 0, updatedAt: null};
  }

  return {
    userId: row.user_id,
    monthlyBudget: row.monthly_budget,
    updatedAt: row.updated_at,
  };
};

export const getUpcomingBudgetItems = (userId, lookaheadDays = 30) => {
  const items = getAllBudgetItems(userId);

  return items
    .filter(item => {
      if (item.type === 'income' || item.isPaid) {
        return false;
      }

      const itemDate = item.date?.match(/^(\d{4})-(\d{2})-(\d{2})/);
      if (!itemDate) {
        return false;
      }

      const today = new Date();
      today.setHours(0, 0, 0, 0);

      const dueDate = new Date(
        Number(itemDate[1]),
        Number(itemDate[2]) - 1,
        Number(itemDate[3]),
      );

      const maxDate = new Date(today);
      maxDate.setDate(maxDate.getDate() + lookaheadDays);

      return dueDate <= maxDate;
    })
    .sort((first, second) => {
      const firstDate = first.date ?? '';
      const secondDate = second.date ?? '';
      return firstDate.localeCompare(secondDate);
    });
};

export const clearUserData = userId => {
  runSql('DELETE FROM budget_items WHERE user_id = ?', [userId]);
  runSql('DELETE FROM budget_settings WHERE user_id = ?', [userId]);
  runSql('DELETE FROM planned_expenses WHERE user_id = ?', [userId]);
  runSql('DELETE FROM planned_payments WHERE user_id = ?', [userId]);
  runSql('DELETE FROM subscriptions WHERE user_id = ?', [userId]);
  runSql('DELETE FROM user_media WHERE user_id = ?', [userId]);
};

const mapPlannedExpenseRow = row => ({
  id: row.id,
  userId: row.user_id,
  title: row.title,
  targetAmount: row.target_amount,
  savedAmount: row.saved_amount,
  note: row.note ?? '',
  deadline: row.deadline ?? '',
  createdAt: row.created_at,
  updatedAt: row.updated_at,
});

export const insertPlannedExpense = item => {
  runSql(
    `INSERT INTO planned_expenses
      (id, user_id, title, target_amount, saved_amount, note, deadline, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      item.id,
      item.userId,
      item.title,
      item.targetAmount,
      item.savedAmount ?? 0,
      item.note ?? '',
      item.deadline ?? '',
      item.createdAt,
      item.updatedAt,
    ],
  );
};

export const getAllPlannedExpenses = userId =>
  allRows(
    `SELECT * FROM planned_expenses
     WHERE user_id = ?
     ORDER BY updated_at DESC`,
    [userId],
  ).map(mapPlannedExpenseRow);

export const updatePlannedExpenseSavedAmount = (userId, id, savedAmount) => {
  const now = new Date().toISOString();

  runSql(
    `UPDATE planned_expenses
     SET saved_amount = ?, updated_at = ?
     WHERE user_id = ? AND id = ?`,
    [savedAmount, now, userId, id],
  );

  const row = firstRow(
    'SELECT * FROM planned_expenses WHERE user_id = ? AND id = ? LIMIT 1',
    [userId, id],
  );
  return row ? mapPlannedExpenseRow(row) : null;
};

export const deletePlannedExpense = (userId, id) => {
  runSql('DELETE FROM planned_expenses WHERE user_id = ? AND id = ?', [userId, id]);
};

const mapPlannedPaymentRow = row => ({
  id: row.id,
  userId: row.user_id,
  title: row.title,
  amount: row.amount,
  dueDate: row.due_date,
  isPaid: Boolean(row.is_paid),
  createdAt: row.created_at,
  updatedAt: row.updated_at,
  syncStatus: row.sync_status,
});

export const upsertPlannedPayment = item => {
  runSql(
    `INSERT OR REPLACE INTO planned_payments
      (id, user_id, title, amount, due_date, is_paid, created_at, updated_at, sync_status)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      item.id,
      item.userId,
      item.title,
      item.amount,
      item.dueDate ?? '',
      item.isPaid ? 1 : 0,
      item.createdAt,
      item.updatedAt,
      item.syncStatus ?? SYNC_STATUS.PENDING,
    ],
  );
};

export const getAllPlannedPayments = userId =>
  allRows(
    `SELECT * FROM planned_payments WHERE user_id = ? AND sync_status != ?
     ORDER BY due_date ASC`,
    [userId, SYNC_STATUS.DELETED],
  ).map(mapPlannedPaymentRow);

export const getPlannedPaymentById = (userId, id) => {
  const row = firstRow(
    'SELECT * FROM planned_payments WHERE user_id = ? AND id = ? LIMIT 1',
    [userId, id],
  );
  return row ? mapPlannedPaymentRow(row) : null;
};

export const deletePlannedPaymentLocally = id => {
  runSql('DELETE FROM planned_payments WHERE id = ?', [id]);
};

const mapSubscriptionRow = row => ({
  id: row.id,
  userId: row.user_id,
  name: row.name,
  price: row.price,
  renewalDate: row.renewal_date,
  isActive: Boolean(row.is_active),
  createdAt: row.created_at,
  updatedAt: row.updated_at,
  syncStatus: row.sync_status,
});

export const upsertSubscription = item => {
  runSql(
    `INSERT OR REPLACE INTO subscriptions
      (id, user_id, name, price, renewal_date, is_active, created_at, updated_at, sync_status)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      item.id,
      item.userId,
      item.name,
      item.price,
      item.renewalDate ?? '',
      item.isActive ? 1 : 0,
      item.createdAt,
      item.updatedAt,
      item.syncStatus ?? SYNC_STATUS.PENDING,
    ],
  );
};

export const getAllSubscriptions = userId =>
  allRows(
    `SELECT * FROM subscriptions WHERE user_id = ? AND sync_status != ?
     ORDER BY renewal_date ASC`,
    [userId, SYNC_STATUS.DELETED],
  ).map(mapSubscriptionRow);

export const getSubscriptionById = (userId, id) => {
  const row = firstRow(
    'SELECT * FROM subscriptions WHERE user_id = ? AND id = ? LIMIT 1',
    [userId, id],
  );
  return row ? mapSubscriptionRow(row) : null;
};

export const deleteSubscriptionLocally = id => {
  runSql('DELETE FROM subscriptions WHERE id = ?', [id]);
};

export const upsertUserMedia = (userId, media) => {
  const now = new Date().toISOString();
  const location = media.location ?? null;

  runSql(
    `INSERT OR REPLACE INTO user_media
      (user_id, photo_uri, location_lat, location_lng, location_label, updated_at)
     VALUES (?, ?, ?, ?, ?, ?)`,
    [
      userId,
      media.photoUri ?? null,
      location?.latitude ?? null,
      location?.longitude ?? null,
      location?.label ?? null,
      now,
    ],
  );
};

export const getUserMedia = userId => {
  const row = firstRow('SELECT * FROM user_media WHERE user_id = ? LIMIT 1', [userId]);

  if (!row) {
    return null;
  }

  return {
    userId: row.user_id,
    photoUri: row.photo_uri,
    location: row.location_lat
      ? {
          latitude: row.location_lat,
          longitude: row.location_lng,
          label: row.location_label ?? '',
        }
      : null,
    updatedAt: row.updated_at,
  };
};

export const getLocalStorageSummary = userId => {
  const expenses = getAllBudgetItems(userId);
  const pending = getPendingBudgetItems(userId);
  const payments = getAllPlannedPayments(userId);
  const subscriptions = getAllSubscriptions(userId);
  const media = getUserMedia(userId);

  return {
    expenseCount: expenses.length,
    pendingCount: pending.length,
    paymentCount: payments.length,
    subscriptionCount: subscriptions.length,
    hasMedia: Boolean(media?.photoUri || media?.location),
    mediaUpdatedAt: media?.updatedAt ?? null,
  };
};
