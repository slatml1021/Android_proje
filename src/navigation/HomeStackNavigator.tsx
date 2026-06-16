import React from 'react';
import {createNativeStackNavigator} from '@react-navigation/native-stack';
import {useTranslation} from 'react-i18next';
import ScreenHeader from '../components/ScreenHeader';
import DashboardScreen from '../screens/DashboardScreen';
import PlannedExpensesScreen from '../screens/Harcamalar/PlannedExpensesScreen';
import AddIncomeScreen from '../screens/main/AddIncomeScreen';

export type HomeStackParamList = {
  Dashboard: undefined;
  PlannedExpenses: undefined;
  AddIncome: undefined;
};

const Stack = createNativeStackNavigator<HomeStackParamList>();

const HomeStackNavigator = () => {
  const {t} = useTranslation();

  return (
    <Stack.Navigator screenOptions={{headerShown: false}}>
      <Stack.Screen name="Dashboard" component={DashboardScreen} />
      <Stack.Screen
        name="PlannedExpenses"
        component={PlannedExpensesScreen}
        options={{
          headerShown: true,
          header: () => (
            <ScreenHeader title={t('dashboard.plannedExpensesTitle')} />
          ),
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

export default HomeStackNavigator;
