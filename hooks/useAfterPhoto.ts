import { useState } from 'react';
import { useCamera } from './useCamera';
import { addAfterPhoto as addAfterPhotoToHistory } from '@/services/scanHistory';

export function useAfterPhoto() {
  const { takePhoto, pickFromGallery } = useCamera();
  const [isAdding, setIsAdding] = useState(false);

  const addAfterPhoto = async (historyItemId: string): Promise<string | null> => {
    setIsAdding(true);
    try {
      const uri = await takePhoto();
      if (uri) {
        const success = await addAfterPhotoToHistory(historyItemId, uri);
        if (success) {
          return uri;
        }
      }
      return null;
    } catch (error) {
      console.error('Failed to add after photo:', error);
      return null;
    } finally {
      setIsAdding(false);
    }
  };

  const pickAfterPhoto = async (historyItemId: string): Promise<string | null> => {
    setIsAdding(true);
    try {
      const uri = await pickFromGallery();
      if (uri) {
        const success = await addAfterPhotoToHistory(historyItemId, uri);
        if (success) {
          return uri;
        }
      }
      return null;
    } catch (error) {
      console.error('Failed to pick after photo:', error);
      return null;
    } finally {
      setIsAdding(false);
    }
  };

  return {
    addAfterPhoto,
    pickAfterPhoto,
    isAdding,
  };
}
