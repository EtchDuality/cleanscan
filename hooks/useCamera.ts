import { useState } from 'react';
import * as ImagePicker from 'expo-image-picker';

export function useCamera() {
  const [hasPermission, setHasPermission] = useState<boolean | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const requestPermissions = async () => {
    const cameraStatus = await ImagePicker.requestCameraPermissionsAsync();
    const mediaStatus = await ImagePicker.requestMediaLibraryPermissionsAsync();
    setHasPermission(cameraStatus.granted && mediaStatus.granted);
    return cameraStatus.granted && mediaStatus.granted;
  };

  const takePhoto = async (): Promise<string | null> => {
    setIsLoading(true);
    try {
      const hasPermissions = hasPermission ?? await requestPermissions();
      if (!hasPermissions) {
        return null;
      }

      const result = await ImagePicker.launchCameraAsync({
        mediaTypes: ['images'],
        allowsEditing: false,
        quality: 0.8,
      });

      if (!result.canceled && result.assets[0]) {
        return result.assets[0].uri;
      }
      return null;
    } finally {
      setIsLoading(false);
    }
  };

  const pickFromGallery = async (): Promise<string | null> => {
    setIsLoading(true);
    try {
      const hasPermissions = hasPermission ?? await requestPermissions();
      if (!hasPermissions) {
        return null;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        allowsEditing: false,
        quality: 0.8,
      });

      if (!result.canceled && result.assets[0]) {
        return result.assets[0].uri;
      }
      return null;
    } finally {
      setIsLoading(false);
    }
  };

  return {
    hasPermission,
    isLoading,
    requestPermissions,
    takePhoto,
    pickFromGallery,
  };
}
