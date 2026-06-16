import React, {useMemo, useState} from 'react';
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import {useTranslation} from 'react-i18next';
import {moderateScale, scale, verticalScale} from 'react-native-size-matters';
import useTheme from '../hooks/useTheme';
import {
  getCategoryLabel,
  getCategoryOptions,
  getIncomeCategoryOptions,
} from '../utils/categoryLabel';

type CategoryDropdownProps = {
  label: string;
  value: string;
  onChange: (value: string) => void;
  error?: string;
  categoryType?: 'expense' | 'income';
};

const CategoryDropdown = ({
  label,
  value,
  onChange,
  error,
  categoryType = 'expense',
}: CategoryDropdownProps) => {
  const {t} = useTranslation();
  const {colors} = useTheme();
  const [visible, setVisible] = useState(false);
  const categoryOptions =
    categoryType === 'income' ? getIncomeCategoryOptions(t) : getCategoryOptions(t);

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
          paddingVertical: verticalScale(12),
        },
        selectorError: {
          borderColor: colors.error,
        },
        selectorText: {
          fontSize: moderateScale(15),
          color: colors.textPrimary,
        },
        placeholder: {
          color: colors.placeholder,
        },
        errorText: {
          marginTop: verticalScale(6),
          fontSize: moderateScale(12),
          color: colors.error,
        },
        overlay: {
          flex: 1,
          backgroundColor: colors.overlay,
          justifyContent: 'center',
          paddingHorizontal: scale(24),
        },
        modalContent: {
          backgroundColor: colors.surface,
          borderRadius: scale(16),
          padding: scale(16),
          maxHeight: '70%',
        },
        modalTitle: {
          fontSize: moderateScale(18),
          fontWeight: '700',
          color: colors.textPrimary,
          marginBottom: verticalScale(12),
        },
        option: {
          paddingVertical: verticalScale(12),
          paddingHorizontal: scale(12),
          borderRadius: scale(8),
        },
        optionSelected: {
          backgroundColor: colors.primaryLight,
        },
        optionText: {
          fontSize: moderateScale(15),
          color: colors.textPrimary,
        },
        optionTextSelected: {
          color: colors.primary,
          fontWeight: '700',
        },
      }),
    [colors],
  );

  return (
    <View style={styles.wrapper}>
      <Text style={styles.label}>{label}</Text>
      <Pressable
        style={[styles.selector, error ? styles.selectorError : null]}
        onPress={() => setVisible(true)}>
        <Text style={[styles.selectorText, !value && styles.placeholder]}>
          {value ? getCategoryLabel(value, t) : t('expenses.categoryPlaceholder')}
        </Text>
      </Pressable>
      {error ? <Text style={styles.errorText}>{error}</Text> : null}

      <Modal visible={visible} transparent animationType="fade">
        <Pressable style={styles.overlay} onPress={() => setVisible(false)}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>
              {t('expenses.categorySelectTitle')}
            </Text>
            <ScrollView>
              {categoryOptions.map(category => (
                <Pressable
                  key={category.key}
                  style={[
                    styles.option,
                    value === category.key && styles.optionSelected,
                  ]}
                  onPress={() => {
                    onChange(category.key);
                    setVisible(false);
                  }}>
                  <Text
                    style={[
                      styles.optionText,
                      value === category.key && styles.optionTextSelected,
                    ]}>
                    {category.label}
                  </Text>
                </Pressable>
              ))}
            </ScrollView>
          </View>
        </Pressable>
      </Modal>
    </View>
  );
};

export default CategoryDropdown;
