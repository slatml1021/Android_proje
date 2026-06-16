import React, {useMemo} from 'react';
import {StyleSheet} from 'react-native';
import {createBottomTabNavigator} from '@react-navigation/bottom-tabs';
import {NavigatorScreenParams} from '@react-navigation/native';
import {Ionicons} from '@expo/vector-icons';
import {useTranslation} from 'react-i18next';
import {moderateScale, verticalScale} from 'react-native-size-matters';
import {FONTS} from '../assets/fonts';
import useTheme from '../hooks/useTheme';
import HomeStackNavigator, {HomeStackParamList} from './HomeStackNavigator';
import ExpenseStackNavigator, {ExpenseStackParamList} from './ExpenseStackNavigator';
import PlannedPaymentsScreen from '../screens/main/PlannedPaymentsScreen';
import SubscriptionsScreen from '../screens/main/SubscriptionsScreen';
import ProfileScreen from '../screens/main/ProfileScreen';

export type TabParamList = {
  Home: NavigatorScreenParams<HomeStackParamList> | undefined;
  Expenses: NavigatorScreenParams<ExpenseStackParamList> | undefined;
  Payments: undefined;
  Subscriptions: undefined;
  Profile: undefined;
};

const Tab = createBottomTabNavigator<TabParamList>();

const TAB_ICONS: Record<
  keyof TabParamList,
  {focused: keyof typeof Ionicons.glyphMap; unfocused: keyof typeof Ionicons.glyphMap}
> = {
  Home: {focused: 'home', unfocused: 'home-outline'},
  Expenses: {focused: 'wallet', unfocused: 'wallet-outline'},
  Payments: {focused: 'calendar', unfocused: 'calendar-outline'},
  Subscriptions: {focused: 'repeat', unfocused: 'repeat-outline'},
  Profile: {focused: 'person', unfocused: 'person-outline'},
};

const TabNavigator = () => {
  const {t} = useTranslation();
  const {colors} = useTheme();

  const styles = useMemo(
    () =>
      StyleSheet.create({
        tabBar: {
          backgroundColor: colors.tabBarBackground,
          borderTopColor: colors.tabBarBorder,
          borderTopWidth: 1,
          height: verticalScale(64),
          paddingBottom: verticalScale(8),
          paddingTop: verticalScale(6),
        },
        tabBarLabel: {
          fontFamily: FONTS.semiBold,
          fontSize: moderateScale(10),
        },
      }),
    [colors],
  );

  return (
    <Tab.Navigator
      screenOptions={({route}) => ({
        headerShown: false,
        tabBarActiveTintColor: colors.tabBarActive,
        tabBarInactiveTintColor: colors.tabBarInactive,
        tabBarStyle: styles.tabBar,
        tabBarLabelStyle: styles.tabBarLabel,
        tabBarIcon: ({color, focused}) => {
          const icons = TAB_ICONS[route.name as keyof TabParamList];
          const iconName = focused ? icons.focused : icons.unfocused;
          return <Ionicons name={iconName} size={moderateScale(22)} color={color} />;
        },
      })}>
      <Tab.Screen
        name="Home"
        component={HomeStackNavigator}
        options={{tabBarLabel: t('tabs.home')}}
      />
      <Tab.Screen
        name="Expenses"
        component={ExpenseStackNavigator}
        options={{tabBarLabel: t('tabs.expenses')}}
      />
      <Tab.Screen
        name="Payments"
        component={PlannedPaymentsScreen}
        options={{tabBarLabel: t('tabs.payments')}}
      />
      <Tab.Screen
        name="Subscriptions"
        component={SubscriptionsScreen}
        options={{tabBarLabel: t('tabs.subscriptions')}}
      />
      <Tab.Screen
        name="Profile"
        component={ProfileScreen}
        options={{tabBarLabel: t('tabs.profile')}}
      />
    </Tab.Navigator>
  );
};

export default TabNavigator;
