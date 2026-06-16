import {
  plannedPaymentFirestoreService,
  subscriptionFirestoreService,
} from '../firebase/firestoreService';
import {
  SYNC_STATUS,
  deletePlannedPaymentLocally,
  deleteSubscriptionLocally,
  getAllPlannedPayments,
  getAllSubscriptions,
  getPlannedPaymentById,
  getSubscriptionById,
  upsertPlannedPayment,
  upsertSubscription,
} from './sqliteDatabase';
import {generateId} from '../../utils/generateId';

const logError = (operation, error, context = {}) => {
  console.error(`[SyncService] ${operation} failed:`, error, context);
};

const syncCollection = async ({
  userId,
  firestoreService,
  getAllLocal,
  upsertLocal,
  mapRemoteToLocal,
  mapLocalToRemote,
}) => {
  try {
    const remoteItems = await firestoreService.readAll(userId);
    remoteItems.forEach(item => upsertLocal(mapRemoteToLocal(userId, item)));
    return getAllLocal(userId);
  } catch (error) {
    logError('syncCollection', error, {userId});
    return getAllLocal(userId);
  }
};

export const plannedPaymentService = {
  async readAll(userId) {
    const local = getAllPlannedPayments(userId);
    if (local.length > 0) {
      return local;
    }
    return syncCollection({
      userId,
      firestoreService: plannedPaymentFirestoreService,
      getAllLocal: getAllPlannedPayments,
      upsertLocal: upsertPlannedPayment,
      mapRemoteToLocal: (uid, item) => ({
        id: item.id,
        userId: uid,
        title: item.title ?? '',
        amount: Number(item.amount ?? 0),
        dueDate: item.dueDate ?? '',
        isPaid: Boolean(item.isPaid),
        createdAt: item.createdAt ?? new Date().toISOString(),
        updatedAt: item.updatedAt ?? new Date().toISOString(),
        syncStatus: SYNC_STATUS.SYNCED,
      }),
      mapLocalToRemote: item => ({
        title: item.title,
        amount: item.amount,
        dueDate: item.dueDate,
        isPaid: Boolean(item.isPaid),
      }),
    });
  },

  async create(userId, data) {
    const now = new Date().toISOString();
    const item = {
      id: generateId(),
      userId,
      title: data.title,
      amount: Number(data.amount),
      dueDate: data.dueDate,
      isPaid: Boolean(data.isPaid),
      createdAt: now,
      updatedAt: now,
      syncStatus: SYNC_STATUS.PENDING,
    };

    upsertPlannedPayment(item);

    try {
      await plannedPaymentFirestoreService.createWithId(userId, item.id, {
        title: item.title,
        amount: item.amount,
        dueDate: item.dueDate,
        isPaid: item.isPaid,
      });
      item.syncStatus = SYNC_STATUS.SYNCED;
      upsertPlannedPayment(item);
    } catch (error) {
      logError('plannedPayment.create', error, {userId});
    }

    return item;
  },

  async update(userId, id, data) {
    const existing = getPlannedPaymentById(userId, id);
    if (!existing) {
      throw new Error('Planned payment not found');
    }

    const updated = {
      ...existing,
      ...data,
      amount: Number(data.amount ?? existing.amount),
      updatedAt: new Date().toISOString(),
      syncStatus: SYNC_STATUS.PENDING,
    };

    upsertPlannedPayment(updated);

    try {
      await plannedPaymentFirestoreService.update(userId, id, {
        title: updated.title,
        amount: updated.amount,
        dueDate: updated.dueDate,
        isPaid: updated.isPaid,
      });
      updated.syncStatus = SYNC_STATUS.SYNCED;
      upsertPlannedPayment(updated);
    } catch (error) {
      logError('plannedPayment.update', error, {userId, id});
    }

    return updated;
  },

  async remove(userId, id) {
    try {
      await plannedPaymentFirestoreService.remove(userId, id);
      deletePlannedPaymentLocally(id);
    } catch (error) {
      logError('plannedPayment.remove', error, {userId, id});
      const existing = getPlannedPaymentById(userId, id);
      if (existing) {
        upsertPlannedPayment({
          ...existing,
          syncStatus: SYNC_STATUS.DELETED,
          updatedAt: new Date().toISOString(),
        });
      }
    }
    return id;
  },
};

export const subscriptionService = {
  async readAll(userId) {
    const local = getAllSubscriptions(userId);
    if (local.length > 0) {
      return local;
    }
    return syncCollection({
      userId,
      firestoreService: subscriptionFirestoreService,
      getAllLocal: getAllSubscriptions,
      upsertLocal: upsertSubscription,
      mapRemoteToLocal: (uid, item) => ({
        id: item.id,
        userId: uid,
        name: item.name ?? '',
        price: Number(item.price ?? 0),
        renewalDate: item.renewalDate ?? '',
        isActive: Boolean(item.isActive),
        createdAt: item.createdAt ?? new Date().toISOString(),
        updatedAt: item.updatedAt ?? new Date().toISOString(),
        syncStatus: SYNC_STATUS.SYNCED,
      }),
      mapLocalToRemote: item => ({
        name: item.name,
        price: item.price,
        renewalDate: item.renewalDate,
        isActive: Boolean(item.isActive),
      }),
    });
  },

  async create(userId, data) {
    const now = new Date().toISOString();
    const item = {
      id: generateId(),
      userId,
      name: data.name,
      price: Number(data.price),
      renewalDate: data.renewalDate,
      isActive: data.isActive !== false,
      createdAt: now,
      updatedAt: now,
      syncStatus: SYNC_STATUS.PENDING,
    };

    upsertSubscription(item);

    try {
      await subscriptionFirestoreService.createWithId(userId, item.id, {
        name: item.name,
        price: item.price,
        renewalDate: item.renewalDate,
        isActive: item.isActive,
      });
      item.syncStatus = SYNC_STATUS.SYNCED;
      upsertSubscription(item);
    } catch (error) {
      logError('subscription.create', error, {userId});
    }

    return item;
  },

  async update(userId, id, data) {
    const existing = getSubscriptionById(userId, id);
    if (!existing) {
      throw new Error('Subscription not found');
    }

    const updated = {
      ...existing,
      ...data,
      price: Number(data.price ?? existing.price),
      updatedAt: new Date().toISOString(),
      syncStatus: SYNC_STATUS.PENDING,
    };

    upsertSubscription(updated);

    try {
      await subscriptionFirestoreService.update(userId, id, {
        name: updated.name,
        price: updated.price,
        renewalDate: updated.renewalDate,
        isActive: updated.isActive,
      });
      updated.syncStatus = SYNC_STATUS.SYNCED;
      upsertSubscription(updated);
    } catch (error) {
      logError('subscription.update', error, {userId, id});
    }

    return updated;
  },

  async remove(userId, id) {
    try {
      await subscriptionFirestoreService.remove(userId, id);
      deleteSubscriptionLocally(id);
    } catch (error) {
      logError('subscription.remove', error, {userId, id});
      const existing = getSubscriptionById(userId, id);
      if (existing) {
        upsertSubscription({
          ...existing,
          syncStatus: SYNC_STATUS.DELETED,
          updatedAt: new Date().toISOString(),
        });
      }
    }
    return id;
  },
};
