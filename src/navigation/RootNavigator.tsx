import React from 'react';
import AuthNavigator from './AuthNavigator';
import MainDrawerNavigator from './MainDrawerNavigator';
import {useAppSelector} from '../redux/hooks';

const RootNavigator = () => {
  const isAuthenticated = useAppSelector(state => state.auth.isAuthenticated);

  return isAuthenticated ? <MainDrawerNavigator /> : <AuthNavigator />;
};

export default RootNavigator;
