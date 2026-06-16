import {DrawerActions, useNavigation} from '@react-navigation/native';

export const useDrawerNavigation = () => {
  const navigation = useNavigation();

  const openDrawer = () => {
    navigation.dispatch(DrawerActions.openDrawer());
  };

  const goToDrawerScreen = (screen: 'PhotoLocation' | 'Settings' | 'MainApp' | 'LanguageSettings') => {
    navigation.dispatch(DrawerActions.jumpTo(screen));
  };

  return {openDrawer, goToDrawerScreen};
};
