import { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ActivityIndicator,
  ScrollView,
  Image,
  Switch,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import * as ImagePicker from 'expo-image-picker';
import { supabase } from '../../../lib/supabase';

export default function UploadScreen() {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [isShort, setIsShort] = useState(false);
  const [videoUri, setVideoUri] = useState<string | null>(null);
  const [thumbUri, setThumbUri] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);

  const pickVideo = async () => {
    const res = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['videos'],
      allowsEditing: false,
      quality: 1,
    });
    if (!res.canceled && res.assets[0]) {
      setVideoUri(res.assets[0].uri);
    }
  };

  const pickThumbnail = async () => {
    const res = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: isShort ? [9, 16] : [16, 9],
      quality: 0.8,
    });
    if (!res.canceled && res.assets[0]) {
      setThumbUri(res.assets[0].uri);
    }
  };

  const uriToArrayBuffer = async (uri: string): Promise<ArrayBuffer> => {
    const response = await fetch(uri);
    return await response.arrayBuffer();
  };

  const handlePublish = async () => {
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      Alert.alert('Login required', 'Pehle You tab se sign in karein.');
      return;
    }
    if (!title.trim()) {
      Alert.alert('Missing title', 'Video ka title likhein.');
      return;
    }
    if (!videoUri) {
      Alert.alert('Missing video', 'Pehle ek video select karein.');
      return;
    }

    setUploading(true);
    try {
      const stamp = Date.now();
      const videoPath = `${user.id}/${stamp}.mp4`;
      const videoBuffer = await uriToArrayBuffer(videoUri);

      const { error: videoErr } = await supabase.storage
        .from('videos')
        .upload(videoPath, videoBuffer, {
          contentType: 'video/mp4',
          upsert: false,
        });
      if (videoErr) throw videoErr;

      const { data: videoPublic } = supabase.storage
        .from('videos')
        .getPublicUrl(videoPath);

      let thumbnailUrl: string | null = null;
      if (thumbUri) {
        const thumbPath = `${user.id}/${stamp}.jpg`;
        const thumbBuffer = await uriToArrayBuffer(thumbUri);

        const { error: thumbErr } = await supabase.storage
          .from('thumbnails')
          .upload(thumbPath, thumbBuffer, {
            contentType: 'image/jpeg',
            upsert: false,
          });
        if (thumbErr) throw thumbErr;

        const { data: thumbPublic } = supabase.storage
          .from('thumbnails')
          .getPublicUrl(thumbPath);
        thumbnailUrl = thumbPublic.publicUrl;
      }

      const { error: insertErr } = await supabase.from('videos').insert({
        user_id: user.id,
        title: title.trim(),
        description: description.trim() || null,
        video_url: videoPublic.publicUrl,
        thumbnail_url: thumbnailUrl,
        is_short: isShort,
      });
      if (insertErr) throw insertErr;

      Alert.alert('Published', 'Video upload ho gaya!');
      setTitle('');
      setDescription('');
      setVideoUri(null);
      setThumbUri(null);
      setIsShort(false);
    } catch (err: any) {
      Alert.alert('Upload failed', err?.message || 'Unknown error');
    } finally {
      setUploading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.heading}>Upload Video</Text>

        <TextInput
          style={styles.input}
          placeholder="Title"
          placeholderTextColor="#888"
          value={title}
          onChangeText={setTitle}
        />

        <TextInput
          style={[styles.input, styles.multiline]}
          placeholder="Description (optional)"
          placeholderTextColor="#888"
          value={description}
          onChangeText={setDescription}
          multiline
        />

        <View style={styles.row}>
          <Text style={styles.label}>Post as Short (9:16)</Text>
          <Switch value={isShort} onValueChange={setIsShort} />
        </View>

        <TouchableOpacity style={styles.btn} onPress={pickVideo}>
          <Text style={styles.btnText}>
            {videoUri ? 'Video Selected ✓' : 'Select Video'}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.btn} onPress={pickThumbnail}>
          <Text style={styles.btnText}>
            {thumbUri ? 'Thumbnail Selected ✓' : 'Select Thumbnail'}
          </Text>
        </TouchableOpacity>

        {thumbUri && <Image source={{ uri: thumbUri }} style={styles.preview} />}

        <TouchableOpacity
          style={[styles.btn, styles.publishBtn, uploading && styles.disabled]}
          onPress={handlePublish}
          disabled={uploading}
        >
          {uploading ? (
            <ActivityIndicator color="#FFF" />
          ) : (
            <Text style={styles.btnText}>Publish</Text>
          )}
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0F0F0F' },
  content: { padding: 16, gap: 12 },
  heading: { color: '#FFF', fontSize: 22, fontWeight: '700', marginBottom: 4 },
  input: {
    backgroundColor: '#1E1E1E',
    color: '#FFF',
    borderRadius: 8,
    padding: 12,
    borderWidth: 1,
    borderColor: '#333',
  },
  multiline: { minHeight: 90, textAlignVertical: 'top' },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 6,
  },
  label: { color: '#DDD', fontSize: 15 },
  btn: {
    backgroundColor: '#272727',
    padding: 14,
    borderRadius: 8,
    alignItems: 'center',
  },
  publishBtn: { backgroundColor: '#FF0000', marginTop: 8 },
  disabled: { opacity: 0.6 },
  btnText: { color: '#FFF', fontWeight: '600', fontSize: 15 },
  preview: { width: '100%', height: 180, borderRadius: 8, backgroundColor: '#222' },
});
