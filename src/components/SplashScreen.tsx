import React from 'react';
import {
  ActivityIndicator,
  ImageBackground,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import {Ionicons} from '@expo/vector-icons';
import {useTranslation} from 'react-i18next';
import {moderateScale, scale, verticalScale} from 'react-native-size-matters';
import {FONTS} from '../assets/fonts';
import {lightColors} from '../constants/colors';
import radius from '../constants/radius';
import spacing from '../constants/spacing';

const appLogo = require('../assets/images/app-logo.png');

const SplashScreen = () => {
  const {t} = useTranslation();

  return (
    <ImageBackground
      source={appLogo}
      style={styles.container}
      imageStyle={styles.backgroundImage}
      resizeMode="cover">
      <View style={styles.overlay}>
        <View style={styles.logoBadge}>
          <Ionicons name="wallet" size={moderateScale(36)} color={lightColors.primary} />
        </View>
        <Text style={styles.title}>{t('common.appName')}</Text>
        <Text style={styles.subtitle}>{t('common.splashSubtitle')}</Text>
        <ActivityIndicator
          size="large"
          color={lightColors.primary}
          style={styles.loader}
        />
        <Text style={styles.message}>{t('common.loading')}</Text>
      </View>
    </ImageBackground>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: lightColors.background,
  },
  backgroundImage: {
    opacity: 0.08,
  },
  overlay: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: scale(spacing.screenPadding),
    backgroundColor: lightColors.background,
  },
  logoBadge: {
    width: scale(80),
    height: scale(80),
    borderRadius: radius.xl,
    backgroundColor: lightColors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: verticalScale(20),
  },
  title: {
    fontFamily: FONTS.bold,
    fontSize: moderateScale(28),
    color: lightColors.textPrimary,
    marginBottom: verticalScale(6),
  },
  subtitle: {
    fontFamily: FONTS.regular,
    fontSize: moderateScale(14),
    color: lightColors.textSecondary,
    marginBottom: verticalScale(28),
    textAlign: 'center',
  },
  loader: {
    marginBottom: verticalScale(12),
  },
  message: {
    fontFamily: FONTS.regular,
    fontSize: moderateScale(13),
    color: lightColors.textMuted,
  },
});

export default SplashScreen;
