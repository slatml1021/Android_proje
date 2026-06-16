import React, {useMemo} from 'react';
import {Pressable, StyleSheet, Text, View} from 'react-native';
import {useNavigation} from '@react-navigation/native';
import {BottomTabNavigationProp} from '@react-navigation/bottom-tabs';
import {CompositeNavigationProp} from '@react-navigation/native';
import {NativeStackNavigationProp} from '@react-navigation/native-stack';
import {Ionicons} from '@expo/vector-icons';
import {useTranslation} from 'react-i18next';
import {moderateScale, scale, verticalScale} from 'react-native-size-matters';
import {FONTS} from '../assets/fonts';
import radius from '../constants/radius';
import useTheme from '../hooks/useTheme';
import {useDrawerNavigation} from '../hooks/useDrawerNavigation';
import {HomeStackParamList} from '../navigation/HomeStackNavigator';
import {TabParamList} from '../navigation/TabNavigator';

type Nav = CompositeNavigationProp<
  NativeStackNavigationProp<HomeStackParamList, 'Dashboard'>,
  BottomTabNavigationProp<TabParamList>
>;

type QuickItem = {
  id: string;
  label: string;
  hint: string;
  icon: keyof typeof Ionicons.glyphMap;
  color: string;
  onPress: () => void;
};

const QuickAccessPanel = () => {
  const {t} = useTranslation();
  const {colors} = useTheme();
  const navigation = useNavigation<Nav>();
  const {goToDrawerScreen} = useDrawerNavigation();

  const styles = useMemo(
    () =>
      StyleSheet.create({
        sectionTitle: {
          fontFamily: FONTS.semiBold,
          fontSize: moderateScale(17),
          color: colors.textPrimary,
          marginBottom: verticalScale(12),
        },
        grid: {gap: verticalScale(10)},
        card: {
          flexDirection: 'row',
          alignItems: 'center',
          gap: scale(12),
          backgroundColor: colors.surface,
          borderRadius: radius.lg,
          borderWidth: 1,
          borderColor: colors.border,
          padding: scale(14),
        },
        iconWrap: {
          width: scale(42),
          height: scale(42),
          borderRadius: radius.md,
          alignItems: 'center',
          justifyContent: 'center',
        },
        label: {
          fontFamily: FONTS.semiBold,
          fontSize: moderateScale(15),
          color: colors.textPrimary,
        },
        hint: {
          fontFamily: FONTS.regular,
          fontSize: moderateScale(12),
          color: colors.textSecondary,
          marginTop: verticalScale(2),
        },
        textWrap: {flex: 1},
      }),
    [colors],
  );

  const items: QuickItem[] = [
    {
      id: 'expense',
      label: t('dashboard.quickExpense'),
      hint: t('dashboard.quickExpenseHint'),
      icon: 'wallet-outline',
      color: colors.expenseRed,
      onPress: () => navigation.navigate('Expenses', {screen: 'AddExpense'}),
    },
    {
      id: 'income',
      label: t('dashboard.quickIncome'),
      hint: t('dashboard.quickIncomeHint'),
      icon: 'trending-up-outline',
      color: colors.incomeGreen,
      onPress: () => navigation.navigate('AddIncome'),
    },
    {
      id: 'photo',
      label: t('dashboard.quickPhotoLocation'),
      hint: t('dashboard.quickPhotoLocationHint'),
      icon: 'camera-outline',
      color: colors.primary,
      onPress: () => goToDrawerScreen('PhotoLocation'),
    },
    {
      id: 'payments',
      label: t('dashboard.quickPayments'),
      hint: t('dashboard.quickPaymentsHint'),
      icon: 'calendar-outline',
      color: colors.warning,
      onPress: () => navigation.navigate('Payments'),
    },
    {
      id: 'subscriptions',
      label: t('dashboard.quickSubscriptions'),
      hint: t('dashboard.quickSubscriptionsHint'),
      icon: 'repeat-outline',
      color: colors.info,
      onPress: () => navigation.navigate('Subscriptions'),
    },
  ];

  return (
    <View>
      <Text style={styles.sectionTitle}>{t('dashboard.quickAccess')}</Text>
      <View style={styles.grid}>
        {items.map(item => (
          <Pressable key={item.id} style={styles.card} onPress={item.onPress}>
            <View style={[styles.iconWrap, {backgroundColor: `${item.color}22`}]}>
              <Ionicons name={item.icon} size={moderateScale(20)} color={item.color} />
            </View>
            <View style={styles.textWrap}>
              <Text style={styles.label}>{item.label}</Text>
              <Text style={styles.hint}>{item.hint}</Text>
            </View>
            <Ionicons name="chevron-forward" size={moderateScale(18)} color={colors.textMuted} />
          </Pressable>
        ))}
      </View>
    </View>
  );
};

export default QuickAccessPanel;
