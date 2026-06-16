declare const SubscriptionCard: React.FC<{
  item: {
    id: string;
    name: string;
    price: number;
    renewalDate: string;
    isActive: boolean;
  };
  onPress?: () => void;
  onDelete?: () => void;
  language?: string;
  t: (key: string) => string;
}>;

export default SubscriptionCard;
