import React, {useMemo} from 'react';
import {Pressable, StyleSheet, Text, View} from 'react-native';
import ActionSheet, {SheetManager, SheetProps} from 'react-native-actions-sheet';
import {useTranslation} from 'react-i18next';
import {moderateScale, scale, verticalScale} from 'react-native-size-matters';
import {showMessage} from 'react-native-flash-message';
import useTheme from '../hooks/useTheme';
import {changeAppLanguage} from '../i18n';
import {useAppDispatch} from '../redux/hooks';
import {setLanguage} from '../redux/slices/settingsSlice';

const LANGUAGES = [
  {code: 'tr', labelKey: 'settings.languageTurkish'},
  {code: 'en', labelKey: 'settings.languageEnglish'},
] as const;

const LanguageSheet = (_props: SheetProps) => {
  const {t, i18n} = useTranslation();
  const {colors} = useTheme();
  const dispatch = useAppDispatch();

  const styles = useMemo(
    () =>
      StyleSheet.create({
        container: {
          paddingHorizontal: scale(20),
          paddingTop: verticalScale(12),
          paddingBottom: verticalScale(24),
          backgroundColor: colors.surface,
        },
        title: {
          fontSize: moderateScale(18),
          fontWeight: '700',
          color: colors.textPrimary,
          marginBottom: verticalScale(16),
        },
        option: {
          paddingVertical: verticalScale(14),
          paddingHorizontal: scale(12),
          borderRadius: scale(10),
          marginBottom: verticalScale(8),
          borderWidth: 1,
          borderColor: colors.border,
          backgroundColor: colors.surface,
        },
        optionSelected: {
          borderColor: colors.primary,
          backgroundColor: colors.primaryLight,
        },
        optionText: {
          fontSize: moderateScale(16),
          color: colors.textPrimary,
        },
        optionTextSelected: {
          color: colors.primary,
          fontWeight: '700',
        },
      }),
    [colors],
  );

  const handleSelectLanguage = async (languageCode: string) => {
    if (languageCode !== i18n.language) {
      await changeAppLanguage(languageCode);
      dispatch(setLanguage(languageCode));

      showMessage({
        message: t('settings.languageChanged'),
        description: t('settings.languageChangedDescription'),
        type: 'success',
        backgroundColor: colors.success,
        color: colors.textLight,
      });
    }

    SheetManager.hide('language-sheet');
  };

  return (
    <ActionSheet gestureEnabled containerStyle={{backgroundColor: colors.surface}}>
      <View style={styles.container}>
        <Text style={styles.title}>{t('settings.selectLanguage')}</Text>
        {LANGUAGES.map(language => {
          const isSelected = i18n.language === language.code;

          return (
            <Pressable
              key={language.code}
              style={[styles.option, isSelected && styles.optionSelected]}
              onPress={() => handleSelectLanguage(language.code)}>
              <Text
                style={[
                  styles.optionText,
                  isSelected && styles.optionTextSelected,
                ]}>
                {t(language.labelKey)}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </ActionSheet>
  );
};

export default LanguageSheet;
