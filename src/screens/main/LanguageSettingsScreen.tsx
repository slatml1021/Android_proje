import React, {useMemo} from 'react';
import {ScrollView, StyleSheet, Text} from 'react-native';
import {useNavigation} from '@react-navigation/native';
import {DrawerNavigationProp} from '@react-navigation/drawer';
import {useTranslation} from 'react-i18next';
import {moderateScale, scale, verticalScale} from 'react-native-size-matters';
import LanguageSelector from '../../components/LanguageSelector';
import MainContainer from '../../components/MainContainer';
import ScreenHeader from '../../components/ScreenHeader';
import useTheme from '../../hooks/useTheme';
import {DrawerParamList} from '../../navigation/MainDrawerNavigator';

const LanguageSettingsScreen = () => {
  const navigation = useNavigation<DrawerNavigationProp<DrawerParamList>>();
  const {t} = useTranslation();
  const {colors} = useTheme();

  const styles = useMemo(
    () =>
      StyleSheet.create({
        content: {
          padding: scale(16),
          paddingBottom: verticalScale(40),
        },
        title: {
          fontSize: moderateScale(24),
          fontWeight: '700',
          color: colors.textPrimary,
          marginBottom: verticalScale(8),
        },
        subtitle: {
          fontSize: moderateScale(14),
          color: colors.textSecondary,
          marginBottom: verticalScale(20),
        },
      }),
    [colors],
  );

  return (
    <MainContainer>
      <ScreenHeader
        title={t('settings.language')}
        onBackPress={() => navigation.navigate('Settings')}
      />
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.title}>{t('settings.language')}</Text>
        <Text style={styles.subtitle}>{t('settings.languageDescription')}</Text>
        <LanguageSelector />
      </ScrollView>
    </MainContainer>
  );
};

export default LanguageSettingsScreen;
