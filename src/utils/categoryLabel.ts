import {TFunction} from 'i18next';
import {
  EXPENSE_CATEGORY_KEYS,
  INCOME_CATEGORY_KEYS,
  getCategoryIcon,
  getIncomeCategoryIcon,
} from '../constants/categories';

export const getCategoryLabel = (category: string, t: TFunction) => {
  const translationKey = `categories.${category}`;
  const translated = t(translationKey);

  if (translated !== translationKey) {
    return translated;
  }

  return category;
};

export const getExpenseDisplayTitle = (
  title: string | undefined | null,
  category: string,
  t: TFunction,
) => {
  const trimmed = title?.trim();
  if (!trimmed || trimmed === category) {
    return getCategoryLabel(category, t);
  }

  return trimmed;
};

export const getCategoryOptions = (t: TFunction) =>
  EXPENSE_CATEGORY_KEYS.map(key => ({
    key,
    label: t(`categories.${key}`),
    icon: getCategoryIcon(key),
  }));

export const getIncomeCategoryOptions = (t: TFunction) =>
  INCOME_CATEGORY_KEYS.map(key => ({
    key,
    label: t(`categories.${key}`),
    icon: getIncomeCategoryIcon(key),
  }));

export default getCategoryLabel;
