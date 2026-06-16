import React, {useMemo} from 'react';
import {ImageBackground, StyleSheet, Text, View} from 'react-native';
import {Ionicons} from '@expo/vector-icons';
import {moderateScale, scale, verticalScale} from 'react-native-size-matters';
import radius from '../constants/radius';
import spacing from '../constants/spacing';
import useTheme from '../hooks/useTheme';
import useTypography from '../hooks/useTypography';

const authBackground = require('../assets/images/app-logo.png');

type Props = {
  title: string;
  subtitle: string;
};

const AuthBrandHeader = ({title, subtitle}: Props) => {
  const {colors} = useTheme();
  const {text: textStyles} = useTypography();

  const styles = useMemo(
    () =>
      StyleSheet.create({
        wrap: {
          alignItems: 'center',
          marginBottom: verticalScale(spacing.sectionGap),
        },
        logoBadge: {
          width: scale(72),
          height: scale(72),
          borderRadius: radius.xl,
          backgroundColor: colors.primaryLight,
          alignItems: 'center',
          justifyContent: 'center',
          marginBottom: verticalScale(18),
        },
        title: {
          ...textStyles.screenTitle,
          textAlign: 'center',
          marginBottom: verticalScale(8),
        },
        subtitle: {
          ...textStyles.body,
          textAlign: 'center',
          paddingHorizontal: scale(12),
        },
        background: {
          opacity: 0.06,
          resizeMode: 'contain',
        },
      }),
    [colors, textStyles],
  );

  return (
    <ImageBackground source={authBackground} style={styles.wrap} imageStyle={styles.background}>
      <View style={styles.logoBadge}>
        <Ionicons name="wallet" size={moderateScale(34)} color={colors.primary} />
      </View>
      <Text style={styles.title}>{title}</Text>
      <Text style={styles.subtitle}>{subtitle}</Text>
    </ImageBackground>
  );
};

export default AuthBrandHeader;
