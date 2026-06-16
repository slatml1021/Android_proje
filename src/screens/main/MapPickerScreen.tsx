import React, {useMemo, useState} from 'react';
import {Platform, StyleSheet, Text, View} from 'react-native';
import MapView, {Marker, PROVIDER_GOOGLE} from 'react-native-maps';
import {NativeStackScreenProps} from '@react-navigation/native-stack';
import {showMessage} from 'react-native-flash-message';
import {useTranslation} from 'react-i18next';
import {moderateScale, scale, verticalScale} from 'react-native-size-matters';
import CustomButton from '../../components/CustomButton';
import MainContainer from '../../components/MainContainer';
import ScreenHeader from '../../components/ScreenHeader';
import {
  DEFAULT_LOCATION,
  DEFAULT_MAP_REGION,
} from '../../constants/mapDefaults';
import useTheme from '../../hooks/useTheme';
import {PhotoLocationStackParamList} from '../../navigation/PhotoLocationStackNavigator';
import {useAppSelector} from '../../redux/hooks';
import {mediaService} from '../../services/database/mediaService';

type Props = NativeStackScreenProps<PhotoLocationStackParamList, 'MapPicker'>;

const MapPickerScreen = ({navigation}: Props) => {
  const {t} = useTranslation();
  const {colors} = useTheme();
  const {user} = useAppSelector(state => state.auth);
  const [selected, setSelected] = useState<{
    latitude: number;
    longitude: number;
    label: string;
    address?: string;
  }>({...DEFAULT_LOCATION});
  const [saving, setSaving] = useState(false);

  const styles = useMemo(
    () =>
      StyleSheet.create({
        content: {flex: 1, padding: scale(16)},
        map: {
          flex: 1,
          borderRadius: scale(14),
          overflow: 'hidden',
          marginBottom: verticalScale(12),
        },
        hint: {
          fontSize: moderateScale(13),
          color: colors.textSecondary,
          marginBottom: verticalScale(8),
        },
        label: {
          fontSize: moderateScale(14),
          fontWeight: '600',
          color: colors.textPrimary,
          marginBottom: verticalScale(4),
        },
        address: {
          fontSize: moderateScale(12),
          color: colors.textSecondary,
          marginBottom: verticalScale(8),
        },
        coords: {
          fontSize: moderateScale(13),
          color: colors.textMuted,
          marginBottom: verticalScale(8),
          fontVariant: ['tabular-nums'],
        },
        mapNote: {
          fontSize: moderateScale(12),
          color: colors.warning,
          marginBottom: verticalScale(12),
        },
      }),
    [colors],
  );

  const confirm = async () => {
    if (!user?.uid) {
      return;
    }

    setSaving(true);
    try {
      await mediaService.saveMedia(user.uid, {location: selected});
      showMessage({message: t('common.success'), type: 'success'});
      navigation.navigate('PhotoLocation');
    } finally {
      setSaving(false);
    }
  };

  return (
    <MainContainer edges={['left', 'right', 'bottom']}>
      <ScreenHeader title={t('photoLocation.pickOnMap')} />
      <View style={styles.content}>
        <Text style={styles.hint}>{t('photoLocation.mapHint')}</Text>
        <Text style={styles.label}>{selected.label}</Text>
        {selected.address ? (
          <Text style={styles.address}>{selected.address}</Text>
        ) : null}
        <Text style={styles.coords}>
          {t('photoLocation.coordinates', {
            lat: selected.latitude.toFixed(5),
            lng: selected.longitude.toFixed(5),
          })}
        </Text>
        <Text style={styles.mapNote}>{t('photoLocation.mapTilesHint')}</Text>
        <MapView
          provider={Platform.OS === 'android' ? PROVIDER_GOOGLE : undefined}
          style={styles.map}
          initialRegion={{
            ...DEFAULT_MAP_REGION,
            latitude: selected.latitude,
            longitude: selected.longitude,
          }}
          showsUserLocation
          showsMyLocationButton
          onPress={event => {
            const {latitude, longitude} = event.nativeEvent.coordinate;
            setSelected({
              latitude,
              longitude,
              label: `${latitude.toFixed(4)}, ${longitude.toFixed(4)}`,
            });
          }}>
          <Marker
            coordinate={{
              latitude: selected.latitude,
              longitude: selected.longitude,
            }}
            title={selected.label}
            description={selected.address}
          />
        </MapView>
        <CustomButton
          title={t('photoLocation.confirmLocation')}
          onPress={confirm}
          loading={saving}
        />
      </View>
    </MainContainer>
  );
};

export default MapPickerScreen;
