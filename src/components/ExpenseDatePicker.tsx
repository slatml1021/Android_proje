import React, {useMemo, useState} from 'react';
import {Pressable, StyleSheet, Text, View} from 'react-native';
import DatePicker from 'react-native-date-picker';
import {useTranslation} from 'react-i18next';
import {moderateScale, scale, verticalScale} from 'react-native-size-matters';
import useTheme from '../hooks/useTheme';

type ExpenseDatePickerProps = {
  label: string;
  value: string;
  onChange: (isoDate: string) => void;
  error?: string;
};

const parseIsoDate = (isoDate: string) => {
  if (!isoDate) {
    return new Date();
  }

  const [year, month, day] = isoDate.split('-').map(Number);

  if (!year || !month || !day) {
    return new Date();
  }

  return new Date(year, month - 1, day);
};

const formatIsoDate = (date: Date) => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');

  return `${year}-${month}-${day}`;
};

const ExpenseDatePicker = ({
  label,
  value,
  onChange,
  error,
}: ExpenseDatePickerProps) => {
  const {t, i18n} = useTranslation();
  const {colors} = useTheme();
  const [open, setOpen] = useState(false);
  const selectedDate = parseIsoDate(value);

  const styles = useMemo(
    () =>
      StyleSheet.create({
        wrapper: {
          marginBottom: verticalScale(16),
        },
        label: {
          fontSize: moderateScale(14),
          fontWeight: '600',
          color: colors.textPrimary,
          marginBottom: verticalScale(8),
        },
        selector: {
          backgroundColor: colors.inputBackground,
          borderWidth: 1,
          borderColor: colors.inputBorder,
          borderRadius: scale(12),
          paddingHorizontal: scale(16),
          paddingVertical: verticalScale(14),
        },
        selectorError: {
          borderColor: colors.error,
        },
        selectorText: {
          fontSize: moderateScale(15),
          color: colors.textPrimary,
        },
        hint: {
          marginTop: verticalScale(6),
          fontSize: moderateScale(12),
          color: colors.textSecondary,
        },
        errorText: {
          marginTop: verticalScale(6),
          fontSize: moderateScale(12),
          color: colors.error,
        },
      }),
    [colors],
  );

  const formattedDate = selectedDate.toLocaleDateString(
    i18n.language === 'tr' ? 'tr-TR' : 'en-US',
    {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    },
  );

  return (
    <View style={styles.wrapper}>
      <Text style={styles.label}>{label}</Text>
      <Pressable
        style={[styles.selector, error ? styles.selectorError : null]}
        onPress={() => setOpen(true)}>
        <Text style={styles.selectorText}>{formattedDate}</Text>
      </Pressable>
      <Text style={styles.hint}>{t('expenses.datePickerHint')}</Text>
      {error ? <Text style={styles.errorText}>{error}</Text> : null}

      <DatePicker
        modal
        open={open}
        date={selectedDate}
        mode="date"
        locale={i18n.language === 'tr' ? 'tr' : 'en'}
        title={t('expenses.datePickerTitle')}
        confirmText={t('common.save')}
        cancelText={t('common.cancel')}
        onConfirm={date => {
          setOpen(false);
          onChange(formatIsoDate(date));
        }}
        onCancel={() => setOpen(false)}
      />
    </View>
  );
};

export default ExpenseDatePicker;
