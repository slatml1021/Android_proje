import auth from '@react-native-firebase/auth';
import {createDemoUser, DEMO_MODE} from '../../constants/demoAuth';

const mapFirebaseUser = user => {
  if (!user) {
    return null;
  }

  return {
    uid: user.uid,
    email: user.email,
    displayName: user.displayName,
    photoURL: user.photoURL,
  };
};

export const authService = {
  async signInWithEmailAndPassword(email, password) {
    if (DEMO_MODE) {
      if (!password || password.length < 6) {
        const error = new Error('Demo: şifre en az 6 karakter olmalı');
        error.code = 'auth/weak-password';
        throw error;
      }

      return createDemoUser(email);
    }

    const credential = await auth().signInWithEmailAndPassword(
      email.trim(),
      password,
    );

    return mapFirebaseUser(credential.user);
  },

  async createUserWithEmailAndPassword(email, password, displayName) {
    if (DEMO_MODE) {
      if (!password || password.length < 6) {
        const error = new Error('Demo: şifre en az 6 karakter olmalı');
        error.code = 'auth/weak-password';
        throw error;
      }

      return createDemoUser(email, displayName);
    }

    const credential = await auth().createUserWithEmailAndPassword(
      email.trim(),
      password,
    );

    if (displayName?.trim()) {
      await credential.user.updateProfile({displayName: displayName.trim()});
    }

    return mapFirebaseUser({
      ...credential.user,
      displayName: displayName?.trim() ?? credential.user.displayName,
    });
  },

  async signOut() {
    if (DEMO_MODE) {
      return null;
    }

    await auth().signOut();
    return null;
  },
};

export default authService;
