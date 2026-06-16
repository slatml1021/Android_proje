import React, {useMemo} from 'react';
import {Image, StyleSheet, Text, View} from 'react-native';
import {moderateScale, scale, verticalScale} from 'react-native-size-matters';
import useTheme from '../hooks/useTheme';

const PhotoPreviewCard = ({uri, placeholder = ''}) => {
  const {colors} = useTheme();

  const styles = useMemo(
    () =>
      StyleSheet.create({
        card: {
          borderRadius: scale(14),
          overflow: 'hidden',
          borderWidth: 1,
          borderColor: colors.border,
          backgroundColor: colors.surface,
          minHeight: verticalScale(200),
          alignItems: 'center',
          justifyContent: 'center',
        },
        image: {
          width: '100%',
          height: verticalScale(220),
        },
        placeholder: {
          fontSize: moderateScale(14),
          color: colors.textMuted,
          padding: scale(20),
          textAlign: 'center',
        },
      }),
    [colors],
  );

  if (!uri) {
    return (
      <View style={styles.card}>
        <Text style={styles.placeholder}>{placeholder}</Text>
      </View>
    );
  }

  return (
    <View style={styles.card}>
      <Image source={{uri}} style={styles.image} resizeMode="cover" />
    </View>
  );
};

export default PhotoPreviewCard;
