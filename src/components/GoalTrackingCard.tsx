import React, {useCallback, useMemo, useState} from 'react';
import {StyleSheet, Text, View} from 'react-native';
import {useFocusEffect} from '@react-navigation/native';
import {useTranslation} from 'react-i18next';
import {moderateScale, scale, verticalScale} from 'react-native-size-matters';
import useTheme from '../hooks/useTheme';
import {useAppSelector} from '../redux/hooks';
import {PlannedExpense} from '../redux/types/plannedExpense';
import PlannedExpensesService from '../services/database/plannedExpensesService';

const GoalTrackingCard = () => {
  const {t, i18n} = useTranslation();
  const {colors} = useTheme();
  const {user} = useAppSelector(state => state.auth);
  const [goals, setGoals] = useState<PlannedExpense[]>([]);

  const styles = useMemo(
    () =>
      StyleSheet.create({
        card: {
          backgroundColor: colors.cardBackground,
          borderRadius: scale(12),
          padding: scale(16),
          borderWidth: 1,
          borderColor: colors.border,
          marginTop: verticalScale(12),
        },
        title: {
          fontSize: moderateScale(18),
          fontWeight: '700',
          color: colors.textPrimary,
          marginBottom: verticalScale(4),
        },
        subtitle: {
          fontSize: moderateScale(13),
          color: colors.textSecondary,
          marginBottom: verticalScale(16),
          lineHeight: moderateScale(18),
        },
        emptyText: {
          fontSize: moderateScale(14),
          color: colors.textMuted,
          textAlign: 'center',
          paddingVertical: verticalScale(8),
        },
        goalRow: {
          marginBottom: verticalScale(14),
        },
        goalHeader: {
          flexDirection: 'row',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: verticalScale(6),
        },
        goalTitle: {
          fontSize: moderateScale(14),
          fontWeight: '600',
          color: colors.textPrimary,
          flex: 1,
          paddingRight: scale(8),
        },
        goalPercent: {
          fontSize: moderateScale(13),
          fontWeight: '700',
          color: colors.primary,
        },
        goalAmounts: {
          fontSize: moderateScale(12),
          color: colors.textSecondary,
          marginBottom: verticalScale(8),
        },
        progressTrack: {
          height: verticalScale(8),
          backgroundColor: colors.divider,
          borderRadius: scale(999),
          overflow: 'hidden',
        },
        progressFill: {
          height: '100%',
          backgroundColor: colors.primary,
          borderRadius: scale(999),
        },
      }),
    [colors],
  );

  const loadGoals = useCallback(() => {
    if (!user?.uid) {
      setGoals([]);
      return;
    }

    setGoals(PlannedExpensesService.readAll(user.uid));
  }, [user?.uid]);

  useFocusEffect(
    useCallback(() => {
      loadGoals();
    }, [loadGoals]),
  );

  const formatCurrency = (value: number) =>
    Number(value).toLocaleString(i18n.language === 'tr' ? 'tr-TR' : 'en-US', {
      style: 'currency',
      currency: 'TRY',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    });

  const getProgress = (savedAmount: number, targetAmount: number) => {
    if (targetAmount <= 0) {
      return 0;
    }

    return Math.min((savedAmount / targetAmount) * 100, 100);
  };

  return (
    <View style={styles.card}>
      <Text style={styles.title}>{t('dashboard.goalTracking')}</Text>
      <Text style={styles.subtitle}>{t('dashboard.goalTrackingSubtitle')}</Text>

      {goals.length === 0 ? (
        <Text style={styles.emptyText}>{t('dashboard.noGoals')}</Text>
      ) : (
        goals.map(goal => {
          const progress = getProgress(goal.savedAmount, goal.targetAmount);

          return (
            <View key={goal.id} style={styles.goalRow}>
              <View style={styles.goalHeader}>
                <Text style={styles.goalTitle}>{goal.title}</Text>
                <Text style={styles.goalPercent}>{progress.toFixed(0)}%</Text>
              </View>

              <Text style={styles.goalAmounts}>
                {t('dashboard.goalProgress', {
                  saved: formatCurrency(goal.savedAmount),
                  target: formatCurrency(goal.targetAmount),
                })}
              </Text>

              <View style={styles.progressTrack}>
                <View
                  style={[styles.progressFill, {width: `${progress}%`}]}
                />
              </View>
            </View>
          );
        })
      )}
    </View>
  );
};

export default GoalTrackingCard;
