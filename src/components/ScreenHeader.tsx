import React, {useMemo} from 'react';
import {Pressable, StyleSheet, Text, View} from 'react-native';
import {Ionicons} from '@expo/vector-icons';
import {useNavigation} from '@react-navigation/native';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import {useTranslation} from 'react-i18next';
import {moderateScale, scale, verticalScale} from 'react-native-size-matters';
import {FONTS} from '../assets/fonts';
import spacing from '../constants/spacing';
import useTheme from '../hooks/useTheme';

type ScreenHeaderProps = {
  title: string;
  onBackPress?: () => void;
};

const ScreenHeader = ({title, onBackPress}: ScreenHeaderProps) => {
  const navigation = useNavigation();
  const {t} = useTranslation();
  const {colors} = useTheme();
  const insets = useSafeAreaInsets();

  const styles = useMemo(
    () =>
      StyleSheet.create({
        container: {
          backgroundColor: colors.background,
          paddingTop: insets.top + verticalScale(8),
          paddingBottom: verticalScale(12),
          paddingHorizontal: scale(spacing.screenPadding),
          flexDirection: 'row',
          alignItems: 'center',
        },
        backButton: {
          flexDirection: 'row',
          alignItems: 'center',
          paddingVertical: verticalScale(6),
          paddingRight: scale(12),
          minWidth: scale(72),
          gap: scale(2),
        },
        backText: {
          fontFamily: FONTS.semiBold,
          color: colors.primary,
          fontSize: moderateScale(15),
        },
        title: {
          flex: 1,
          fontFamily: FONTS.semiBold,
          color: colors.textPrimary,
          fontSize: moderateScale(18),
          textAlign: 'center',
        },
        spacer: {
          minWidth: scale(72),
        },
      }),
    [colors, insets.top],
  );

  return (
    <View style={styles.container}>
      <Pressable
        onPress={() => {
          if (onBackPress) {
            onBackPress();
            return;
          }
          navigation.goBack();
        }}
        style={styles.backButton}
        hitSlop={12}
        accessibilityRole="button"
        accessibilityLabel={t('common.back')}>
        <Ionicons name="chevron-back" size={moderateScale(22)} color={colors.primary} />
        <Text style={styles.backText}>{t('common.back')}</Text>
      </Pressable>
      <Text style={styles.title} numberOfLines={1}>
        {title}
      </Text>
      <View style={styles.spacer} />
    </View>
  );
};

export default ScreenHeader;
