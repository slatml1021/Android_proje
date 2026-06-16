import React from 'react';
import {createNativeStackNavigator} from '@react-navigation/native-stack';
import PhotoLocationScreen from '../screens/main/PhotoLocationScreen';
import MapPickerScreen from '../screens/main/MapPickerScreen';

export type PhotoLocationStackParamList = {
  PhotoLocation: undefined;
  MapPicker: undefined;
};

const Stack = createNativeStackNavigator<PhotoLocationStackParamList>();

const PhotoLocationStackNavigator = () => (
  <Stack.Navigator
    screenOptions={{
      headerShown: false,
      gestureEnabled: true,
      animation: 'slide_from_right',
    }}>
    <Stack.Screen name="PhotoLocation" component={PhotoLocationScreen} />
    <Stack.Screen name="MapPicker" component={MapPickerScreen} />
  </Stack.Navigator>
);

export default PhotoLocationStackNavigator;
