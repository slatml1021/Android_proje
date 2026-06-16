import React, {useMemo} from 'react';
import {
  DrawerContentScrollView,
  DrawerItem,
  DrawerContentComponentProps,
} from '@react-navigation/drawer';
import {Pressable, StyleSheet, Text, View} from 'react-native';
import {Ionicons} from '@expo/vector-icons';
import {useTranslation} from 'react-i18next';
import {moderateScale, scale, verticalScale} from 'react-native-size-matters';
import {FONTS} from '../assets/fonts';
import radius from '../constants/radius';
import spacing from '../constants/spacing';
import useTheme from '../hooks/useTheme';
import {useAppDispatch, useAppSelector} from '../redux/hooks';
import {signOutUser} from '../redux/slices/authSlice';

const CustomDrawerContent = (props: DrawerContentComponentProps) => {
  const {t} = useTranslation();
  const {colors} = useTheme();
  const dispatch = useAppDispatch();
  const {user} = useAppSelector(state => state.auth);

  const styles = useMemo(
    () =>
      StyleSheet.create({
        scroll: {
          flex: 1,
          backgroundColor: colors.surface,
        },
        profileCard: {
          margin: scale(spacing.screenPadding),
          marginBottom: verticalScale(spacing.md),
          padding: scale(spacing.lg),
          borderRadius: radius.lg,
          backgroundColor: colors.primaryLight,
        },
        avatar: {
          width: scale(48),
          height: scale(48),
          borderRadius: radius.full,
          backgroundColor: colors.primary,
          alignItems: 'center',
          justifyContent: 'center',
          marginBottom: verticalScale(12),
        },
        avatarText: {
          fontFamily: FONTS.bold,
          fontSize: moderateScale(18),
          color: colors.textLight,
        },
        name: {
          fontFamily: FONTS.semiBold,
          fontSize: moderateScale(16),
          color: colors.textPrimary,
        },
        email: {
          fontFamily: FONTS.regular,
          fontSize: moderateScale(13),
          color: colors.textSecondary,
          marginTop: verticalScale(2),
        },
        sectionLabel: {
          fontFamily: FONTS.semiBold,
          fontSize: moderateScale(12),
          color: colors.textMuted,
          marginHorizontal: scale(spacing.screenPadding),
          marginBottom: verticalScale(8),
          textTransform: 'uppercase',
          letterSpacing: 0.6,
        },
        signOutBtn: {
          flexDirection: 'row',
          alignItems: 'center',
          marginHorizontal: scale(spacing.screenPadding),
          marginTop: verticalScale(spacing.lg),
          marginBottom: verticalScale(spacing.xl),
          paddingVertical: verticalScale(12),
          paddingHorizontal: scale(14),
          borderRadius: radius.md,
          borderWidth: 1,
          borderColor: colors.border,
          gap: scale(10),
        },
        signOutText: {
          fontFamily: FONTS.semiBold,
          fontSize: moderateScale(14),
          color: colors.danger,
        },
      }),
    [colors],
  );

  const initials =
    user?.displayName?.trim()?.charAt(0)?.toUpperCase() ||
    user?.email?.trim()?.charAt(0)?.toUpperCase() ||
    '?';

  return (
    <DrawerContentScrollView {...props} contentContainerStyle={styles.scroll}>
      <View style={styles.profileCard}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>{initials}</Text>
        </View>
        <Text style={styles.name}>
          {user?.displayName || t('dashboard.defaultUser')}
        </Text>
        <Text style={styles.email}>{user?.email || t('drawer.noEmail')}</Text>
      </View>

      <Text style={styles.sectionLabel}>{t('drawer.menu')}</Text>

      <DrawerItem
        label={t('drawer.mainApp')}
        onPress={() => props.navigation.navigate('MainApp')}
        icon={({color, size}) => (
          <Ionicons name="grid-outline" size={size} color={color} />
        )}
        activeTintColor={colors.primary}
        inactiveTintColor={colors.textSecondary}
        labelStyle={{fontFamily: FONTS.semiBold, fontSize: moderateScale(14)}}
      />
      <DrawerItem
        label={t('drawer.photoLocation')}
        onPress={() => props.navigation.navigate('PhotoLocation')}
        icon={({color, size}) => (
          <Ionicons name="camera-outline" size={size} color={color} />
        )}
        activeTintColor={colors.primary}
        inactiveTintColor={colors.textSecondary}
        labelStyle={{fontFamily: FONTS.semiBold, fontSize: moderateScale(14)}}
      />
      <DrawerItem
        label={t('drawer.settings')}
        onPress={() => props.navigation.navigate('Settings')}
        icon={({color, size}) => (
          <Ionicons name="settings-outline" size={size} color={color} />
        )}
        activeTintColor={colors.primary}
        inactiveTintColor={colors.textSecondary}
        labelStyle={{fontFamily: FONTS.semiBold, fontSize: moderateScale(14)}}
      />

      <Pressable
        style={styles.signOutBtn}
        onPress={() => dispatch(signOutUser())}>
        <Ionicons name="log-out-outline" size={moderateScale(20)} color={colors.danger} />
        <Text style={styles.signOutText}>{t('settings.signOut')}</Text>
      </Pressable>
    </DrawerContentScrollView>
  );
};

export default CustomDrawerContent;
