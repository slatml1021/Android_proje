import React, {useMemo, useState} from 'react';
import {StyleSheet, Text, View} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import {useTranslation} from 'react-i18next';
import {moderateScale, scale, verticalScale} from 'react-native-size-matters';
import {showMessage} from 'react-native-flash-message';
import CustomButton from './CustomButton';
import ExpenseMapPickerModal from './ExpenseMapPickerModal';
import LocationPreview from './LocationPreview';
import PhotoPreviewCard from './PhotoPreviewCard';
import useTheme from '../hooks/useTheme';
import {
  getDeviceLocation,
  LocationHelperError,
} from '../utils/locationHelpers';

export type ExpenseLocation = {
  latitude: number;
  longitude: number;
  label?: string;
  address?: string;
};

type Props = {
  photoUri: string | null;
  location: ExpenseLocation | null;
  onPhotoChange: (uri: string | null) => void;
  onLocationChange: (location: ExpenseLocation | null) => void;
};

const ExpenseAttachmentSection = ({
  photoUri,
  location,
  onPhotoChange,
  onLocationChange,
}: Props) => {
  const {t} = useTranslation();
  const {colors} = useTheme();
  const [gpsLoading, setGpsLoading] = useState(false);
  const [mapVisible, setMapVisible] = useState(false);

  const styles = useMemo(
    () =>
      StyleSheet.create({
        section: {
          marginBottom: verticalScale(20),
          padding: scale(14),
          borderRadius: scale(14),
          borderWidth: 1,
          borderColor: colors.border,
          backgroundColor: colors.surface,
        },
        title: {
          fontSize: moderateScale(16),
          fontWeight: '700',
          color: colors.textPrimary,
          marginBottom: verticalScale(4),
        },
        subtitle: {
          fontSize: moderateScale(13),
          color: colors.textSecondary,
          marginBottom: verticalScale(12),
        },
        actions: {gap: verticalScale(8)},
      }),
    [colors],
  );

  const takeReceiptPhoto = async () => {
    const permission = await ImagePicker.requestCameraPermissionsAsync();
    if (!permission.granted) {
      showMessage({
        message: t('photoLocation.cameraPermissionDenied'),
        type: 'warning',
      });
      return;
    }

    const result = await ImagePicker.launchCameraAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      quality: 0.85,
    });

    if (!result.canceled && result.assets[0]?.uri) {
      onPhotoChange(result.assets[0].uri);
    }
  };

  const pickFromGallery = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      quality: 0.85,
    });

    if (!result.canceled && result.assets[0]?.uri) {
      onPhotoChange(result.assets[0].uri);
    }
  };

  const addGpsLocation = async () => {
    setGpsLoading(true);
    try {
      const pos = await getDeviceLocation();
      onLocationChange({
        latitude: pos.coords.latitude,
        longitude: pos.coords.longitude,
        label: t('photoLocation.currentLocation'),
      });
    } catch (error) {
      const messageKey =
        error instanceof LocationHelperError
          ? {
              PERMISSION_DENIED: 'locationPermissionDenied',
              SERVICES_DISABLED: 'locationServicesDisabled',
              POSITION_UNAVAILABLE: 'locationUnavailable',
              TIMEOUT: 'locationTimeout',
            }[error.code]
          : 'locationUnavailable';

      showMessage({
        message: t(`photoLocation.${messageKey}`),
        type: 'warning',
      });
    } finally {
      setGpsLoading(false);
    }
  };

  return (
    <View style={styles.section}>
      <Text style={styles.title}>{t('expenses.attachmentSection')}</Text>
      <Text style={styles.subtitle}>{t('expenses.attachmentHint')}</Text>

      <PhotoPreviewCard
        uri={photoUri}
        placeholder={t('expenses.noReceiptPhoto')}
      />
      <View style={styles.actions}>
        <CustomButton
          title={t('expenses.takeReceiptPhoto')}
          onPress={takeReceiptPhoto}
        />
        <CustomButton
          title={t('expenses.pickReceiptPhoto')}
          variant="outline"
          onPress={pickFromGallery}
        />
        {photoUri ? (
          <CustomButton
            title={t('expenses.removePhoto')}
            variant="ghost"
            onPress={() => onPhotoChange(null)}
          />
        ) : null}
      </View>

      <LocationPreview location={location} />
      <View style={[styles.actions, {marginTop: verticalScale(12)}]}>
        <CustomButton
          title={t('photoLocation.pickOnMap')}
          variant="secondary"
          onPress={() => setMapVisible(true)}
        />
        <CustomButton
          title={t('photoLocation.useGps')}
          variant="outline"
          onPress={addGpsLocation}
          loading={gpsLoading}
        />
        {location ? (
          <CustomButton
            title={t('expenses.removeLocation')}
            variant="ghost"
            onPress={() => onLocationChange(null)}
          />
        ) : null}
      </View>

      <ExpenseMapPickerModal
        visible={mapVisible}
        initialLocation={location}
        onClose={() => setMapVisible(false)}
        onConfirm={onLocationChange}
      />
    </View>
  );
};

export default ExpenseAttachmentSection;
