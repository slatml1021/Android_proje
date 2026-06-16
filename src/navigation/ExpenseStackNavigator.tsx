import React from 'react';
import {createNativeStackNavigator} from '@react-navigation/native-stack';
import {useTranslation} from 'react-i18next';
import ScreenHeader from '../components/ScreenHeader';
import ExpensesScreen from '../screens/main/ExpensesScreen';
import AddExpenseScreen from '../screens/main/AddExpenseScreen';
import EditExpenseScreen from '../screens/main/EditExpenseScreen';
import ExpenseDetailScreen from '../screens/main/ExpenseDetailScreen';
import AddIncomeScreen from '../screens/main/AddIncomeScreen';

export type ExpenseLocationParam = {
  latitude: number;
  longitude: number;
  label?: string;
};

export type ExpenseStackParamList = {
  ExpensesList: undefined;
  ExpenseDetail: {expenseId: string; title?: string};
  AddExpense: {selectedLocation?: ExpenseLocationParam} | undefined;
  EditExpense: {
    expenseId: string;
    selectedLocation?: ExpenseLocationParam;
  };
  AddIncome: undefined;
};

const Stack = createNativeStackNavigator<ExpenseStackParamList>();

const ExpenseStackNavigator = () => {
  const {t} = useTranslation();

  return (
    <Stack.Navigator
      screenOptions={{
        headerShown: false,
        gestureEnabled: true,
        animation: 'slide_from_right',
      }}>
      <Stack.Screen name="ExpensesList" component={ExpensesScreen} />
      <Stack.Screen
        name="ExpenseDetail"
        component={ExpenseDetailScreen}
        options={{
          headerShown: true,
          header: () => <ScreenHeader title={t('expenses.detailTitle')} />,
        }}
      />
      <Stack.Screen
        name="AddExpense"
        component={AddExpenseScreen}
        options={{
          headerShown: true,
          header: () => <ScreenHeader title={t('expenses.newExpense')} />,
        }}
      />
      <Stack.Screen
        name="EditExpense"
        component={EditExpenseScreen}
        options={{
          headerShown: true,
          header: () => <ScreenHeader title={t('expenses.editExpense')} />,
        }}
      />
      <Stack.Screen
        name="AddIncome"
        component={AddIncomeScreen}
        options={{
          headerShown: true,
          header: () => <ScreenHeader title={t('income.addTitle')} />,
        }}
      />
    </Stack.Navigator>
  );
};

export default ExpenseStackNavigator;
