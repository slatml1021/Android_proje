import React, {useCallback, useMemo, useRef, useState} from 'react';
import {
  ActivityIndicator,
  Image,
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import {useFocusEffect, useNavigation} from '@react-navigation/native';
import {NativeStackNavigationProp} from '@react-navigation/native-stack';
import {CameraView, useCameraPermissions} from 'expo-camera';
import * as ImagePicker from 'expo-image-picker';
import {showMessage} from 'react-native-flash-message';
import {useTranslation} from 'react-i18next';
import {moderateScale, scale, verticalScale} from 'react-native-size-matters';
import AppHeader from '../../components/AppHeader';
import CustomButton from '../../components/CustomButton';
import LocationPreview from '../../components/LocationPreview';
import MainContainer from '../../components/MainContainer';
import PhotoPreviewCard from '../../components/PhotoPreviewCard';
import useTheme from '../../hooks/useTheme';
import {PhotoLocationStackParamList} from '../../navigation/PhotoLocationStackNavigator';
import {useAppSelector} from '../../redux/hooks';
import {mediaService} from '../../services/database/mediaService';
import {
  getDeviceLocation,
  LocationHelperError,
} from '../../utils/locationHelpers';

type Nav = NativeStackNavigationProp<PhotoLocationStackParamList, 'PhotoLocation'>;

const PhotoLocationScreen = () => {
  const {t} = useTranslation();
  const {colors} = useTheme();
  const navigation = useNavigation<Nav>();
  const {user} = useAppSelector(state => state.auth);
  const [permission, requestPermission] = useCameraPermissions();
  const [photoUri, setPhotoUri] = useState<string | null>(null);
  const [pendingPhotoUri, setPendingPhotoUri] = useState<string | null>(null);
  const [location, setLocation] = useState<{
    latitude: number;
    longitude: number;
    label?: string;
    address?: string;
  } | null>(null);
  const [showCamera, setShowCamera] = useState(false);
  const [saving, setSaving] = useState(false);
  const [gpsLoading, setGpsLoading] = useState(false);
  const cameraRef = useRef<CameraView>(null);

  const loadMedia = useCallback(async () => {
    if (!user?.uid) {
      return;
    }

    const media = await mediaService.getMedia(user.uid);
    if (media) {
      setPhotoUri(media.photoUri);
      setLocation(media.location);
    }
  }, [user?.uid]);

  useFocusEffect(
    useCallback(() => {
      loadMedia();
    }, [loadMedia]),
  );

  const persistMedia = async (
    nextPhoto?: string | null,
    nextLocation?: {
      latitude: number;
      longitude: number;
      label?: string;
      address?: string;
    } | null,
  ) => {
    if (!user?.uid) {
      return;
    }

    setSaving(true);
    try {
      const saved = await mediaService.saveMedia(user.uid, {
        ...(nextPhoto !== undefined ? {photoUri: nextPhoto} : {}),
        ...(nextLocation !== undefined ? {location: nextLocation} : {}),
      });
      setPhotoUri(saved.photoUri ?? null);
      setLocation(saved.location ?? null);
      showMessage({message: t('common.success'), type: 'success'});
    } catch (error) {
      showMessage({
        message: t('common.error'),
        description: String(error),
        type: 'danger',
      });
    } finally {
      setSaving(false);
    }
  };

  const openCamera = async () => {
    if (!permission?.granted) {
      const result = await requestPermission();
      if (!result.granted) {
        showMessage({
          message: t('photoLocation.cameraPermissionDenied'),
          type: 'warning',
        });
        return;
      }
    }

    setShowCamera(true);
    setPendingPhotoUri(null);
  };

  const capturePhoto = async () => {
    if (!cameraRef.current) {
      return;
    }

    const photo = await cameraRef.current.takePictureAsync({quality: 0.8});
    if (photo?.uri) {
      setShowCamera(false);
      setPendingPhotoUri(photo.uri);
    }
  };

  const confirmPendingPhoto = async () => {
    if (!pendingPhotoUri) {
      return;
    }

    const finalUri = pendingPhotoUri;
    setPendingPhotoUri(null);
    setPhotoUri(finalUri);
    await persistMedia(finalUri, undefined);
  };

  const cropAndConfirmPhoto = async () => {
    const result = await ImagePicker.launchCameraAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      quality: 0.85,
    });

    if (!result.canceled && result.assets[0]?.uri) {
      const finalUri = result.assets[0].uri;
      setPendingPhotoUri(null);
      setShowCamera(false);
      setPhotoUri(finalUri);
      await persistMedia(finalUri, undefined);
    }
  };

  const updatePhoto = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      quality: 0.85,
    });

    if (!result.canceled && result.assets[0]?.uri) {
      setPhotoUri(result.assets[0].uri);
      await persistMedia(result.assets[0].uri, undefined);
    }
  };

  const getGpsLocation = async () => {
    setGpsLoading(true);
    try {
      const pos = await getDeviceLocation();
      const next = {
        latitude: pos.coords.latitude,
        longitude: pos.coords.longitude,
        label: t('photoLocation.currentLocation'),
      };
      setLocation(next);
      await persistMedia(undefined, next);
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

  const styles = useMemo(
    () =>
      StyleSheet.create({
        content: {padding: scale(16), paddingBottom: verticalScale(40)},
        section: {marginBottom: verticalScale(24)},
        sectionTitle: {
          fontSize: moderateScale(18),
          fontWeight: '700',
          color: colors.textPrimary,
          marginBottom: verticalScale(12),
        },
        camera: {
          height: verticalScale(300),
          borderRadius: scale(14),
          overflow: 'hidden',
        },
        actions: {gap: verticalScale(10), marginTop: verticalScale(12)},
        savingRow: {
          flexDirection: 'row',
          alignItems: 'center',
          gap: scale(8),
          marginTop: verticalScale(8),
        },
        savingText: {
          fontSize: moderateScale(13),
          color: colors.textSecondary,
        },
        modalBackdrop: {
          flex: 1,
          backgroundColor: colors.overlay,
          justifyContent: 'center',
          padding: scale(20),
        },
        modalCard: {
          backgroundColor: colors.surface,
          borderRadius: scale(16),
          padding: scale(16),
          borderWidth: 1,
          borderColor: colors.border,
        },
        modalTitle: {
          fontSize: moderateScale(18),
          fontWeight: '700',
          color: colors.textPrimary,
          marginBottom: verticalScale(12),
        },
        modalImage: {
          width: '100%',
          height: verticalScale(280),
          borderRadius: scale(12),
          marginBottom: verticalScale(12),
        },
      }),
    [colors],
  );

  const previewUri = pendingPhotoUri ?? photoUri;

  return (
    <MainContainer>
      <AppHeader
        title={t('photoLocation.title')}
        subtitle={t('photoLocation.screenHint')}
      />
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>{t('photoLocation.photoSection')}</Text>
          {showCamera ? (
            <View style={styles.camera}>
              <CameraView ref={cameraRef} style={{flex: 1}} facing="back" />
            </View>
          ) : (
            <PhotoPreviewCard
              uri={previewUri}
              placeholder={t('photoLocation.noPhoto')}
            />
          )}
          <View style={styles.actions}>
            {!photoUri && !pendingPhotoUri && !showCamera ? (
              <CustomButton title={t('photoLocation.takePhoto')} onPress={openCamera} />
            ) : null}
            {showCamera ? (
              <>
                <CustomButton title={t('photoLocation.capture')} onPress={capturePhoto} />
                <CustomButton
                  title={t('common.cancel')}
                  variant="outline"
                  onPress={() => setShowCamera(false)}
                />
              </>
            ) : null}
            {pendingPhotoUri ? (
              <>
                <CustomButton
                  title={t('photoLocation.confirmPhoto')}
                  onPress={confirmPendingPhoto}
                  loading={saving}
                />
                <CustomButton
                  title={t('photoLocation.cropAndConfirm')}
                  variant="secondary"
                  onPress={cropAndConfirmPhoto}
                  loading={saving}
                />
                <CustomButton
                  title={t('photoLocation.retakePhoto')}
                  variant="outline"
                  onPress={openCamera}
                />
              </>
            ) : null}
            {photoUri && !showCamera && !pendingPhotoUri ? (
              <CustomButton
                title={t('photoLocation.updatePhoto')}
                onPress={updatePhoto}
                loading={saving}
              />
            ) : null}
          </View>
          {saving ? (
            <View style={styles.savingRow}>
              <ActivityIndicator color={colors.primary} />
              <Text style={styles.savingText}>{t('common.loading')}</Text>
            </View>
          ) : null}
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>{t('photoLocation.locationSection')}</Text>
          <LocationPreview location={location} />
          <View style={styles.actions}>
            <CustomButton
              title={t('photoLocation.pickOnMap')}
              variant="secondary"
              onPress={() => navigation.navigate('MapPicker')}
            />
            <CustomButton
              title={t('photoLocation.useGps')}
              onPress={getGpsLocation}
              loading={gpsLoading}
            />
          </View>
        </View>
      </ScrollView>

      <Modal
        visible={Boolean(pendingPhotoUri)}
        transparent
        animationType="fade"
        onRequestClose={() => setPendingPhotoUri(null)}>
        <View style={styles.modalBackdrop}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>{t('photoLocation.confirmPhoto')}</Text>
            {pendingPhotoUri ? (
              <Image
                source={{uri: pendingPhotoUri}}
                style={styles.modalImage}
                resizeMode="cover"
              />
            ) : null}
            <CustomButton
              title={t('photoLocation.confirmPhoto')}
              onPress={confirmPendingPhoto}
              loading={saving}
            />
          </View>
        </View>
      </Modal>
    </MainContainer>
  );
};

export default PhotoLocationScreen;
