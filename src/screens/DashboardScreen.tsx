import React, {useCallback, useEffect, useMemo, useRef, useState} from 'react';
import {
  ActivityIndicator,
  InteractionManager,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import {useFocusEffect, useNavigation} from '@react-navigation/native';
import {NativeStackNavigationProp} from '@react-navigation/native-stack';
import {BottomTabNavigationProp} from '@react-navigation/bottom-tabs';
import {CompositeNavigationProp} from '@react-navigation/native';
import {useTranslation} from 'react-i18next';
import {scale, verticalScale} from 'react-native-size-matters';
import BudgetStatusCard from '../components/BudgetStatusCard';
import BudgetSummaryCard from '../components/BudgetSummaryCard';
import CategorySummary from '../components/CategorySummary';
import DashboardCalendar from '../components/DashboardCalendar';
import DashboardHero from '../components/DashboardHero';
import DashboardMetricsGrid from '../components/DashboardMetricsGrid';
import ExpenseDistributionChart from '../components/ExpenseDistributionChart';
import AppHeader from '../components/AppHeader';
import QuickAccessPanel from '../components/QuickAccessPanel';
import MainContainer from '../components/MainContainer';
import spacing from '../constants/spacing';
import {PlannedPayment, Subscription} from '../redux/types';
import {FONTS} from '../assets/fonts';
import useTheme from '../hooks/useTheme';
import {HomeStackParamList} from '../navigation/HomeStackNavigator';
import {TabParamList} from '../navigation/TabNavigator';
import {useAppDispatch, useAppSelector} from '../redux/hooks';
import {fetchBudgetItems} from '../redux/slices/budgetSlice';
import {BudgetItem} from '../redux/types';
import PlannedExpensesService from '../services/database/plannedExpensesService';
import {
  plannedPaymentService,
  subscriptionService,
} from '../services/database/subscriptionSyncService';
import {
  checkAndSendBudgetExceededAlert,
  getBudgetUsageStatus,
} from '../utils/notificationUtils';

type DashboardNav = CompositeNavigationProp<
  NativeStackNavigationProp<HomeStackParamList, 'Dashboard'>,
  BottomTabNavigationProp<TabParamList>
>;

const DashboardScreen = () => {
  const {t, i18n} = useTranslation();
  const {colors} = useTheme();
  const navigation = useNavigation<DashboardNav>();
  const dispatch = useAppDispatch();
  const {
    items,
    totalExpense,
    monthlyBudget,
    loading,
    lastSyncedAt,
  } = useAppSelector(state => state.budget);
  const {isAuthenticated, user} = useAppSelector(state => state.auth);
  const previousExpenseRef = useRef<number | null>(null);

  const [upcomingPaymentTotal, setUpcomingPaymentTotal] = useState(0);
  const [upcomingPaymentCount, setUpcomingPaymentCount] = useState(0);
  const [activeSubscriptionCount, setActiveSubscriptionCount] = useState(0);
  const [subscriptionMonthlyTotal, setSubscriptionMonthlyTotal] = useState(0);
  const [goalSavedTotal, setGoalSavedTotal] = useState(0);
  const [goalTargetTotal, setGoalTargetTotal] = useState(0);
  const [metricsLoading, setMetricsLoading] = useState(true);
  const [showHeavyWidgets, setShowHeavyWidgets] = useState(false);

  const remainingBudget = Math.max(monthlyBudget - totalExpense, 0);
  const budgetPercent =
    monthlyBudget > 0
      ? Math.round((totalExpense / monthlyBudget) * 100)
      : 0;

  const budgetStatus = getBudgetUsageStatus({
    monthlyBudget,
    totalExpense,
  });

  const styles = useMemo(
    () =>
      StyleSheet.create({
        scrollContent: {
          flexGrow: 1,
          paddingHorizontal: scale(spacing.screenPadding),
          paddingTop: verticalScale(spacing.lg),
          paddingBottom: verticalScale(spacing.sectionGap),
        },
        sectionTitle: {
          fontFamily: FONTS.semiBold,
          fontSize: scale(17),
          color: colors.textPrimary,
          marginBottom: verticalScale(spacing.md),
        },
        metaText: {
          marginTop: verticalScale(spacing.lg),
          fontFamily: FONTS.regular,
          fontSize: scale(12),
          color: colors.textMuted,
          textAlign: 'center',
        },
        loaderWrap: {
          paddingVertical: verticalScale(40),
          alignItems: 'center',
        },
        quickActions: {
          flexDirection: 'row',
          gap: scale(10),
          marginBottom: verticalScale(spacing.sectionGap),
        },
        quickActionButton: {
          flex: 1,
        },
        quickAccessWrap: {
          marginBottom: verticalScale(spacing.sectionGap),
        },
      }),
    [colors],
  );

  const formatCurrency = useCallback(
    (value: number) =>
      Number(value).toLocaleString(i18n.language === 'tr' ? 'tr-TR' : 'en-US', {
        style: 'currency',
        currency: 'TRY',
        minimumFractionDigits: 0,
        maximumFractionDigits: 0,
      }),
    [i18n.language],
  );

  const budgetStatusLabel = useMemo(() => {
    if (budgetStatus === 'exceeded') {
      return t('dashboard.budgetStatusExceeded');
    }
    if (budgetStatus === 'warning') {
      return t('dashboard.budgetStatusWarning');
    }
    return t('dashboard.budgetStatusBalanced');
  }, [budgetStatus, t]);

  const loadExtraMetrics = useCallback(async () => {
    if (!user?.uid) {
      setMetricsLoading(false);
      return;
    }

    setMetricsLoading(true);

    try {
      const [payments, subscriptions, goals] = await Promise.all([
        plannedPaymentService.readAll(user.uid),
        subscriptionService.readAll(user.uid),
        Promise.resolve(PlannedExpensesService.readAll(user.uid)),
      ]);

      const unpaidUpcoming = payments.filter((payment: PlannedPayment) => {
        if (payment.isPaid) {
          return false;
        }
        const due = new Date(payment.dueDate);
        due.setHours(0, 0, 0, 0);
        return !Number.isNaN(due.getTime());
      });

      setUpcomingPaymentCount(unpaidUpcoming.length);
      setUpcomingPaymentTotal(
        unpaidUpcoming.reduce((sum: number, item: PlannedPayment) => sum + Number(item.amount ?? 0), 0),
      );

      const activeSubs = subscriptions.filter((sub: Subscription) => sub.isActive);
      setActiveSubscriptionCount(activeSubs.length);
      setSubscriptionMonthlyTotal(
        activeSubs.reduce((sum: number, item: Subscription) => sum + Number(item.price ?? 0), 0),
      );

      setGoalSavedTotal(
        goals.reduce((sum: number, item: {savedAmount?: number}) => sum + Number(item.savedAmount ?? 0), 0),
      );
      setGoalTargetTotal(
        goals.reduce((sum: number, item: {targetAmount?: number}) => sum + Number(item.targetAmount ?? 0), 0),
      );
    } finally {
      setMetricsLoading(false);
    }
  }, [user?.uid]);

  useFocusEffect(
    useCallback(() => {
      if (!user?.uid) {
        return undefined;
      }

      dispatch(fetchBudgetItems(user.uid));

      const interactionTask = InteractionManager.runAfterInteractions(() => {
        loadExtraMetrics();
        setShowHeavyWidgets(true);
      });

      return () => {
        interactionTask.cancel();
        setShowHeavyWidgets(false);
      };
    }, [dispatch, loadExtraMetrics, user?.uid]),
  );

  useEffect(() => {
    if (!user?.uid || monthlyBudget <= 0 || loading) {
      return;
    }

    const previousTotal = previousExpenseRef.current;

    if (previousTotal !== null) {
      checkAndSendBudgetExceededAlert({
        userId: user.uid,
        totalExpense,
        previousTotalExpense: previousTotal,
        t,
      }).catch(() => {});
    }

    previousExpenseRef.current = totalExpense;
  }, [user?.uid, monthlyBudget, totalExpense, loading, t]);

  const metrics = useMemo(
    () => [
      {
        id: 'budget',
        label: t('dashboard.metricTotalBudget'),
        value:
          monthlyBudget > 0
            ? formatCurrency(monthlyBudget)
            : t('dashboard.budgetNotSet'),
        subtitle: t('dashboard.metricTotalBudgetHint'),
        icon: 'wallet-outline' as const,
        accentColor: colors.primary,
      },
      {
        id: 'expense',
        label: t('dashboard.metricTotalExpense'),
        value: formatCurrency(totalExpense),
        subtitle: t('dashboard.metricTotalExpenseHint'),
        icon: 'trending-down-outline' as const,
        accentColor: colors.expenseRed,
      },
      {
        id: 'remaining',
        label: t('dashboard.metricRemainingBudget'),
        value: formatCurrency(remainingBudget),
        subtitle: t('dashboard.metricRemainingBudgetHint'),
        icon: 'cash-outline' as const,
        accentColor:
          budgetStatus === 'exceeded'
            ? colors.danger
            : budgetStatus === 'warning'
              ? colors.warning
              : colors.accent,
      },
      {
        id: 'upcoming',
        label: t('dashboard.metricUpcomingPayments'),
        value:
          upcomingPaymentCount > 0
            ? formatCurrency(upcomingPaymentTotal)
            : t('dashboard.noUpcomingPayments'),
        subtitle:
          upcomingPaymentCount > 0
            ? t('dashboard.upcomingPaymentsValue', {count: upcomingPaymentCount})
            : t('dashboard.upcomingPaymentsHint'),
        icon: 'calendar-outline' as const,
        accentColor: colors.warning,
        onPress: () => navigation.navigate('Payments'),
      },
      {
        id: 'subscriptions',
        label: t('dashboard.metricActiveSubscriptions'),
        value:
          activeSubscriptionCount > 0
            ? formatCurrency(subscriptionMonthlyTotal)
            : t('dashboard.noActiveSubscriptions'),
        subtitle:
          activeSubscriptionCount > 0
            ? t('dashboard.activeSubscriptionsValue', {
                count: activeSubscriptionCount,
              })
            : t('dashboard.subscriptionsHint'),
        icon: 'repeat-outline' as const,
        accentColor: colors.info,
        onPress: () => navigation.navigate('Subscriptions'),
      },
      {
        id: 'goals',
        label: t('dashboard.metricPlannedGoals'),
        value:
          goalTargetTotal > 0
            ? formatCurrency(goalSavedTotal)
            : t('dashboard.noPlannedGoals'),
        subtitle:
          goalTargetTotal > 0
            ? t('dashboard.plannedGoalsValue', {
                target: formatCurrency(goalTargetTotal),
              })
            : t('dashboard.plannedGoalsHint'),
        icon: 'trophy-outline' as const,
        accentColor: colors.secondary,
        onPress: () => navigation.navigate('PlannedExpenses'),
      },
    ],
    [
      activeSubscriptionCount,
      budgetStatus,
      colors,
      formatCurrency,
      goalSavedTotal,
      goalTargetTotal,
      monthlyBudget,
      navigation,
      remainingBudget,
      subscriptionMonthlyTotal,
      t,
      totalExpense,
      upcomingPaymentCount,
      upcomingPaymentTotal,
    ],
  );

  const handleCalendarItemPress = useCallback(
    (item: BudgetItem) => {
      navigation.navigate('Expenses', {
        screen: 'ExpenseDetail',
        params: {
          expenseId: item.id,
          title: item.title,
        },
      });
    },
    [navigation],
  );

  return (
    <MainContainer>
      <AppHeader title={t('dashboard.title')} subtitle={t('dashboard.subtitle')} />
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}>
        <DashboardHero
          greeting={t('dashboard.greeting', {
            name: user?.displayName || t('dashboard.defaultUser'),
          })}
          subtitle={t('dashboard.heroSubtitle')}
          badgeLabel={t('dashboard.metricsSection')}
        />

        <DashboardCalendar items={items} onItemPress={handleCalendarItemPress} />

        <View style={styles.quickAccessWrap}>
          <QuickAccessPanel />
        </View>

        <BudgetSummaryCard
          monthlyBudget={monthlyBudget}
          totalExpense={totalExpense}
          remainingBudget={remainingBudget}
          formatCurrency={formatCurrency}
        />

        {monthlyBudget > 0 ? (
          <BudgetStatusCard
            title={t('dashboard.monthlyBudget')}
            statusLabel={budgetStatusLabel}
            usageText={t('dashboard.budgetUsage', {
              spent: formatCurrency(totalExpense),
              budget: formatCurrency(monthlyBudget),
              percent: budgetPercent,
            })}
            percent={budgetPercent}
            tone={budgetStatus}
          />
        ) : null}

        {loading || metricsLoading ? (
          <View style={styles.loaderWrap}>
            <ActivityIndicator size="large" color={colors.primary} />
          </View>
        ) : (
          <>
            <Text style={styles.sectionTitle}>{t('dashboard.metricsSection')}</Text>
            <DashboardMetricsGrid metrics={metrics} />
            {showHeavyWidgets ? (
              <>
                <CategorySummary />
                <ExpenseDistributionChart />
              </>
            ) : null}
          </>
        )}

        <Text style={styles.metaText}>
          {isAuthenticated
            ? t('dashboard.lastSync', {
                date: lastSyncedAt
                  ? new Date(lastSyncedAt).toLocaleString(
                      i18n.language === 'tr' ? 'tr-TR' : 'en-US',
                    )
                  : t('common.noneYet'),
              })
            : t('dashboard.syncOnLogin')}
        </Text>
      </ScrollView>
    </MainContainer>
  );
};

export default DashboardScreen;
