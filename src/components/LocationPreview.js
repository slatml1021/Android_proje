import React, {useMemo} from 'react';
import {Platform, StyleSheet, Text, View} from 'react-native';
import MapView, {Marker, PROVIDER_GOOGLE} from 'react-native-maps';
import {moderateScale, scale, verticalScale} from 'react-native-size-matters';
import useTheme from '../hooks/useTheme';
import {formatCoordinates} from '../utils/locationHelpers';

const LocationPreview = ({location, height = 180}) => {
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
        },
        map: {
          width: '100%',
          height: verticalScale(height),
        },
        label: {
          padding: scale(12),
          fontSize: moderateScale(13),
          color: colors.textSecondary,
        },
        coords: {
          paddingHorizontal: scale(12),
          paddingBottom: scale(12),
          fontSize: moderateScale(12),
          color: colors.textMuted,
          fontVariant: ['tabular-nums'],
        },
        empty: {
          padding: scale(16),
          fontSize: moderateScale(13),
          color: colors.textMuted,
          textAlign: 'center',
        },
      }),
    [colors, height],
  );

  if (!location?.latitude || !location?.longitude) {
    return (
      <View style={styles.card}>
        <Text style={styles.empty}>—</Text>
      </View>
    );
  }

  const coordinateText = formatCoordinates(
    location.latitude,
    location.longitude,
  );

  return (
    <View style={styles.card}>
      <MapView
        provider={Platform.OS === 'android' ? PROVIDER_GOOGLE : undefined}
        style={styles.map}
        scrollEnabled={false}
        zoomEnabled={false}
        pitchEnabled={false}
        rotateEnabled={false}
        region={{
          latitude: location.latitude,
          longitude: location.longitude,
          latitudeDelta: 0.01,
          longitudeDelta: 0.01,
        }}>
        <Marker
          coordinate={{
            latitude: location.latitude,
            longitude: location.longitude,
          }}
        />
      </MapView>
      {location.label ? <Text style={styles.label}>{location.label}</Text> : null}
      {location.address ? (
        <Text style={styles.coords}>{location.address}</Text>
      ) : null}
      <Text style={styles.coords}>{coordinateText}</Text>
    </View>
  );
};

export default LocationPreview;
