import firebase from '@react-native-firebase/app';

export const initializeFirebaseConfig = async () => {
  try {
    await new Promise(resolve => {
      setTimeout(resolve, 0);
    });

    const app = firebase.app();

    return {
      ready: Boolean(app),
      appName: app.name,
    };
  } catch (error) {
    console.error('[FirebaseInit] Firebase configuration could not be loaded:', error);

    return {
      ready: false,
      error,
    };
  }
};

export default initializeFirebaseConfig;
