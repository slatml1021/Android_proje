import i18n from '../i18n';

const AUTH_ERROR_KEY_MAP = {
  'auth/invalid-email': 'authErrors.invalidEmail',
  'auth/user-disabled': 'authErrors.userDisabled',
  'auth/user-not-found': 'authErrors.userNotFound',
  'auth/wrong-password': 'authErrors.wrongPassword',
  'auth/invalid-credential': 'authErrors.invalidCredential',
  'auth/email-already-in-use': 'authErrors.emailAlreadyInUse',
  'auth/weak-password': 'authErrors.weakPassword',
  'auth/too-many-requests': 'authErrors.tooManyRequests',
  'auth/network-request-failed': 'authErrors.networkRequestFailed',
};

export const getAuthErrorMessage = error => {
  const code = error?.code;
  const translationKey = AUTH_ERROR_KEY_MAP[code];

  if (translationKey) {
    return i18n.t(translationKey);
  }

  if (typeof error?.message === 'string' && error.message.length > 0) {
    return error.message;
  }

  return i18n.t('authErrors.default');
};

export default getAuthErrorMessage;
