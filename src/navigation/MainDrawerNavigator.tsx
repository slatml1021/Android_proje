import React, {useMemo} from 'react';
import {StyleSheet} from 'react-native';
import {createDrawerNavigator} from '@react-navigation/drawer';
import {moderateScale, scale} from 'react-native-size-matters';
import useTheme from '../hooks/useTheme';
import TabNavigator from './TabNavigator';
import CustomDrawerContent from './CustomDrawerContent';
import PhotoLocationStackNavigator from './PhotoLocationStackNavigator';
import SettingsScreen from '../screens/main/SettingsScreen';
import LanguageSettingsScreen from '../screens/main/LanguageSettingsScreen';

export type DrawerParamList = {
  MainApp: undefined;
  PhotoLocation: undefined;
  Settings: undefined;
  LanguageSettings: undefined;
};

const Drawer = createDrawerNavigator<DrawerParamList>();

const MainDrawerNavigator = () => {
  const {colors} = useTheme();

  const styles = useMemo(
    () =>
      StyleSheet.create({
        drawerStyle: {
          backgroundColor: colors.surface,
          width: scale(300),
        },
      }),
    [colors],
  );

  return (
    <Drawer.Navigator
      drawerContent={props => <CustomDrawerContent {...props} />}
      screenOptions={{
        headerShown: false,
        drawerActiveTintColor: colors.primary,
        drawerInactiveTintColor: colors.textSecondary,
        drawerStyle: styles.drawerStyle,
        swipeEnabled: true,
        drawerType: 'front',
      }}>
      <Drawer.Screen name="MainApp" component={TabNavigator} />
      <Drawer.Screen name="PhotoLocation" component={PhotoLocationStackNavigator} />
      <Drawer.Screen name="Settings" component={SettingsScreen} />
      <Drawer.Screen
        name="LanguageSettings"
        component={LanguageSettingsScreen}
        options={{
          drawerItemStyle: {display: 'none'},
          headerShown: false,
        }}
      />
    </Drawer.Navigator>
  );
};

export default MainDrawerNavigator;
