declare const PaymentCard: React.FC<{
  item: {
    id: string;
    title: string;
    amount: number;
    dueDate: string;
    isPaid: boolean;
  };
  onPress?: () => void;
  onMarkPaid?: () => void;
  language?: string;
  t: (key: string) => string;
}>;

export default PaymentCard;
