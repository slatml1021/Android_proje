import React, {useEffect, useMemo, useState} from 'react';
import {
  Modal,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import MapView, {Marker, PROVIDER_GOOGLE, Region} from 'react-native-maps';
import {Ionicons} from '@expo/vector-icons';
import {useTranslation} from 'react-i18next';
import {moderateScale, scale, verticalScale} from 'react-native-size-matters';
import {FONTS} from '../assets/fonts';
import radius from '../constants/radius';
import {DEFAULT_LOCATION, DEFAULT_MAP_REGION} from '../constants/mapDefaults';
import useTheme from '../hooks/useTheme';
import {getDeviceLocation} from '../utils/locationHelpers';
import CustomButton from './CustomButton';
import {ExpenseLocation} from './ExpenseAttachmentSection';

type Props = {
  visible: boolean;
  initialLocation?: ExpenseLocation | null;
  onClose: () => void;
  onConfirm: (location: ExpenseLocation) => void;
};

const ExpenseMapPickerModal = ({
  visible,
  initialLocation,
  onClose,
  onConfirm,
}: Props) => {
  const {t} = useTranslation();
  const {colors} = useTheme();
  const [selected, setSelected] = useState<ExpenseLocation>({...DEFAULT_LOCATION});
  const [region, setRegion] = useState<Region>(DEFAULT_MAP_REGION);

  useEffect(() => {
    if (!visible) {
      return;
    }

    const bootstrap = async () => {
      if (initialLocation?.latitude && initialLocation?.longitude) {
        const next = {
          latitude: initialLocation.latitude,
          longitude: initialLocation.longitude,
          label:
            initialLocation.label ??
            `${initialLocation.latitude.toFixed(4)}, ${initialLocation.longitude.toFixed(4)}`,
        };
        setSelected(next);
        setRegion({
          ...DEFAULT_MAP_REGION,
          latitude: next.latitude,
          longitude: next.longitude,
        });
        return;
      }

      try {
        const position = await getDeviceLocation();
        const next = {
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
          label: t('photoLocation.currentLocation'),
        };
        setSelected(next);
        setRegion({
          ...DEFAULT_MAP_REGION,
          latitude: next.latitude,
          longitude: next.longitude,
        });
      } catch {
        setSelected({...DEFAULT_LOCATION});
        setRegion(DEFAULT_MAP_REGION);
      }
    };

    bootstrap();
  }, [initialLocation, t, visible]);

  const styles = useMemo(
    () =>
      StyleSheet.create({
        backdrop: {
          flex: 1,
          backgroundColor: colors.overlay,
          justifyContent: 'flex-end',
        },
        sheet: {
          backgroundColor: colors.surface,
          borderTopLeftRadius: radius.xl,
          borderTopRightRadius: radius.xl,
          paddingHorizontal: scale(16),
          paddingTop: verticalScale(12),
          paddingBottom: verticalScale(24),
          maxHeight: '92%',
          minHeight: '72%',
        },
        handle: {
          alignSelf: 'center',
          width: scale(42),
          height: verticalScale(4),
          borderRadius: radius.full,
          backgroundColor: colors.border,
          marginBottom: verticalScale(12),
        },
        headerRow: {
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'space-between',
          marginBottom: verticalScale(8),
        },
        title: {
          fontFamily: FONTS.semiBold,
          fontSize: moderateScale(17),
          color: colors.textPrimary,
        },
        closeBtn: {
          width: scale(34),
          height: scale(34),
          borderRadius: radius.full,
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: colors.background,
        },
        hint: {
          fontFamily: FONTS.regular,
          fontSize: moderateScale(13),
          color: colors.textSecondary,
          marginBottom: verticalScale(8),
        },
        coords: {
          fontFamily: FONTS.semiBold,
          fontSize: moderateScale(13),
          color: colors.textPrimary,
          marginBottom: verticalScale(8),
          fontVariant: ['tabular-nums'],
        },
        mapNote: {
          fontFamily: FONTS.regular,
          fontSize: moderateScale(12),
          color: colors.warning,
          marginBottom: verticalScale(10),
        },
        map: {
          flex: 1,
          minHeight: verticalScale(280),
          borderRadius: radius.lg,
          overflow: 'hidden',
          marginBottom: verticalScale(12),
        },
        actions: {
          gap: verticalScale(8),
        },
      }),
    [colors],
  );

  const handleConfirm = () => {
    onConfirm(selected);
    onClose();
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}>
      <View style={styles.backdrop}>
        <View style={styles.sheet}>
          <View style={styles.handle} />
          <View style={styles.headerRow}>
            <Text style={styles.title}>{t('photoLocation.pickOnMap')}</Text>
            <Pressable style={styles.closeBtn} onPress={onClose}>
              <Ionicons name="close" size={moderateScale(20)} color={colors.textPrimary} />
            </Pressable>
          </View>

          <Text style={styles.hint}>{t('photoLocation.mapHint')}</Text>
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
            region={region}
            onRegionChangeComplete={setRegion}
            showsUserLocation
            showsMyLocationButton
            onPress={event => {
              const {latitude, longitude} = event.nativeEvent.coordinate;
              const next = {
                latitude,
                longitude,
                label: `${latitude.toFixed(4)}, ${longitude.toFixed(4)}`,
              };
              setSelected(next);
              setRegion(current => ({
                ...current,
                latitude,
                longitude,
              }));
            }}>
            <Marker
              coordinate={selected}
              title={selected.label}
              description={selected.address}
            />
          </MapView>

          <View style={styles.actions}>
            <CustomButton title={t('photoLocation.confirmLocation')} onPress={handleConfirm} />
            <CustomButton title={t('common.cancel')} variant="outline" onPress={onClose} />
          </View>
        </View>
      </View>
    </Modal>
  );
};

export default ExpenseMapPickerModal;
