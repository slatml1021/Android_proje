import React, {useMemo} from 'react';
import {Pressable, StyleSheet, Text, View} from 'react-native';
import {DrawerActions, useNavigation} from '@react-navigation/native';
import {Ionicons} from '@expo/vector-icons';
import {moderateScale, scale, verticalScale} from 'react-native-size-matters';
import {FONTS} from '../assets/fonts';
import spacing from '../constants/spacing';
import useTheme from '../hooks/useTheme';

type Props = {
  title: string;
  subtitle?: string;
  showMenu?: boolean;
};

const AppHeader = ({title, subtitle, showMenu = true}: Props) => {
  const navigation = useNavigation();
  const {colors} = useTheme();

  const styles = useMemo(
    () =>
      StyleSheet.create({
        container: {
          backgroundColor: colors.background,
          paddingTop: verticalScale(8),
          paddingBottom: verticalScale(12),
          paddingHorizontal: scale(spacing.screenPadding),
        },
        row: {
          flexDirection: 'row',
          alignItems: 'center',
          gap: scale(12),
        },
        menuButton: {
          width: scale(40),
          height: scale(40),
          borderRadius: scale(12),
          backgroundColor: colors.surface,
          borderWidth: 1,
          borderColor: colors.border,
          alignItems: 'center',
          justifyContent: 'center',
        },
        textWrap: {flex: 1},
        title: {
          fontFamily: FONTS.bold,
          fontSize: moderateScale(22),
          color: colors.textPrimary,
        },
        subtitle: {
          fontFamily: FONTS.regular,
          fontSize: moderateScale(13),
          color: colors.textSecondary,
          marginTop: verticalScale(2),
        },
      }),
    [colors],
  );

  const openDrawer = () => {
    navigation.dispatch(DrawerActions.openDrawer());
  };

  return (
    <View style={styles.container}>
      <View style={styles.row}>
        {showMenu ? (
          <Pressable
            style={styles.menuButton}
            onPress={openDrawer}
            accessibilityRole="button"
            accessibilityLabel={title}>
            <Ionicons name="menu" size={moderateScale(22)} color={colors.primary} />
          </Pressable>
        ) : null}
        <View style={styles.textWrap}>
          <Text style={styles.title} numberOfLines={1}>
            {title}
          </Text>
          {subtitle ? (
            <Text style={styles.subtitle} numberOfLines={2}>
              {subtitle}
            </Text>
          ) : null}
        </View>
      </View>
    </View>
  );
};

export default AppHeader;
