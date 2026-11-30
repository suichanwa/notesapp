import { Platform, Alert } from "react-native";
import * as ImagePicker from "expo-image-picker";
import * as FileSystem from "expo-file-system";
import { NoteAttachment } from "../types/app";

const MEDIA_DIR = `${FileSystem.documentDirectory ?? ""}notes_media/`;

async function persistPickedImage(
  sourceUri: string,
  width?: number,
  height?: number,
  indexOffset = 0
): Promise<NoteAttachment> {
  const id = `img_${Date.now()}_${indexOffset}_${Math.floor(Math.random() * 10000)}`;
  const aspectRatio =
    width && height && width > 0 && height > 0 ? width / height : 4 / 3;

  if (Platform.OS === "web" || !FileSystem.documentDirectory) {
    return {
      id,
      type: "image",
      uri: sourceUri,
      aspectRatio,
      createdAt: new Date().toISOString(),
    };
  }

  try {
    const dirInfo = await FileSystem.getInfoAsync(MEDIA_DIR);
    if (!dirInfo.exists) {
      await FileSystem.makeDirectoryAsync(MEDIA_DIR, { intermediates: true });
    }
    const extMatch = sourceUri.match(/\.([a-zA-Z0-9]+)(?:\?|$)/);
    const ext = extMatch ? extMatch[1].toLowerCase() : "jpg";
    const destUri = `${MEDIA_DIR}${id}.${ext}`;
    await FileSystem.copyAsync({ from: sourceUri, to: destUri });

    return {
      id,
      type: "image",
      uri: destUri,
      aspectRatio,
      createdAt: new Date().toISOString(),
    };
  } catch (err) {
    console.warn("Falling back to original picked image URI:", err);
    return {
      id,
      type: "image",
      uri: sourceUri,
      aspectRatio,
      createdAt: new Date().toISOString(),
    };
  }
}

export async function pickImagesFromGallery(): Promise<NoteAttachment[]> {
  try {
    if (Platform.OS !== "web") {
      const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!perm.granted) {
        Alert.alert(
          "Permission Needed",
          "Allow photo library access to attach images to your notes."
        );
        return [];
      }
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ["images"],
      allowsMultipleSelection: true,
      orderedSelection: true,
      allowsEditing: false,
      quality: 0.85,
    });

    if (result.canceled || !result.assets || result.assets.length === 0) {
      return [];
    }

    const persisted = await Promise.all(
      result.assets.map((asset, idx) =>
        persistPickedImage(asset.uri, asset.width, asset.height, idx)
      )
    );
    return persisted;
  } catch (err) {
    console.warn("Image gallery pick failed:", err);
    Alert.alert("Error", "Could not open photo library.");
    return [];
  }
}

export async function takePhotoWithCamera(): Promise<NoteAttachment | null> {
  try {
    if (Platform.OS === "web") {
      const picked = await pickImagesFromGallery();
      return picked[0] ?? null;
    }

    const perm = await ImagePicker.requestCameraPermissionsAsync();
    if (!perm.granted) {
      Alert.alert(
        "Permission Needed",
        "Allow camera access to take a photo for your note."
      );
      return null;
    }

    const result = await ImagePicker.launchCameraAsync({
      mediaTypes: ["images"],
      allowsEditing: false,
      quality: 0.85,
    });

    if (result.canceled || !result.assets || result.assets.length === 0) {
      return null;
    }

    const asset = result.assets[0];
    return persistPickedImage(asset.uri, asset.width, asset.height, 0);
  } catch (err) {
    console.warn("Camera capture failed:", err);
    Alert.alert("Error", "Could not open camera.");
    return null;
  }
}
