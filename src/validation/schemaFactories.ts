import * as yup from 'yup';
import i18n from '../i18n';
import {EXPENSE_CATEGORY_KEYS, INCOME_CATEGORY_KEYS} from '../constants/categories';

export const createLoginSchema = () =>
  yup.object({
    email: yup
      .string()
      .trim()
      .email(i18n.t('validation.emailInvalid'))
      .required(i18n.t('validation.emailRequired')),
    password: yup
      .string()
      .min(6, i18n.t('validation.passwordMin'))
      .required(i18n.t('validation.passwordRequired')),
  });

export const createRegisterSchema = () =>
  yup.object({
    displayName: yup
      .string()
      .trim()
      .min(2, i18n.t('validation.displayNameMin'))
      .required(i18n.t('validation.displayNameRequired')),
    email: yup
      .string()
      .trim()
      .email(i18n.t('validation.emailInvalid'))
      .required(i18n.t('validation.emailRequired')),
    password: yup
      .string()
      .min(6, i18n.t('validation.passwordMin'))
      .required(i18n.t('validation.passwordRequired')),
    confirmPassword: yup
      .string()
      .oneOf([yup.ref('password')], i18n.t('validation.confirmPasswordMatch'))
      .required(i18n.t('validation.confirmPasswordRequired')),
  });

export const createExpenseSchema = () =>
  yup.object({
    amount: yup
      .number()
      .typeError(i18n.t('validation.amountNumber'))
      .positive(i18n.t('validation.amountPositive'))
      .required(i18n.t('validation.amountRequired')),
    category: yup
      .string()
      .oneOf([...EXPENSE_CATEGORY_KEYS], i18n.t('validation.categoryInvalid'))
      .required(i18n.t('validation.categoryRequired')),
    date: yup
      .string()
      .required(i18n.t('validation.dateRequired'))
      .matches(/^\d{4}-\d{2}-\d{2}$/, i18n.t('validation.dateFormat')),
    note: yup
      .string()
      .trim()
      .max(250, i18n.t('validation.noteMax'))
      .default(''),
  });

export const createIncomeSchema = () =>
  yup.object({
    amount: yup
      .number()
      .typeError(i18n.t('validation.amountNumber'))
      .positive(i18n.t('validation.amountPositive'))
      .required(i18n.t('validation.amountRequired')),
    category: yup
      .string()
      .oneOf([...INCOME_CATEGORY_KEYS], i18n.t('validation.categoryInvalid'))
      .required(i18n.t('validation.categoryRequired')),
    date: yup
      .string()
      .required(i18n.t('validation.dateRequired'))
      .matches(/^\d{4}-\d{2}-\d{2}$/, i18n.t('validation.dateFormat')),
    note: yup
      .string()
      .trim()
      .max(250, i18n.t('validation.noteMax'))
      .default(''),
  });

export const createPlannedExpenseSchema = () =>
  yup.object({
    title: yup
      .string()
      .trim()
      .min(2, i18n.t('validation.plannedTitleMin'))
      .required(i18n.t('validation.plannedTitleRequired')),
    targetAmount: yup
      .number()
      .typeError(i18n.t('validation.amountNumber'))
      .positive(i18n.t('validation.amountPositive'))
      .required(i18n.t('validation.plannedTargetRequired')),
    savedAmount: yup
      .number()
      .typeError(i18n.t('validation.amountNumber'))
      .min(0, i18n.t('validation.plannedSavedMin'))
      .default(0),
    note: yup
      .string()
      .trim()
      .max(250, i18n.t('validation.noteMax'))
      .default(''),
    deadline: yup.string().trim().default(''),
  });

export type PlannedExpenseFormValues = yup.InferType<
  ReturnType<typeof createPlannedExpenseSchema>
>;

export type LoginFormValues = yup.InferType<ReturnType<typeof createLoginSchema>>;
export type RegisterFormValues = yup.InferType<
  ReturnType<typeof createRegisterSchema>
>;
export type ExpenseFormValues = yup.InferType<
  ReturnType<typeof createExpenseSchema>
>;
export type IncomeFormValues = yup.InferType<
  ReturnType<typeof createIncomeSchema>
>;
