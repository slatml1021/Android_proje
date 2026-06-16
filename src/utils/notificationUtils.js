import {Platform} from 'react-native';
import * as Notifications from 'expo-notifications';
import {TRANSACTION_TYPES} from '../constants/transactionTypes';
import {getAllBudgetItems, getBudgetSettings} from '../services/database/sqliteDatabase';

export const BUDGET_ALERT_THRESHOLD = 0.8;
export const BUDGET_ALERT_CHANNEL_ID = 'budget-alerts';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

export const calculateTotalExpense = items =>
  items
    .filter(item => item.type !== TRANSACTION_TYPES.INCOME)
    .reduce((sum, item) => sum + Number(item.amount ?? 0), 0);

export const getBudgetUsageStatus = ({monthlyBudget, totalExpense}) => {
  if (!monthlyBudget || monthlyBudget <= 0) {
    return 'normal';
  }

  const usageRatio = Number(totalExpense ?? 0) / monthlyBudget;

  if (usageRatio > 1) {
    return 'exceeded';
  }

  if (usageRatio >= BUDGET_ALERT_THRESHOLD) {
    return 'warning';
  }

  return 'normal';
};

export const shouldTriggerBudgetAlert = ({
  monthlyBudget,
  previousTotalExpense,
  newExpenseAmount,
}) => {
  if (!monthlyBudget || monthlyBudget <= 0) {
    return false;
  }

  const threshold = monthlyBudget * BUDGET_ALERT_THRESHOLD;
  const newTotalExpense = previousTotalExpense + Number(newExpenseAmount ?? 0);

  return (
    previousTotalExpense <= threshold &&
    newTotalExpense > threshold
  );
};

export const shouldTriggerBudgetExceededAlert = ({
  monthlyBudget,
  previousTotalExpense,
  newTotalExpense,
}) => {
  if (!monthlyBudget || monthlyBudget <= 0) {
    return false;
  }

  const previous = Number(previousTotalExpense ?? 0);
  const current = Number(newTotalExpense ?? previous);

  return previous <= monthlyBudget && current > monthlyBudget;
};

export const initializeNotifications = async () => {
  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync(BUDGET_ALERT_CHANNEL_ID, {
      name: 'Bütçe Uyarıları',
      importance: Notifications.AndroidImportance.HIGH,
      vibrationPattern: [0, 250, 250, 250],
      lightColor: '#2563EB',
    });
  }

  const {status: existingStatus} = await Notifications.getPermissionsAsync();
  let finalStatus = existingStatus;

  if (existingStatus !== 'granted') {
    const {status} = await Notifications.requestPermissionsAsync();
    finalStatus = status;
  }

  return finalStatus === 'granted';
};

export const sendBudgetThresholdNotification = async ({
  monthlyBudget,
  totalExpense,
  t,
}) => {
  const usagePercent = Math.round((totalExpense / monthlyBudget) * 100);

  await Notifications.scheduleNotificationAsync({
    content: {
      title: t('notifications.budgetAlertTitle'),
      body: t('notifications.budgetAlertBody', {
        percent: usagePercent,
        spent: totalExpense.toFixed(2),
        budget: monthlyBudget.toFixed(2),
      }),
      sound: true,
      ...(Platform.OS === 'android' && {
        channelId: BUDGET_ALERT_CHANNEL_ID,
      }),
    },
    trigger: null,
  });
};

export const sendBudgetExceededNotification = async ({
  monthlyBudget,
  totalExpense,
  t,
}) => {
  const overAmount = (totalExpense - monthlyBudget).toFixed(2);

  await Notifications.scheduleNotificationAsync({
    content: {
      title: t('notifications.budgetExceededTitle'),
      body: t('notifications.budgetExceededBody', {
        spent: totalExpense.toFixed(2),
        budget: monthlyBudget.toFixed(2),
        over: overAmount,
      }),
      sound: true,
      ...(Platform.OS === 'android' && {
        channelId: BUDGET_ALERT_CHANNEL_ID,
      }),
    },
    trigger: null,
  });
};

export const checkAndSendBudgetExceededAlert = async ({
  userId,
  totalExpense,
  previousTotalExpense,
  t,
}) => {
  const {monthlyBudget} = getBudgetSettings(userId);
  const currentTotal =
    totalExpense ?? calculateTotalExpense(getAllBudgetItems(userId));
  const previousTotal = previousTotalExpense ?? currentTotal;

  if (
    !shouldTriggerBudgetExceededAlert({
      monthlyBudget,
      previousTotalExpense: previousTotal,
      newTotalExpense: currentTotal,
    })
  ) {
    return false;
  }

  await sendBudgetExceededNotification({
    monthlyBudget,
    totalExpense: currentTotal,
    t,
  });

  return true;
};

export const checkAndSendBudgetAlert = async ({
  userId,
  expenseAmount,
  t,
}) => {
  const {monthlyBudget} = getBudgetSettings(userId);
  const previousTotalExpense = calculateTotalExpense(getAllBudgetItems(userId));
  const newTotalExpense = previousTotalExpense + Number(expenseAmount ?? 0);

  let alertSent = false;

  if (
    shouldTriggerBudgetAlert({
      monthlyBudget,
      previousTotalExpense,
      newExpenseAmount: expenseAmount,
    })
  ) {
    await sendBudgetThresholdNotification({
      monthlyBudget,
      totalExpense: newTotalExpense,
      t,
    });
    alertSent = true;
  }

  const exceededSent = await checkAndSendBudgetExceededAlert({
    userId,
    totalExpense: newTotalExpense,
    previousTotalExpense,
    t,
  });

  return alertSent || exceededSent;
};

export default {
  BUDGET_ALERT_THRESHOLD,
  BUDGET_ALERT_CHANNEL_ID,
  calculateTotalExpense,
  getBudgetUsageStatus,
  shouldTriggerBudgetAlert,
  shouldTriggerBudgetExceededAlert,
  initializeNotifications,
  sendBudgetThresholdNotification,
  sendBudgetExceededNotification,
  checkAndSendBudgetAlert,
  checkAndSendBudgetExceededAlert,
};
