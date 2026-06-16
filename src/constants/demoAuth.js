// Final sunumu için gerçek Firebase kullanılır.
// Geliştirme sırasında demo giriş butonunu göstermek için SHOW_DEMO_LOGIN açık kalabilir.
export const DEMO_MODE = false;

export const SHOW_DEMO_LOGIN = false;

export const DEMO_CREDENTIALS = {
  email: 'demo@androidfinal.com',
  password: 'demo123',
};

export const createDemoUser = (email, displayName = 'Demo Kullanıcı') => ({
  uid: `demo-${email.trim().toLowerCase().replace(/[^a-z0-9]/g, '-')}`,
  email: email.trim(),
  displayName: displayName.trim() || 'Demo Kullanıcı',
  photoURL: null,
});
