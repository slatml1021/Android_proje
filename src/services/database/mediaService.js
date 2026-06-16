import {mediaFirestoreService} from '../firebase/firestoreService';
import {getUserMedia, upsertUserMedia} from './sqliteDatabase';

const logError = (operation, error, context = {}) => {
  console.error(`[MediaService] ${operation} failed:`, error, context);
};

export const mediaService = {
  async getMedia(userId) {
    const local = getUserMedia(userId);
    if (local?.photoUri || local?.location) {
      return local;
    }

    try {
      const remote = await mediaFirestoreService.getUserMedia(userId);
      if (remote) {
        const mapped = {
          userId,
          photoUri: remote.photoUri ?? null,
          location: remote.location ?? null,
          updatedAt: remote.updatedAt ?? new Date().toISOString(),
        };
        upsertUserMedia(userId, mapped);
        return mapped;
      }
    } catch (error) {
      logError('getMedia', error, {userId});
    }

    return local;
  },

  async saveMedia(userId, data) {
    const existing = getUserMedia(userId) ?? {};

    const payload = {
      photoUri:
        data.photoUri !== undefined ? data.photoUri : existing.photoUri ?? null,
      location:
        data.location !== undefined ? data.location : existing.location ?? null,
      updatedAt: new Date().toISOString(),
    };

    upsertUserMedia(userId, payload);

    try {
      await mediaFirestoreService.saveUserMedia(userId, payload);
    } catch (error) {
      logError('saveMedia', error, {userId});
    }

    return {userId, ...payload};
  },
};
