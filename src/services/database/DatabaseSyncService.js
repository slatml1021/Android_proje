import {firestoreService, mediaFirestoreService} from '../firebase/firestoreService';
import {TRANSACTION_TYPES} from '../../constants/transactionTypes';
import {
  SYNC_STATUS,
  clearUserData,
  deleteBudgetItemLocally,
  getAllBudgetItems,
  getBudgetItemById,
  getBudgetSettings,
  getPendingBudgetItems,
  initDatabase,
  upsertBudgetItem,
  upsertBudgetSettings,
  upsertUserMedia,
  getLocalStorageSummary,
  updateBudgetItemSyncStatus,
} from './sqliteDatabase';
import {generateId} from '../../utils/generateId';

const logSyncError = (operation, error, context = {}) => {
  console.error(`[DatabaseSyncService] ${operation} failed:`, error, context);
};

const adjustMonthlyBudgetForIncome = (userId, amountDelta) => {
  const delta = Number(amountDelta ?? 0);
  if (!delta) {
    return;
  }

  const {monthlyBudget} = getBudgetSettings(userId);
  const nextBudget = Math.max(0, Number(monthlyBudget ?? 0) + delta);
  upsertBudgetSettings(userId, nextBudget);
};

const syncIncomeBudgetAdjustment = (existingItem, updatedItem) => {
  const wasIncome = existingItem?.type === TRANSACTION_TYPES.INCOME;
  const isIncome = updatedItem?.type === TRANSACTION_TYPES.INCOME;

  if (wasIncome && isIncome) {
    return Number(updatedItem.amount) - Number(existingItem.amount);
  }
  if (wasIncome && !isIncome) {
    return -Number(existingItem.amount);
  }
  if (!wasIncome && isIncome) {
    return Number(updatedItem.amount);
  }

  return 0;
};

const persistUserMediaSnapshot = async (userId, {photoUri, location}) => {
  if (!photoUri && !location) {
    return;
  }

  const payload = {
    photoUri: photoUri ?? null,
    location: location ?? null,
    updatedAt: new Date().toISOString(),
  };

  try {
    upsertUserMedia(userId, payload);
    await mediaFirestoreService.saveUserMedia(userId, payload);
  } catch (error) {
    logSyncError('persistUserMediaSnapshot', error, {userId});
  }
};

const mapFirestoreToLocal = (userId, item) => ({
  id: item.id,
  userId,
  title: item.title ?? item.category ?? '',
  amount: Number(item.amount ?? 0),
  category: item.category ?? '',
  type: item.type ?? 'expense',
  date: item.date ?? item.updatedAt ?? new Date().toISOString(),
  note: item.note ?? item.description ?? '',
  description: item.description ?? item.note ?? '',
  photoUri: item.photoUri ?? null,
  location: item.location ?? null,
  isPaid: Boolean(item.isPaid),
  createdAt: item.createdAt ?? new Date().toISOString(),
  updatedAt: item.updatedAt ?? new Date().toISOString(),
  syncStatus: SYNC_STATUS.SYNCED,
});

const mapLocalToFirestore = item => ({
  title: item.title,
  amount: item.amount,
  category: item.category,
  type: item.type ?? 'expense',
  date: item.date,
  note: item.note ?? item.description ?? '',
  description: item.description ?? item.note ?? '',
  photoUri: item.photoUri ?? null,
  location: item.location ?? null,
  isPaid: Boolean(item.isPaid),
});

const DatabaseSyncService = {
  initialize() {
    try {
      initDatabase();
    } catch (error) {
      logSyncError('initialize', error);
      throw error;
    }
  },

  async syncFromFirestore(userId) {
    try {
      const remoteItems = await firestoreService.readAll(userId);

      remoteItems.forEach(item => {
        upsertBudgetItem(mapFirestoreToLocal(userId, item));
      });

      return getAllBudgetItems(userId);
    } catch (error) {
      logSyncError('syncFromFirestore', error, {userId});
      throw error;
    }
  },

  async pushPendingToFirestore(userId) {
    try {
      const pendingItems = getPendingBudgetItems(userId);

      for (const item of pendingItems) {
        try {
          if (item.syncStatus === SYNC_STATUS.DELETED) {
            const existsOnRemote = await firestoreService.readOne(userId, item.id);

            if (existsOnRemote) {
              await firestoreService.remove(userId, item.id);
            }

            deleteBudgetItemLocally(item.id);
            continue;
          }

          const payload = mapLocalToFirestore(item);
          const existsOnRemote = await firestoreService.readOne(userId, item.id);

          if (existsOnRemote) {
            await firestoreService.update(userId, item.id, payload);
          } else {
            await firestoreService.createWithId(userId, item.id, payload);
          }

          updateBudgetItemSyncStatus(item.id, SYNC_STATUS.SYNCED);
        } catch (error) {
          logSyncError('pushPendingToFirestore.item', error, {
            userId,
            itemId: item.id,
          });
        }
      }
    } catch (error) {
      logSyncError('pushPendingToFirestore', error, {userId});
      throw error;
    }
  },

  async fullSync(userId) {
    try {
      await this.pushPendingToFirestore(userId);
      return await this.syncFromFirestore(userId);
    } catch (error) {
      logSyncError('fullSync', error, {userId});
      return getAllBudgetItems(userId);
    }
  },

  async addBudgetData(userId, data) {
    const now = new Date().toISOString();
    const localItem = {
      id: generateId(),
      userId,
      title: data.title ?? data.category,
      amount: Number(data.amount ?? 0),
      category: data.category ?? '',
      type: data.type ?? 'expense',
      date: data.date ?? now,
      note: data.note ?? data.description ?? '',
      description: data.description ?? data.note ?? '',
      photoUri: data.photoUri ?? null,
      location: data.location ?? null,
      isPaid: false,
      createdAt: now,
      updatedAt: now,
      syncStatus: SYNC_STATUS.PENDING,
    };

    try {
      upsertBudgetItem(localItem);

      if (localItem.type === TRANSACTION_TYPES.INCOME) {
        adjustMonthlyBudgetForIncome(userId, localItem.amount);
      }

      await persistUserMediaSnapshot(userId, {
        photoUri: localItem.photoUri,
        location: localItem.location,
      });

      try {
        await firestoreService.createWithId(
          userId,
          localItem.id,
          mapLocalToFirestore(localItem),
        );
        updateBudgetItemSyncStatus(localItem.id, SYNC_STATUS.SYNCED);
        localItem.syncStatus = SYNC_STATUS.SYNCED;
      } catch (error) {
        logSyncError('addBudgetData.remoteSync', error, {
          userId,
          itemId: localItem.id,
        });
      }

      return localItem;
    } catch (error) {
      logSyncError('addBudgetData', error, {userId});
      throw error;
    }
  },

  async createItem(userId, data) {
    const now = new Date().toISOString();
    const localItem = {
      id: generateId(),
      userId,
      title: data.title,
      amount: Number(data.amount ?? 0),
      category: data.category ?? '',
      type: data.type ?? 'expense',
      date: data.date ?? now,
      note: data.note ?? '',
      isPaid: false,
      createdAt: now,
      updatedAt: now,
      syncStatus: SYNC_STATUS.PENDING,
    };

    try {
      upsertBudgetItem(localItem);

      if (localItem.type === TRANSACTION_TYPES.INCOME) {
        adjustMonthlyBudgetForIncome(userId, localItem.amount);
      }

      try {
        await firestoreService.createWithId(
          userId,
          localItem.id,
          mapLocalToFirestore(localItem),
        );
        updateBudgetItemSyncStatus(localItem.id, SYNC_STATUS.SYNCED);
        localItem.syncStatus = SYNC_STATUS.SYNCED;
      } catch (error) {
        logSyncError('createItem.remoteSync', error, {
          userId,
          itemId: localItem.id,
        });
      }

      return localItem;
    } catch (error) {
      logSyncError('createItem', error, {userId});
      throw error;
    }
  },

  async readItems(userId) {
    try {
      const localItems = getAllBudgetItems(userId);

      if (localItems.length > 0) {
        return localItems;
      }

      try {
        return await this.syncFromFirestore(userId);
      } catch (error) {
        logSyncError('readItems.remoteFallback', error, {userId});
        return localItems;
      }
    } catch (error) {
      logSyncError('readItems', error, {userId});
      throw error;
    }
  },

  getLocalSummary(userId) {
    return getLocalStorageSummary(userId);
  },

  async readItem(userId, itemId) {
    try {
      const localItem = getBudgetItemById(userId, itemId);

      if (localItem) {
        return localItem;
      }

      const remoteItem = await firestoreService.readOne(userId, itemId);

      if (!remoteItem) {
        return null;
      }

      const mappedItem = mapFirestoreToLocal(userId, remoteItem);
      upsertBudgetItem(mappedItem);
      return mappedItem;
    } catch (error) {
      logSyncError('readItem', error, {userId, itemId});
      throw error;
    }
  },

  async updateItem(userId, itemId, data) {
    try {
      const existingItem = getBudgetItemById(userId, itemId);

      if (!existingItem) {
        throw new Error('Güncellenecek kayıt bulunamadı.');
      }

      const updatedItem = {
        ...existingItem,
        ...data,
        amount: Number(data.amount ?? existingItem.amount),
        updatedAt: new Date().toISOString(),
        syncStatus: SYNC_STATUS.PENDING,
      };

      upsertBudgetItem(updatedItem);

      const incomeBudgetDelta = syncIncomeBudgetAdjustment(existingItem, updatedItem);
      if (incomeBudgetDelta) {
        adjustMonthlyBudgetForIncome(userId, incomeBudgetDelta);
      }

      await persistUserMediaSnapshot(userId, {
        photoUri: updatedItem.photoUri,
        location: updatedItem.location,
      });

      try {
        await firestoreService.update(
          userId,
          itemId,
          mapLocalToFirestore(updatedItem),
        );
        updateBudgetItemSyncStatus(itemId, SYNC_STATUS.SYNCED);
        updatedItem.syncStatus = SYNC_STATUS.SYNCED;
      } catch (error) {
        logSyncError('updateItem.remoteSync', error, {userId, itemId});
      }

      return updatedItem;
    } catch (error) {
      logSyncError('updateItem', error, {userId, itemId});
      throw error;
    }
  },

  async deleteItem(userId, itemId) {
    try {
      const existingItem = getBudgetItemById(userId, itemId);

      if (!existingItem) {
        throw new Error('Silinecek kayıt bulunamadı.');
      }

      if (existingItem.type === TRANSACTION_TYPES.INCOME) {
        adjustMonthlyBudgetForIncome(userId, -Number(existingItem.amount));
      }

      try {
        await firestoreService.remove(userId, itemId);
        deleteBudgetItemLocally(itemId);
      } catch (error) {
        logSyncError('deleteItem.remoteSync', error, {userId, itemId});

        upsertBudgetItem({
          ...existingItem,
          syncStatus: SYNC_STATUS.DELETED,
          updatedAt: new Date().toISOString(),
        });
      }

      return itemId;
    } catch (error) {
      logSyncError('deleteItem', error, {userId, itemId});
      throw error;
    }
  },

  async deleteBudgetData(userId, itemId) {
    return this.deleteItem(userId, itemId);
  },

  saveBudgetSettings(userId, monthlyBudget) {
    try {
      upsertBudgetSettings(userId, monthlyBudget);
      return {userId, monthlyBudget};
    } catch (error) {
      logSyncError('saveBudgetSettings', error, {userId, monthlyBudget});
      throw error;
    }
  },

  clearLocalUserData(userId) {
    try {
      clearUserData(userId);
    } catch (error) {
      logSyncError('clearLocalUserData', error, {userId});
      throw error;
    }
  },

  async markItemAsPaid(userId, itemId) {
    try {
      const existingItem = getBudgetItemById(userId, itemId);

      if (!existingItem) {
        throw new Error('Ödeme kaydı bulunamadı.');
      }

      const updatedItem = {
        ...existingItem,
        isPaid: true,
        updatedAt: new Date().toISOString(),
        syncStatus: SYNC_STATUS.PENDING,
      };

      upsertBudgetItem(updatedItem);

      try {
        await firestoreService.update(
          userId,
          itemId,
          mapLocalToFirestore(updatedItem),
        );
        updateBudgetItemSyncStatus(itemId, SYNC_STATUS.SYNCED);
        updatedItem.syncStatus = SYNC_STATUS.SYNCED;
      } catch (error) {
        logSyncError('markItemAsPaid.remoteSync', error, {userId, itemId});
      }

      return updatedItem;
    } catch (error) {
      logSyncError('markItemAsPaid', error, {userId, itemId});
      throw error;
    }
  },
};

export default DatabaseSyncService;
