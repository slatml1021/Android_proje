import {
  deletePlannedExpense,
  getAllPlannedExpenses,
  insertPlannedExpense,
  updatePlannedExpenseSavedAmount,
} from './sqliteDatabase';
import {generateId} from '../../utils/generateId';

const PlannedExpensesService = {
  create(userId, data) {
    const now = new Date().toISOString();
    const plannedExpense = {
      id: generateId(),
      userId,
      title: data.title.trim(),
      targetAmount: Number(data.targetAmount),
      savedAmount: Number(data.savedAmount ?? 0),
      note: data.note?.trim() ?? '',
      deadline: data.deadline ?? '',
      createdAt: now,
      updatedAt: now,
    };

    insertPlannedExpense(plannedExpense);
    return plannedExpense;
  },

  readAll(userId) {
    return getAllPlannedExpenses(userId);
  },

  addSavings(userId, id, amount) {
    const items = getAllPlannedExpenses(userId);
    const existing = items.find(item => item.id === id);

    if (!existing) {
      throw new Error('Planlanan gider bulunamadı.');
    }

    const updatedAmount = Number(existing.savedAmount) + Number(amount);
    return updatePlannedExpenseSavedAmount(userId, id, updatedAmount);
  },

  remove(userId, id) {
    deletePlannedExpense(userId, id);
    return id;
  },
};

export default PlannedExpensesService;
