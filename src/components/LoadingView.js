import React from 'react';
import {ActivityIndicator, StyleSheet, Text, View} from 'react-native';
import {moderateScale, scale, verticalScale} from 'react-native-size-matters';
import useTheme from '../hooks/useTheme';

const LoadingView = ({message}) => {
  const {colors} = useTheme();

  return (
    <View style={styles.wrap}>
      <ActivityIndicator size="large" color={colors.primary} />
      {message ? (
        <Text style={[styles.text, {color: colors.textSecondary}]}>
          {message}
        </Text>
      ) : null}
    </View>
  );
};

const styles = StyleSheet.create({
  wrap: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: scale(24),
    gap: verticalScale(12),
  },
  text: {
    fontSize: moderateScale(14),
  },
});

export default LoadingView;
