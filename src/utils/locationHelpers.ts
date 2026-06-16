import * as Location from 'expo-location';

export type LocationErrorCode =
  | 'PERMISSION_DENIED'
  | 'SERVICES_DISABLED'
  | 'POSITION_UNAVAILABLE'
  | 'TIMEOUT';

export class LocationHelperError extends Error {
  code: LocationErrorCode;

  constructor(code: LocationErrorCode) {
    super(code);
    this.code = code;
  }
}

const GPS_TIMEOUT_MS = 15000;

function withTimeout<T>(promise: Promise<T>, ms: number): Promise<T> {
  return Promise.race([
    promise,
    new Promise<T>((_, reject) => {
      setTimeout(() => reject(new LocationHelperError('TIMEOUT')), ms);
    }),
  ]);
}

export async function getDeviceLocation() {
  const servicesEnabled = await Location.hasServicesEnabledAsync();
  if (!servicesEnabled) {
    throw new LocationHelperError('SERVICES_DISABLED');
  }

  const {status} = await Location.requestForegroundPermissionsAsync();
  if (status !== 'granted') {
    throw new LocationHelperError('PERMISSION_DENIED');
  }

  try {
    return await withTimeout(
      Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Balanced,
      }),
      GPS_TIMEOUT_MS,
    );
  } catch (error) {
    if (error instanceof LocationHelperError) {
      throw error;
    }

    const lastKnown = await Location.getLastKnownPositionAsync();
    if (lastKnown) {
      return lastKnown;
    }

    throw new LocationHelperError('POSITION_UNAVAILABLE');
  }
}

export function formatCoordinates(
  latitude: number,
  longitude: number,
  precision = 5,
): string {
  return `${latitude.toFixed(precision)}, ${longitude.toFixed(precision)}`;
}
