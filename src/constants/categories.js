export const CATEGORIES = [
  {key: 'food', icon: '🍽️'},
  {key: 'transport', icon: '🚌'},
  {key: 'market', icon: '🛒'},
  {key: 'bill', icon: '📄'},
  {key: 'entertainment', icon: '🎬'},
  {key: 'health', icon: '💊'},
  {key: 'education', icon: '📚'},
  {key: 'other', icon: '📦'},
];

export const EXPENSE_CATEGORY_KEYS = CATEGORIES.map(category => category.key);

export const INCOME_CATEGORIES = [
  {key: 'salary', icon: '💼'},
  {key: 'scholarship', icon: '🎓'},
  {key: 'extra_income', icon: '💰'},
  {key: 'freelance', icon: '💻'},
  {key: 'investment', icon: '📈'},
  {key: 'gift', icon: '🎁'},
  {key: 'other_income', icon: '📦'},
];

export const INCOME_CATEGORY_KEYS = INCOME_CATEGORIES.map(category => category.key);

export const getCategoryByKey = key =>
  CATEGORIES.find(category => category.key === key) ?? CATEGORIES[CATEGORIES.length - 1];

export const getIncomeCategoryByKey = key =>
  INCOME_CATEGORIES.find(category => category.key === key) ??
  INCOME_CATEGORIES[INCOME_CATEGORIES.length - 1];

export const getCategoryIcon = key => getCategoryByKey(key).icon;

export const getIncomeCategoryIcon = key => getIncomeCategoryByKey(key).icon;

export default CATEGORIES;
