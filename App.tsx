import React, {useEffect, useState} from 'react';
import {StatusBar, StyleSheet} from 'react-native';
import {GestureHandlerRootView} from 'react-native-gesture-handler';
import {NavigationContainer, DarkTheme, DefaultTheme} from '@react-navigation/native';
import {SafeAreaProvider} from 'react-native-safe-area-context';
import {enableScreens} from 'react-native-screens';
import {useFonts} from 'expo-font';
import FlashMessage from 'react-native-flash-message';
import {SheetProvider} from 'react-native-actions-sheet';
import {Provider} from 'react-redux';
import {PersistGate} from 'redux-persist/integration/react';
import './src/i18n';
import './src/sheets/registerSheets';
import {initLanguage} from './src/i18n';
import {fontAssets} from './src/assets/fonts';
import SplashScreen from './src/components/SplashScreen';
import RootNavigator from './src/navigation/RootNavigator';
import useTheme from './src/hooks/useTheme';
import {persistor, store} from './src/redux/store';
import DatabaseSyncService from './src/services/database/DatabaseSyncService';
import {initializeFirebaseConfig} from './src/services/firebase/firebaseInit';
import useAuthListener from './src/hooks/useAuthListener';
import {initializeNotifications} from './src/utils/notificationUtils';

enableScreens();
DatabaseSyncService.initialize();

const AppContent = () => {
  const {colors, isDark} = useTheme();
  const [firebaseReady, setFirebaseReady] = useState(false);
  const [languageReady, setLanguageReady] = useState(false);
  const [fontsLoaded] = useFonts(fontAssets);
  useAuthListener();

  useEffect(() => {
    initializeFirebaseConfig().finally(() => setFirebaseReady(true));
    initLanguage().finally(() => setLanguageReady(true));
  }, []);

  useEffect(() => {
    if (!firebaseReady) {
      return;
    }

    initializeNotifications().catch(error => {
      console.error('[App] Notification initialization failed:', error);
    });
  }, [firebaseReady]);

  const navigationTheme = {
    ...(isDark ? DarkTheme : DefaultTheme),
    colors: {
      ...(isDark ? DarkTheme.colors : DefaultTheme.colors),
      primary: colors.primary,
      background: colors.background,
      card: colors.surface,
      text: colors.textPrimary,
      border: colors.border,
      notification: colors.error,
    },
  };

  if (!firebaseReady || !languageReady || !fontsLoaded) {
    return <SplashScreen />;
  }

  return (
    <SafeAreaProvider>
      <SheetProvider>
        <NavigationContainer theme={navigationTheme}>
          <StatusBar
            barStyle={isDark ? 'light-content' : 'dark-content'}
            backgroundColor={colors.background}
          />
          <RootNavigator />
        </NavigationContainer>
        <FlashMessage position="top" />
      </SheetProvider>
    </SafeAreaProvider>
  );
};

function App() {
  return (
    <GestureHandlerRootView style={styles.root}>
      <Provider store={store}>
        <PersistGate loading={<SplashScreen />} persistor={persistor}>
          <AppContent />
        </PersistGate>
      </Provider>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  root: {flex: 1},
});

export default App;
