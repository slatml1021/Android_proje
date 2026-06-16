import React, {useEffect, useMemo, useState} from 'react';
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  View,
} from 'react-native';
import {useFocusEffect, useNavigation} from '@react-navigation/native';
import {DrawerNavigationProp} from '@react-navigation/drawer';
import {showMessage} from 'react-native-flash-message';
import {useTranslation} from 'react-i18next';
import {moderateScale, scale, verticalScale} from 'react-native-size-matters';
import AuthTextInput from '../components/AuthTextInput';
import AppHeader from '../components/AppHeader';
import MainContainer from '../components/MainContainer';
import useTheme from '../hooks/useTheme';
import {useAppDispatch, useAppSelector} from '../redux/hooks';
import {signOutUser} from '../redux/slices/authSlice';
import {setMonthlyBudget, syncBudgetItems} from '../redux/slices/budgetSlice';
import {setThemeMode, THEME_MODES} from '../redux/slices/settingsSlice';
import {getBudgetSettings} from '../services/database/sqliteDatabase';
import {DrawerParamList} from '../navigation/MainDrawerNavigator';

const AyarlarScreen = () => {
  const navigation = useNavigation<DrawerNavigationProp<DrawerParamList>>();
  const {t, i18n} = useTranslation();
  const dispatch = useAppDispatch();
  const {colors, isDark, themeMode} = useTheme();
  const {loading: authLoading, user} = useAppSelector(state => state.auth);
  const {monthlyBudget} = useAppSelector(state => state.budget);
  const [budgetInput, setBudgetInput] = useState('');
  const [savingBudget, setSavingBudget] = useState(false);
  const [syncing, setSyncing] = useState(false);

  const styles = useMemo(
    () =>
      StyleSheet.create({
        content: {
          flexGrow: 1,
          paddingHorizontal: scale(16),
          paddingTop: verticalScale(16),
          paddingBottom: verticalScale(100),
        },
        title: {
          fontSize: moderateScale(24),
          fontWeight: '700',
          color: colors.textPrimary,
          marginBottom: verticalScale(8),
        },
        subtitle: {
          fontSize: moderateScale(14),
          color: colors.textSecondary,
          lineHeight: moderateScale(20),
          marginBottom: verticalScale(24),
        },
        list: {
          gap: verticalScale(12),
        },
        listItem: {
          backgroundColor: colors.surface,
          borderRadius: scale(14),
          padding: scale(16),
          borderWidth: 1,
          borderColor: colors.border,
          shadowColor: colors.shadow,
          shadowOffset: {width: 0, height: 2},
          shadowOpacity: 0.06,
          shadowRadius: 6,
          elevation: 2,
        },
        itemHeader: {
          flexDirection: 'row',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: verticalScale(4),
        },
        itemLabel: {
          fontSize: moderateScale(16),
          fontWeight: '600',
          color: colors.textPrimary,
        },
        itemValue: {
          fontSize: moderateScale(13),
          fontWeight: '600',
          color: colors.primary,
        },
        itemDescription: {
          fontSize: moderateScale(13),
          color: colors.textSecondary,
        },
        budgetFormTitle: {
          fontSize: moderateScale(16),
          fontWeight: '600',
          color: colors.textPrimary,
          marginBottom: verticalScale(4),
        },
        budgetSaveButton: {
          marginTop: verticalScale(12),
          backgroundColor: colors.primary,
          borderRadius: scale(12),
          paddingVertical: verticalScale(14),
          alignItems: 'center',
        },
        budgetSaveButtonDisabled: {
          opacity: 0.7,
        },
        budgetSaveButtonText: {
          fontSize: moderateScale(15),
          fontWeight: '700',
          color: colors.textLight,
        },
        currentBudgetText: {
          marginTop: verticalScale(8),
          fontSize: moderateScale(13),
          color: colors.primary,
          fontWeight: '600',
        },
        signOutButton: {
          marginTop: verticalScale(24),
          backgroundColor: colors.error,
          borderRadius: scale(12),
          paddingVertical: verticalScale(14),
          alignItems: 'center',
        },
        signOutButtonDisabled: {
          opacity: 0.7,
        },
        signOutButtonText: {
          fontSize: moderateScale(16),
          fontWeight: '700',
          color: colors.textLight,
        },
      }),
    [colors],
  );

  const loadBudgetValue = () => {
    if (!user?.uid) {
      setBudgetInput('');
      return;
    }

    const settings = getBudgetSettings(user.uid);
    const value = settings.monthlyBudget || monthlyBudget || 0;
    setBudgetInput(value > 0 ? String(value) : '');
  };

  useEffect(() => {
    loadBudgetValue();
  }, [user?.uid, monthlyBudget]);

  useFocusEffect(
    React.useCallback(() => {
      loadBudgetValue();
    }, [user?.uid, monthlyBudget]),
  );

  const settingsItems = [
    {
      id: 'profile',
      labelKey: 'settings.profile',
      descriptionKey: 'settings.profileDescription',
      onPress: undefined,
    },
    {
      id: 'notifications',
      labelKey: 'settings.notifications',
      descriptionKey: 'settings.notificationsDescription',
      onPress: undefined,
    },
    {
      id: 'language',
      labelKey: 'settings.language',
      descriptionKey: 'settings.languageDescription',
      onPress: () => navigation.navigate('LanguageSettings'),
    },
  ] as const;

  const currentLanguageLabel =
    i18n.language === 'tr'
      ? t('settings.languageTurkish')
      : t('settings.languageEnglish');

  const handleDarkModeToggle = (enabled: boolean) => {
    dispatch(setThemeMode(enabled ? THEME_MODES.DARK : THEME_MODES.LIGHT));
  };

  const handleSyncData = async () => {
    if (!user?.uid) {
      return;
    }

    setSyncing(true);
    try {
      await dispatch(syncBudgetItems(user.uid)).unwrap();
      showMessage({
        message: t('common.success'),
        description: t('settings.syncSuccess'),
        type: 'success',
        backgroundColor: colors.success,
        color: colors.textLight,
      });
    } catch (error) {
      showMessage({
        message: t('common.error'),
        description: error instanceof Error ? error.message : t('common.error'),
        type: 'danger',
        backgroundColor: colors.error,
        color: colors.textLight,
      });
    } finally {
      setSyncing(false);
    }
  };

  const handleSaveBudget = async () => {
    if (!user?.uid) {
      showMessage({
        message: t('common.error'),
        description: t('settings.monthlyBudgetLoginRequired'),
        type: 'danger',
        backgroundColor: colors.error,
        color: colors.textLight,
      });
      return;
    }

    const parsedBudget = Number(budgetInput.replace(',', '.'));

    if (!parsedBudget || parsedBudget <= 0) {
      showMessage({
        message: t('common.error'),
        description: t('settings.monthlyBudgetInvalid'),
        type: 'danger',
        backgroundColor: colors.error,
        color: colors.textLight,
      });
      return;
    }

    setSavingBudget(true);

    try {
      await dispatch(
        setMonthlyBudget({userId: user.uid, monthlyBudget: parsedBudget}),
      ).unwrap();

      showMessage({
        message: t('common.success'),
        description: t('settings.monthlyBudgetSaved'),
        type: 'success',
        backgroundColor: colors.success,
        color: colors.textLight,
      });
    } catch (error) {
      showMessage({
        message: t('common.error'),
        description:
          error instanceof Error
            ? error.message
            : t('settings.monthlyBudgetSaveFailed'),
        type: 'danger',
        backgroundColor: colors.error,
        color: colors.textLight,
      });
    } finally {
      setSavingBudget(false);
    }
  };

  const handleSignOut = async () => {
    try {
      await dispatch(signOutUser()).unwrap();

      showMessage({
        message: t('settings.signOutSuccess'),
        description: t('settings.signOutSuccessDescription'),
        type: 'success',
        backgroundColor: colors.success,
        color: colors.textLight,
      });
    } catch (error) {
      showMessage({
        message: t('common.error'),
        description:
          error instanceof Error ? error.message : t('authErrors.signOutFailed'),
        type: 'danger',
        backgroundColor: colors.error,
        color: colors.textLight,
      });
    }
  };

  const formatCurrency = (value: number) =>
    Number(value).toLocaleString(i18n.language === 'tr' ? 'tr-TR' : 'en-US', {
      style: 'currency',
      currency: 'TRY',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    });

  return (
    <MainContainer>
      <AppHeader
        title={t('settings.title')}
        subtitle={t('settings.subtitle')}
      />
      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled">
        <Text style={styles.title}>{t('settings.title')}</Text>
        <Text style={styles.subtitle}>{t('settings.subtitle')}</Text>
        {user ? (
          <View style={[styles.listItem, {marginBottom: verticalScale(12)}]}>
            <Text style={styles.itemLabel}>{user.displayName || t('dashboard.defaultUser')}</Text>
            <Text style={styles.itemDescription}>{user.email}</Text>
          </View>
        ) : null}
        <View style={styles.list}>
          <View style={styles.listItem}>
            <Text style={styles.budgetFormTitle}>
              {t('settings.monthlyBudgetTitle')}
            </Text>
            <Text style={styles.itemDescription}>
              {t('settings.monthlyBudgetDescription')}
            </Text>

            <AuthTextInput
              label={t('settings.monthlyBudgetLabel')}
              placeholder={t('settings.monthlyBudgetPlaceholder')}
              keyboardType="decimal-pad"
              value={budgetInput}
              onChangeText={setBudgetInput}
            />

            {monthlyBudget > 0 ? (
              <Text style={styles.currentBudgetText}>
                {t('settings.monthlyBudgetCurrent', {
                  amount: formatCurrency(monthlyBudget),
                })}
              </Text>
            ) : null}

            <Pressable
              style={[
                styles.budgetSaveButton,
                savingBudget && styles.budgetSaveButtonDisabled,
              ]}
              onPress={handleSaveBudget}
              disabled={savingBudget}>
              {savingBudget ? (
                <ActivityIndicator color={colors.textLight} />
              ) : (
                <Text style={styles.budgetSaveButtonText}>
                  {t('settings.monthlyBudgetSave')}
                </Text>
              )}
            </Pressable>
          </View>

          <View style={styles.listItem}>
            <Text style={styles.budgetFormTitle}>{t('settings.syncData')}</Text>
            <Text style={styles.itemDescription}>{t('settings.syncDescription')}</Text>
            <Pressable
              style={[
                styles.budgetSaveButton,
                syncing && styles.budgetSaveButtonDisabled,
              ]}
              onPress={handleSyncData}
              disabled={syncing || !user?.uid}>
              {syncing ? (
                <ActivityIndicator color={colors.textLight} />
              ) : (
                <Text style={styles.budgetSaveButtonText}>
                  {t('settings.syncData')}
                </Text>
              )}
            </Pressable>
          </View>

          <View style={styles.listItem}>
            <View style={styles.itemHeader}>
              <Text style={styles.itemLabel}>{t('settings.darkMode')}</Text>
              <Switch
                value={isDark}
                onValueChange={handleDarkModeToggle}
                trackColor={{false: colors.border, true: colors.primaryLight}}
                thumbColor={isDark ? colors.primary : colors.surface}
              />
            </View>
            <Text style={styles.itemDescription}>
              {t('settings.darkModeDescription')}
            </Text>
            {themeMode === THEME_MODES.SYSTEM ? (
              <Text style={styles.itemDescription}>
                {t('settings.darkModeSystemHint')}
              </Text>
            ) : null}
          </View>

          {settingsItems.map(item => (
            <Pressable
              key={item.id}
              style={styles.listItem}
              onPress={item.onPress}
              disabled={!item.onPress}>
              <View style={styles.itemHeader}>
                <Text style={styles.itemLabel}>{t(item.labelKey)}</Text>
                {item.id === 'language' ? (
                  <Text style={styles.itemValue}>{currentLanguageLabel}</Text>
                ) : null}
              </View>
              <Text style={styles.itemDescription}>
                {t(item.descriptionKey)}
              </Text>
            </Pressable>
          ))}
        </View>

        <Pressable
          style={[
            styles.signOutButton,
            authLoading && styles.signOutButtonDisabled,
          ]}
          onPress={handleSignOut}
          disabled={authLoading}>
          <Text style={styles.signOutButtonText}>{t('settings.signOut')}</Text>
        </Pressable>
        <Text style={[styles.itemDescription, {marginTop: verticalScale(8)}]}>
          {t('settings.signOutDescription')}
        </Text>
      </ScrollView>
    </MainContainer>
  );
};

export default AyarlarScreen;
