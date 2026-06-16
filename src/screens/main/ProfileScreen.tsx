import React, {useCallback, useMemo, useState} from 'react';
import {Image, ScrollView, StyleSheet, Text, View} from 'react-native';
import {useFocusEffect} from '@react-navigation/native';
import {showMessage} from 'react-native-flash-message';
import {useTranslation} from 'react-i18next';
import {moderateScale, scale, verticalScale} from 'react-native-size-matters';
import AppHeader from '../../components/AppHeader';
import CustomButton from '../../components/CustomButton';
import LocalStorageCard from '../../components/LocalStorageCard';
import MainContainer from '../../components/MainContainer';
import useTheme from '../../hooks/useTheme';
import {useAppDispatch, useAppSelector} from '../../redux/hooks';
import {signOutUser} from '../../redux/slices/authSlice';
import {clearBudgetState, syncBudgetItems} from '../../redux/slices/budgetSlice';
import DatabaseSyncService from '../../services/database/DatabaseSyncService';

const appLogo = require('../../assets/images/app-logo.png');

const ProfileScreen = () => {
  const {t} = useTranslation();
  const {colors} = useTheme();
  const dispatch = useAppDispatch();
  const {user} = useAppSelector(state => state.auth);
  const {syncing, lastSyncedAt} = useAppSelector(state => state.budget);
  const [localSummary, setLocalSummary] = useState({
    expenseCount: 0,
    pendingCount: 0,
    paymentCount: 0,
    subscriptionCount: 0,
    hasMedia: false,
  });

  const styles = useMemo(
    () =>
      StyleSheet.create({
        content: {
          paddingHorizontal: scale(16),
          paddingTop: verticalScale(16),
          paddingBottom: verticalScale(40),
        },
        card: {
          backgroundColor: colors.surface,
          borderRadius: scale(16),
          padding: scale(20),
          borderWidth: 1,
          borderColor: colors.border,
          alignItems: 'center',
          marginBottom: verticalScale(20),
        },
        logo: {
          width: scale(72),
          height: scale(72),
          marginBottom: verticalScale(12),
          borderRadius: scale(16),
        },
        name: {
          fontSize: moderateScale(22),
          fontWeight: '700',
          color: colors.textPrimary,
        },
        email: {
          fontSize: moderateScale(14),
          color: colors.textSecondary,
          marginTop: verticalScale(4),
        },
        infoRow: {
          backgroundColor: colors.surface,
          borderRadius: scale(12),
          padding: scale(16),
          marginBottom: verticalScale(10),
          borderWidth: 1,
          borderColor: colors.border,
        },
        label: {
          fontSize: moderateScale(12),
          color: colors.textMuted,
        },
        value: {
          fontSize: moderateScale(15),
          color: colors.textPrimary,
          marginTop: verticalScale(4),
          fontWeight: '600',
        },
        actions: {
          gap: verticalScale(10),
          marginTop: verticalScale(4),
        },
        syncMeta: {
          fontSize: moderateScale(12),
          color: colors.textMuted,
          textAlign: 'center',
          marginTop: verticalScale(8),
        },
      }),
    [colors],
  );

  const refreshLocalSummary = useCallback(() => {
    if (!user?.uid) {
      return;
    }

    setLocalSummary(DatabaseSyncService.getLocalSummary(user.uid));
  }, [user?.uid]);

  useFocusEffect(
    useCallback(() => {
      refreshLocalSummary();
    }, [refreshLocalSummary]),
  );

  const handleSync = async () => {
    if (!user?.uid) {
      return;
    }

    try {
      await dispatch(syncBudgetItems(user.uid)).unwrap();
      refreshLocalSummary();
      showMessage({message: t('common.success'), type: 'success'});
    } catch (error) {
      refreshLocalSummary();
      showMessage({
        message: t('profile.offlineSyncHint'),
        description: String(error),
        type: 'warning',
      });
    }
  };

  const handleSignOut = async () => {
    if (user?.uid) {
      DatabaseSyncService.clearLocalUserData(user.uid);
    }
    dispatch(clearBudgetState());
    await dispatch(signOutUser()).unwrap();
  };

  return (
    <MainContainer>
      <AppHeader title={t('tabs.profile')} subtitle={user?.email ?? ''} />
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.card}>
          <Image source={appLogo} style={styles.logo} />
          <Text style={styles.name}>
            {user?.displayName || t('profile.guest')}
          </Text>
          <Text style={styles.email}>{user?.email}</Text>
        </View>

        {user?.uid ? <LocalStorageCard summary={localSummary} /> : null}

        <View style={styles.infoRow}>
          <Text style={styles.label}>{t('profile.userId')}</Text>
          <Text style={styles.value}>{user?.uid}</Text>
        </View>

        <View style={styles.actions}>
          {user?.uid ? (
            <>
              <CustomButton
                title={t('profile.syncData')}
                onPress={handleSync}
                loading={syncing}
              />
              <Text style={styles.syncMeta}>
                {t('profile.lastRemoteSync', {
                  date: lastSyncedAt
                    ? new Date(lastSyncedAt).toLocaleString()
                    : t('common.noneYet'),
                })}
              </Text>
            </>
          ) : null}

          <CustomButton
            title={t('settings.signOut')}
            variant="danger"
            onPress={handleSignOut}
          />
        </View>
      </ScrollView>
    </MainContainer>
  );
};

export default ProfileScreen;
