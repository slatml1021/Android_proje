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
  signUpWithEmail,
} from '../../redux/slices/authSlice';
import {
  createRegisterSchema,
  RegisterFormValues,
} from '../../validation/schemaFactories';

type Props = NativeStackScreenProps<AuthStackParamList, 'Register'>;

const RegisterScreen = ({navigation}: Props) => {
  const {t, i18n} = useTranslation();
  const {colors} = useTheme();
  const dispatch = useAppDispatch();
  const {loading, error} = useAppSelector(state => state.auth);
  const registerSchema = useMemo(
    () => createRegisterSchema(),
    [i18n.language],
  );

  const styles = useMemo(
    () =>
      StyleSheet.create({
        flex: {flex: 1},
        scrollContent: {
          flexGrow: 1,
          paddingHorizontal: scale(spacing.screenPadding),
          paddingTop: verticalScale(24),
          paddingBottom: verticalScale(spacing.sectionGap),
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
      }),
    [colors],
  );

  const {
    control,
    handleSubmit,
    formState: {errors},
  } = useForm<RegisterFormValues>({
    resolver: yupResolver(registerSchema),
    defaultValues: {
      displayName: '',
      email: '',
      password: '',
      confirmPassword: '',
    },
  });

  useEffect(() => {
    if (error) {
      showMessage({
        message: t('auth.registerFailed'),
        description: error,
        type: 'danger',
        backgroundColor: colors.danger,
        color: colors.textLight,
      });
      dispatch(clearAuthError());
    }
  }, [colors, dispatch, error, t]);

  const onSubmit = async (values: RegisterFormValues) => {
    try {
      await dispatch(
        signUpWithEmail({
          email: values.email,
          password: values.password,
          displayName: values.displayName,
        }),
      ).unwrap();

      showMessage({
        message: t('auth.registerSuccess'),
        description: t('auth.registerSuccessDescription'),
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
            title={t('auth.registerTitle')}
            subtitle={t('auth.registerSubtitle')}
          />

          <Controller
            control={control}
            name="displayName"
            render={({field: {onChange, onBlur, value}}) => (
              <AuthTextInput
                label={t('auth.displayName')}
                placeholder={t('auth.displayNamePlaceholder')}
                autoCapitalize="words"
                leftIcon="person-outline"
                onBlur={onBlur}
                onChangeText={onChange}
                value={value}
                error={errors.displayName?.message}
              />
            )}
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

          <Controller
            control={control}
            name="confirmPassword"
            render={({field: {onChange, onBlur, value}}) => (
              <AuthTextInput
                label={t('auth.confirmPassword')}
                placeholder={t('auth.confirmPasswordPlaceholder')}
                secureTextEntry
                leftIcon="shield-checkmark-outline"
                onBlur={onBlur}
                onChangeText={onChange}
                value={value}
                error={errors.confirmPassword?.message}
              />
            )}
          />

          <CustomButton
            title={t('auth.signUp')}
            onPress={handleSubmit(onSubmit)}
            loading={loading}
            disabled={loading}
          />

          <View style={styles.footer}>
            <Text style={styles.footerText}>{t('auth.hasAccount')}</Text>
            <Pressable onPress={() => navigation.navigate('Login')}>
              <Text style={styles.linkText}>{t('auth.signIn')}</Text>
            </Pressable>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </MainContainer>
  );
};

export default RegisterScreen;
