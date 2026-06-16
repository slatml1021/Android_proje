import React from 'react';
import {Pressable, StyleSheet, Text, View} from 'react-native';
import {SheetManager} from 'react-native-actions-sheet';
import {moderateScale, scale, verticalScale} from 'react-native-size-matters';
import {useTranslation} from 'react-i18next';
import useTheme from '../hooks/useTheme';

const LanguageSelector = ({style = undefined}) => {
  const {t, i18n} = useTranslation();
  const {colors} = useTheme();

  const openLanguageSheet = () => {
    SheetManager.show('language-sheet');
  };

  return (
    <Pressable
      onPress={openLanguageSheet}
      style={[
        styles.container,
        {backgroundColor: colors.surface, borderColor: colors.border},
        style,
      ]}>
      <View>
        <Text style={[styles.label, {color: colors.textPrimary}]}>
          {t('settings.language')}
        </Text>
        <Text style={[styles.value, {color: colors.textSecondary}]}>
          {i18n.language === 'tr' ? t('settings.turkish') : t('settings.english')}
        </Text>
      </View>
      <Text style={[styles.chevron, {color: colors.primary}]}>›</Text>
    </Pressable>
  );
};

const styles = StyleSheet.create({
  container: {
    borderRadius: scale(14),
    borderWidth: 1,
    padding: scale(16),
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  label: {
    fontSize: moderateScale(16),
    fontWeight: '600',
  },
  value: {
    fontSize: moderateScale(13),
    marginTop: verticalScale(4),
  },
  chevron: {
    fontSize: moderateScale(24),
    fontWeight: '700',
  },
});

export default LanguageSelector;
