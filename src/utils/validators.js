export {
  createLoginSchema,
  createRegisterSchema,
  createExpenseSchema,
  createPlannedExpenseSchema,
} from '../validation/schemaFactories';

import * as yup from 'yup';
import i18n from '../i18n';

export const createSubscriptionSchema = () =>
  yup.object({
    name: yup
      .string()
      .trim()
      .min(2, i18n.t('validation.subscriptionNameMin'))
      .required(i18n.t('validation.subscriptionNameRequired')),
    price: yup
      .number()
      .typeError(i18n.t('validation.amountNumber'))
      .positive(i18n.t('validation.amountPositive'))
      .required(i18n.t('validation.subscriptionPriceRequired')),
    renewalDate: yup
      .string()
      .required(i18n.t('validation.dateRequired'))
      .matches(/^\d{4}-\d{2}-\d{2}$/, i18n.t('validation.dateFormat')),
    isActive: yup.boolean().default(true),
  });

export const createPlannedPaymentSchema = () =>
  yup.object({
    title: yup
      .string()
      .trim()
      .min(2, i18n.t('validation.plannedTitleMin'))
      .required(i18n.t('validation.plannedTitleRequired')),
    amount: yup
      .number()
      .typeError(i18n.t('validation.amountNumber'))
      .positive(i18n.t('validation.amountPositive'))
      .required(i18n.t('validation.amountRequired')),
    dueDate: yup
      .string()
      .required(i18n.t('validation.dateRequired'))
      .matches(/^\d{4}-\d{2}-\d{2}$/, i18n.t('validation.dateFormat')),
    isPaid: yup.boolean().default(false),
  });
