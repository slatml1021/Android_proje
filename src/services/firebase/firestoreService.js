import firestore from '@react-native-firebase/firestore';

const serializeTimestamp = value => {
  if (!value) {
    return null;
  }

  if (typeof value.toDate === 'function') {
    return value.toDate().toISOString();
  }

  return value;
};

const mapDocument = doc => {
  const data = doc.data();

  return {
    id: doc.id,
    ...data,
    createdAt: serializeTimestamp(data?.createdAt),
    updatedAt: serializeTimestamp(data?.updatedAt),
  };
};

const getUserCollection = (userId, collectionName) =>
  firestore().collection('users').doc(userId).collection(collectionName);

export const createFirestoreCollectionService = collectionName => ({
  async create(userId, data) {
    const docRef = getUserCollection(userId, collectionName).doc();
    const timestamp = firestore.FieldValue.serverTimestamp();

    await docRef.set({
      ...data,
      userId,
      createdAt: timestamp,
      updatedAt: timestamp,
    });

    const snapshot = await docRef.get();
    return mapDocument(snapshot);
  },

  async createWithId(userId, itemId, data) {
    const docRef = getUserCollection(userId, collectionName).doc(itemId);
    const timestamp = firestore.FieldValue.serverTimestamp();

    await docRef.set({
      ...data,
      userId,
      createdAt: timestamp,
      updatedAt: timestamp,
    });

    const snapshot = await docRef.get();
    return mapDocument(snapshot);
  },

  async readAll(userId) {
    const snapshot = await getUserCollection(userId, collectionName)
      .orderBy('updatedAt', 'desc')
      .get();

    return snapshot.docs.map(mapDocument);
  },

  async readOne(userId, itemId) {
    const snapshot = await getUserCollection(userId, collectionName)
      .doc(itemId)
      .get();

    if (!snapshot.exists) {
      return null;
    }

    return mapDocument(snapshot);
  },

  async update(userId, itemId, data) {
    await getUserCollection(userId, collectionName)
      .doc(itemId)
      .update({
        ...data,
        updatedAt: firestore.FieldValue.serverTimestamp(),
      });

    return this.readOne(userId, itemId);
  },

  async remove(userId, itemId) {
    await getUserCollection(userId, collectionName).doc(itemId).delete();
    return itemId;
  },
});

export const expenseFirestoreService = createFirestoreCollectionService('expenses');
export const plannedPaymentFirestoreService =
  createFirestoreCollectionService('plannedPayments');
export const subscriptionFirestoreService =
  createFirestoreCollectionService('subscriptions');

export const mediaFirestoreService = {
  async getUserMedia(userId) {
    const snapshot = await firestore()
      .collection('users')
      .doc(userId)
      .collection('mediaLocation')
      .doc('current')
      .get();

    if (!snapshot.exists) {
      return null;
    }

    return {id: snapshot.id, ...snapshot.data()};
  },

  async saveUserMedia(userId, data) {
    const docRef = firestore()
      .collection('users')
      .doc(userId)
      .collection('mediaLocation')
      .doc('current');

    await docRef.set(
      {
        ...data,
        userId,
        updatedAt: firestore.FieldValue.serverTimestamp(),
      },
      {merge: true},
    );

    const snapshot = await docRef.get();
    return {id: snapshot.id, ...snapshot.data()};
  },
};

// Geriye dönük uyumluluk
export const firestoreService = expenseFirestoreService;

export default firestoreService;
