export interface PlannedExpense {
  id: string;
  userId: string;
  title: string;
  targetAmount: number;
  savedAmount: number;
  note: string;
  deadline: string;
  createdAt: string;
  updatedAt: string;
}

export default PlannedExpense;
