import React, {useCallback, useEffect, useMemo, useState} from 'react';
import {
  ActivityIndicator,
  FlatList,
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
import {useFocusEffect} from '@react-navigation/native';
import {showMessage} from 'react-native-flash-message';
import {useTranslation} from 'react-i18next';
import {moderateScale, scale, verticalScale} from 'react-native-size-matters';
import AuthTextInput from '../../components/AuthTextInput';
import MainContainer from '../../components/MainContainer';
import useTheme from '../../hooks/useTheme';
import {useAppSelector} from '../../redux/hooks';
import {PlannedExpense} from '../../redux/types/plannedExpense';
import PlannedExpensesService from '../../services/database/plannedExpensesService';
import {
  createPlannedExpenseSchema,
  PlannedExpenseFormValues,
} from '../../validation/schemaFactories';

const PlannedExpensesScreen = () => {
  const {t, i18n} = useTranslation();
  const {colors} = useTheme();
  const {user} = useAppSelector(state => state.auth);
  const [goals, setGoals] = useState<PlannedExpense[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const styles = useMemo(
    () =>
      StyleSheet.create({
        flex: {flex: 1},
        scrollContent: {
          paddingHorizontal: scale(16),
          paddingTop: verticalScale(16),
          paddingBottom: verticalScale(24),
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
          lineHeight: moderateScale(20),
          marginBottom: verticalScale(20),
        },
        formCard: {
          backgroundColor: colors.surface,
          borderRadius: scale(12),
          padding: scale(16),
          borderWidth: 1,
          borderColor: colors.border,
          marginBottom: verticalScale(24),
        },
        submitButton: {
          backgroundColor: colors.primary,
          borderRadius: scale(12),
          paddingVertical: verticalScale(14),
          alignItems: 'center',
          marginTop: verticalScale(4),
        },
        buttonDisabled: {opacity: 0.7},
        submitButtonText: {
          color: colors.textLight,
          fontSize: moderateScale(16),
          fontWeight: '700',
        },
        listTitle: {
          fontSize: moderateScale(18),
          fontWeight: '700',
          color: colors.textPrimary,
          marginBottom: verticalScale(12),
        },
        emptyText: {
          fontSize: moderateScale(14),
          color: colors.textMuted,
          textAlign: 'center',
          paddingVertical: verticalScale(16),
        },
        goalCard: {
          backgroundColor: colors.surface,
          borderRadius: scale(12),
          padding: scale(16),
          borderWidth: 1,
          borderColor: colors.border,
          marginBottom: verticalScale(12),
        },
        goalHeader: {
          flexDirection: 'row',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: verticalScale(6),
        },
        goalTitle: {
          fontSize: moderateScale(16),
          fontWeight: '700',
          color: colors.textPrimary,
          flex: 1,
          paddingRight: scale(8),
        },
        goalPercent: {
          fontSize: moderateScale(14),
          fontWeight: '700',
          color: colors.primary,
        },
        goalAmounts: {
          fontSize: moderateScale(13),
          color: colors.textSecondary,
          marginBottom: verticalScale(10),
        },
        progressTrack: {
          height: verticalScale(10),
          backgroundColor: colors.divider,
          borderRadius: scale(999),
          overflow: 'hidden',
        },
        progressFill: {
          height: '100%',
          backgroundColor: colors.primary,
          borderRadius: scale(999),
        },
        goalNote: {
          marginTop: verticalScale(8),
          fontSize: moderateScale(12),
          color: colors.textSecondary,
        },
        addSavingButton: {
          marginTop: verticalScale(12),
          alignSelf: 'flex-start',
          backgroundColor: colors.primaryLight,
          borderRadius: scale(8),
          paddingHorizontal: scale(12),
          paddingVertical: verticalScale(8),
        },
        addSavingButtonText: {
          color: colors.primary,
          fontSize: moderateScale(12),
          fontWeight: '700',
        },
      }),
    [colors],
  );

  const plannedExpenseSchema = useMemo(
    () => createPlannedExpenseSchema(),
    [i18n.language],
  );

  const {
    control,
    handleSubmit,
    reset,
    formState: {errors},
  } = useForm<PlannedExpenseFormValues>({
    resolver: yupResolver(plannedExpenseSchema),
    defaultValues: {
      title: '',
      targetAmount: undefined,
      savedAmount: 0,
      note: '',
      deadline: '',
    },
  });

  const formatCurrency = useCallback(
    (value: number) =>
      Number(value).toLocaleString(i18n.language === 'tr' ? 'tr-TR' : 'en-US', {
        style: 'currency',
        currency: 'TRY',
        minimumFractionDigits: 2,
      }),
    [i18n.language],
  );

  const loadGoals = useCallback(() => {
    if (!user?.uid) {
      setGoals([]);
      setLoading(false);
      return;
    }

    setLoading(true);

    try {
      setGoals(PlannedExpensesService.readAll(user.uid));
    } finally {
      setLoading(false);
    }
  }, [user?.uid]);

  useEffect(() => {
    loadGoals();
  }, [loadGoals]);

  useFocusEffect(
    useCallback(() => {
      loadGoals();
    }, [loadGoals]),
  );

  const onSubmit = async (values: PlannedExpenseFormValues) => {
    if (!user?.uid) {
      showMessage({
        message: t('common.error'),
        description: t('plannedExpenses.loginRequired'),
        type: 'danger',
        backgroundColor: colors.error,
        color: colors.textLight,
      });
      return;
    }

    setSubmitting(true);

    try {
      PlannedExpensesService.create(user.uid, values);

      showMessage({
        message: t('common.success'),
        description: t('plannedExpenses.createSuccess'),
        type: 'success',
        backgroundColor: colors.success,
        color: colors.textLight,
      });

      reset({
        title: '',
        targetAmount: undefined,
        savedAmount: 0,
        note: '',
        deadline: '',
      });
      loadGoals();
    } catch (error) {
      showMessage({
        message: t('common.error'),
        description:
          error instanceof Error
            ? error.message
            : t('plannedExpenses.createFailed'),
        type: 'danger',
        backgroundColor: colors.error,
        color: colors.textLight,
      });
    } finally {
      setSubmitting(false);
    }
  };

  const handleAddSavings = (goal: PlannedExpense) => {
    if (!user?.uid) {
      return;
    }

    try {
      PlannedExpensesService.addSavings(user.uid, goal.id, 500);
      loadGoals();
    } catch (error) {
      showMessage({
        message: t('common.error'),
        description:
          error instanceof Error
            ? error.message
            : t('plannedExpenses.updateFailed'),
        type: 'danger',
        backgroundColor: colors.error,
        color: colors.textLight,
      });
    }
  };

  const getProgress = (savedAmount: number, targetAmount: number) => {
    if (targetAmount <= 0) {
      return 0;
    }

    return Math.min((savedAmount / targetAmount) * 100, 100);
  };

  const renderGoal = ({item}: {item: PlannedExpense}) => {
    const progress = getProgress(item.savedAmount, item.targetAmount);

    return (
      <View style={styles.goalCard}>
        <View style={styles.goalHeader}>
          <Text style={styles.goalTitle}>{item.title}</Text>
          <Text style={styles.goalPercent}>{progress.toFixed(0)}%</Text>
        </View>

        <Text style={styles.goalAmounts}>
          {formatCurrency(item.savedAmount)} / {formatCurrency(item.targetAmount)}
        </Text>

        <View style={styles.progressTrack}>
          <View style={[styles.progressFill, {width: `${progress}%`}]} />
        </View>

        {item.note ? <Text style={styles.goalNote}>{item.note}</Text> : null}

        <Pressable
          style={styles.addSavingButton}
          onPress={() => handleAddSavings(item)}>
          <Text style={styles.addSavingButtonText}>
            {t('plannedExpenses.addSaving')}
          </Text>
        </Pressable>
      </View>
    );
  };

  return (
    <MainContainer edges={['top', 'left', 'right', 'bottom']}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled">
          <Text style={styles.subtitle}>{t('plannedExpenses.subtitle')}</Text>

          <View style={styles.formCard}>
            <Controller
              control={control}
              name="title"
              render={({field: {onChange, onBlur, value}}) => (
                <AuthTextInput
                  label={t('plannedExpenses.goalTitle')}
                  placeholder={t('plannedExpenses.goalTitlePlaceholder')}
                  onBlur={onBlur}
                  onChangeText={onChange}
                  value={value}
                  error={errors.title?.message}
                />
              )}
            />

            <Controller
              control={control}
              name="targetAmount"
              render={({field: {onChange, onBlur, value}}) => (
                <AuthTextInput
                  label={t('plannedExpenses.targetAmount')}
                  placeholder="20000"
                  keyboardType="decimal-pad"
                  onBlur={onBlur}
                  onChangeText={text => {
                    const parsed = text.replace(',', '.');
                    onChange(parsed === '' ? undefined : Number(parsed));
                  }}
                  value={
                    value !== undefined && value !== null ? String(value) : ''
                  }
                  error={errors.targetAmount?.message}
                />
              )}
            />

            <Controller
              control={control}
              name="savedAmount"
              render={({field: {onChange, onBlur, value}}) => (
                <AuthTextInput
                  label={t('plannedExpenses.savedAmount')}
                  placeholder="0"
                  keyboardType="decimal-pad"
                  onBlur={onBlur}
                  onChangeText={text => {
                    const parsed = text.replace(',', '.');
                    onChange(parsed === '' ? 0 : Number(parsed));
                  }}
                  value={String(value ?? 0)}
                  error={errors.savedAmount?.message}
                />
              )}
            />

            <Controller
              control={control}
              name="note"
              render={({field: {onChange, onBlur, value}}) => (
                <AuthTextInput
                  label={t('plannedExpenses.note')}
                  placeholder={t('plannedExpenses.notePlaceholder')}
                  onBlur={onBlur}
                  onChangeText={onChange}
                  value={value}
                  error={errors.note?.message}
                />
              )}
            />

            <Pressable
              style={[styles.submitButton, submitting && styles.buttonDisabled]}
              onPress={handleSubmit(onSubmit)}
              disabled={submitting}>
              {submitting ? (
                <ActivityIndicator color={colors.textLight} />
              ) : (
                <Text style={styles.submitButtonText}>
                  {t('plannedExpenses.addGoal')}
                </Text>
              )}
            </Pressable>
          </View>

          <Text style={styles.listTitle}>{t('plannedExpenses.myGoals')}</Text>

          {loading ? (
            <ActivityIndicator size="large" color={colors.primary} />
          ) : goals.length === 0 ? (
            <Text style={styles.emptyText}>{t('plannedExpenses.empty')}</Text>
          ) : (
            <FlatList
              data={goals}
              keyExtractor={item => item.id}
              scrollEnabled={false}
              renderItem={renderGoal}
            />
          )}
        </ScrollView>
      </KeyboardAvoidingView>
    </MainContainer>
  );
};

export default PlannedExpensesScreen;
