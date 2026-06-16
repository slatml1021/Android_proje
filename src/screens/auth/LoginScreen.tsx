import React, {useEffect, useMemo} from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import {Controller, useForm} from 'react-hook-form';
import {yupResolver} from '@hookform/resolvers/yup';
import {NativeStackScreenProps} from '@react-navigation/native-stack';
import {showMessage} from 'react-native-flash-message';
import {useTranslation} from 'react-i18next';
import {scale, verticalScale} from 'react-native-size-matters';
import AuthBrandHeader from '../../components/AuthBrandHeader';
import AuthTextInput from '../../components/AuthTextInput';
import CustomButton from '../../components/CustomButton';
import MainContainer from '../../components/MainContainer';
import spacing from '../../constants/spacing';
import {FONTS} from '../../assets/fonts';
import useTheme from '../../hooks/useTheme';
import {AuthStackParamList} from '../../navigation/AuthNavigator';
import {useAppDispatch, useAppSelector} from '../../redux/hooks';
import {
  clearAuthError,
  signInWithEmail,
} from '../../redux/slices/authSlice';
import {DEMO_CREDENTIALS, SHOW_DEMO_LOGIN} from '../../constants/demoAuth';
import {
  createLoginSchema,
  LoginFormValues,
} from '../../validation/schemaFactories';

type Props = NativeStackScreenProps<AuthStackParamList, 'Login'>;

const LoginScreen = ({navigation}: Props) => {
  const {t, i18n} = useTranslation();
  const {colors} = useTheme();
  const dispatch = useAppDispatch();
  const {loading, error} = useAppSelector(state => state.auth);
  const loginSchema = useMemo(() => createLoginSchema(), [i18n.language]);

  const styles = useMemo(
    () =>
      StyleSheet.create({
        flex: {flex: 1},
        scrollContent: {
          flexGrow: 1,
          paddingHorizontal: scale(spacing.screenPadding),
          paddingTop: verticalScale(32),
          paddingBottom: verticalScale(spacing.sectionGap),
          justifyContent: 'center',
        },
        footer: {
          flexDirection: 'row',
          justifyContent: 'center',
          alignItems: 'center',
          marginTop: verticalScale(spacing.sectionGap),
          gap: scale(6),
        },
        footerText: {
          fontFamily: FONTS.regular,
          fontSize: scale(14),
          color: colors.textSecondary,
        },
        linkText: {
          fontFamily: FONTS.semiBold,
          fontSize: scale(14),
          color: colors.primary,
        },
        demoBtn: {
          marginTop: verticalScale(spacing.md),
        },
      }),
    [colors],
  );

  const {
    control,
    handleSubmit,
    formState: {errors},
  } = useForm<LoginFormValues>({
    resolver: yupResolver(loginSchema),
    defaultValues: {email: '', password: ''},
  });

  useEffect(() => {
    if (error) {
      showMessage({
        message: t('auth.loginFailed'),
        description: error,
        type: 'danger',
        backgroundColor: colors.danger,
        color: colors.textLight,
      });
      dispatch(clearAuthError());
    }
  }, [colors, dispatch, error, t]);

  const onSubmit = async (values: LoginFormValues) => {
    try {
      await dispatch(
        signInWithEmail({
          email: values.email,
          password: values.password,
        }),
      ).unwrap();

      showMessage({
        message: t('auth.loginSuccess'),
        description: t('auth.loginSuccessDescription'),
        type: 'success',
        backgroundColor: colors.success,
        color: colors.textLight,
      });
    } catch {
      // Hata Redux state üzerinden gösterilir.
    }
  };

  const onDemoLogin = async () => {
    try {
      await dispatch(
        signInWithEmail({
          email: DEMO_CREDENTIALS.email,
          password: DEMO_CREDENTIALS.password,
        }),
      ).unwrap();

      showMessage({
        message: t('auth.loginSuccess'),
        description: t('auth.demoLoginSuccessDescription'),
        type: 'success',
        backgroundColor: colors.success,
        color: colors.textLight,
      });
    } catch {
      // Hata Redux state üzerinden gösterilir.
    }
  };

  return (
    <MainContainer edges={['top', 'left', 'right', 'bottom']}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled">
          <AuthBrandHeader
            title={t('auth.welcomeTitle')}
            subtitle={t('auth.welcomeSubtitle')}
          />

          <Controller
            control={control}
            name="email"
            render={({field: {onChange, onBlur, value}}) => (
              <AuthTextInput
                label={t('auth.email')}
                placeholder={t('auth.emailPlaceholder')}
                keyboardType="email-address"
                autoCapitalize="none"
                autoCorrect={false}
                leftIcon="mail-outline"
                onBlur={onBlur}
                onChangeText={onChange}
                value={value}
                error={errors.email?.message}
              />
            )}
          />

          <Controller
            control={control}
            name="password"
            render={({field: {onChange, onBlur, value}}) => (
              <AuthTextInput
                label={t('auth.password')}
                placeholder={t('auth.passwordPlaceholder')}
                secureTextEntry
                leftIcon="lock-closed-outline"
                onBlur={onBlur}
                onChangeText={onChange}
                value={value}
                error={errors.password?.message}
              />
            )}
          />

          <CustomButton
            title={t('auth.signIn')}
            onPress={handleSubmit(onSubmit)}
            loading={loading}
            disabled={loading}
          />

          {SHOW_DEMO_LOGIN ? (
            <CustomButton
              title={t('auth.demoLogin')}
              variant="outline"
              onPress={onDemoLogin}
              disabled={loading}
              style={styles.demoBtn}
            />
          ) : null}

          <View style={styles.footer}>
            <Text style={styles.footerText}>{t('auth.noAccount')}</Text>
            <Pressable onPress={() => navigation.navigate('Register')}>
              <Text style={styles.linkText}>{t('auth.signUp')}</Text>
            </Pressable>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </MainContainer>
  );
};

export default LoginScreen;
