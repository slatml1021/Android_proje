import React from 'react';
import {createNativeStackNavigator} from '@react-navigation/native-stack';
import {useTranslation} from 'react-i18next';
import ScreenHeader from '../components/ScreenHeader';
import {BudgetItem} from '../redux/types';
import HarcamalarScreen from '../screens/Harcamalar/HarcamalarScreen';
import AddExpenseScreen from '../screens/Harcamalar/AddExpenseScreen';
import RemindersScreen from '../screens/Harcamalar/RemindersScreen';
import PlannedExpensesScreen from '../screens/Harcamalar/PlannedExpensesScreen';

export type HarcamalarStackParamList = {
  HarcamalarList: undefined;
  AddExpense: {editItem?: BudgetItem} | undefined;
  Reminders: undefined;
  PlannedExpenses: undefined;
};

const Stack = createNativeStackNavigator<HarcamalarStackParamList>();

const HarcamalarNavigator = () => {
  const {t} = useTranslation();

  return (
    <Stack.Navigator
      screenOptions={{
        headerShown: false,
        gestureEnabled: true,
        animation: 'slide_from_right',
      }}>
      <Stack.Screen name="HarcamalarList" component={HarcamalarScreen} />
      <Stack.Screen
        name="AddExpense"
        component={AddExpenseScreen}
        options={({route}) => ({
          headerShown: true,
          header: () => (
            <ScreenHeader
              title={
                route.params?.editItem
                  ? t('expenses.editExpense')
                  : t('expenses.newExpense')
              }
            />
          ),
        })}
      />
      <Stack.Screen
        name="Reminders"
        component={RemindersScreen}
        options={{
          headerShown: true,
          header: () => <ScreenHeader title={t('reminders.title')} />,
        }}
      />
      <Stack.Screen
        name="PlannedExpenses"
        component={PlannedExpensesScreen}
        options={{
          headerShown: true,
          header: () => <ScreenHeader title={t('plannedExpenses.title')} />,
        }}
      />
    </Stack.Navigator>
  );
};

export default HarcamalarNavigator;
