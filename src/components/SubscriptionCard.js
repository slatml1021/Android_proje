import React, {useMemo} from 'react';
import {Pressable, StyleSheet, Text, View} from 'react-native';
import {moderateScale, scale, verticalScale} from 'react-native-size-matters';
import useTheme from '../hooks/useTheme';
import formatCurrency from '../utils/formatCurrency';
import InfoBadge from './InfoBadge';

const SubscriptionCard = ({item, onPress, onDelete, language = 'tr', t}) => {
  const {colors} = useTheme();
  const Wrapper = onPress ? Pressable : View;

  const styles = useMemo(
    () =>
      StyleSheet.create({
        card: {
          backgroundColor: colors.surface,
          borderRadius: scale(14),
          padding: scale(16),
          marginBottom: verticalScale(10),
          borderWidth: 1,
          borderColor: colors.border,
        },
        row: {
          flexDirection: 'row',
          justifyContent: 'space-between',
          alignItems: 'center',
        },
        title: {
          fontSize: moderateScale(16),
          fontWeight: '700',
          color: colors.textPrimary,
        },
        meta: {
          fontSize: moderateScale(13),
          color: colors.textSecondary,
          marginTop: verticalScale(4),
        },
        price: {
          fontSize: moderateScale(16),
          fontWeight: '700',
          color: colors.primary,
        },
        deleteBtn: {
          marginTop: verticalScale(10),
          alignSelf: 'flex-end',
        },
        deleteText: {
          color: colors.error,
          fontSize: moderateScale(12),
          fontWeight: '600',
        },
      }),
    [colors],
  );

  return (
    <Wrapper style={styles.card} onPress={onPress}>
      <View style={styles.row}>
        <View style={{flex: 1}}>
          <Text style={styles.title}>{item.name}</Text>
          <Text style={styles.meta}>
            {t('subscriptions.renewal')}: {item.renewalDate}
          </Text>
        </View>
        <Text style={styles.price}>{formatCurrency(item.price, language)}</Text>
      </View>
      <InfoBadge
        label={
          item.isActive
            ? t('subscriptions.active')
            : t('subscriptions.inactive')
        }
        tone={item.isActive ? 'success' : 'warning'}
      />
      {onDelete ? (
        <Pressable style={styles.deleteBtn} onPress={onDelete}>
          <Text style={styles.deleteText}>🗑 {t('common.delete')}</Text>
        </Pressable>
      ) : null}
    </Wrapper>
  );
};

export default SubscriptionCard;
