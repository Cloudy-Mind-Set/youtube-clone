import { useEffect, useState, useCallback } from 'react';
import { View, Text, FlatList, Image, StyleSheet, RefreshControl, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { supabase } from '../../../lib/supabase';

type VideoItem = {
  id: string;
  title: string;
  thumbnail_url: string;
  views: number;
  profiles?: { username?: string; avatar_url?: string } | null;
};

export default function HomeScreen() {
  const router = useRouter();
  const [videos, setVideos] = useState<VideoItem[]>([]);
  const [loading, setLoading] = useState(false);

  const fetchVideos = useCallback(async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from('videos')
      .select('id, title, thumbnail_url, views, profiles(username, avatar_url)')
      .eq('is_short', false)
      .order('created_at', { ascending: false });

    if (!error && data) {
      setVideos(data as VideoItem[]);
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    fetchVideos();
  }, [fetchVideos]);

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <View style={styles.brand}>
          <Ionicons name="logo-youtube" size={28} color="#FF0000" />
          <Text style={styles.brandText}>YouTube</Text>
        </View>
        <TouchableOpacity onPress={() => router.push('/search')}>
          <Ionicons name="search-outline" size={24} color="#FFFFFF" />
        </TouchableOpacity>
      </View>

      <FlatList
        data={videos}
        keyExtractor={(item) => item.id}
        refreshControl={<RefreshControl refreshing={loading} onRefresh={fetchVideos} tintColor="#FFF" />}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Text style={styles.muted}>Abhi koi video nahi hai. Create tab se upload karein.</Text>
          </View>
        }
        renderItem={({ item }) => (
          <TouchableOpacity style={styles.card} onPress={() => router.push(`/watch/${item.id}`)}>
            <Image source={{ uri: item.thumbnail_url }} style={styles.thumb} />
            <View style={styles.meta}>
              <Ionicons name="person-circle" size={36} color="#555" />
              <View style={styles.metaText}>
                <Text style={styles.title} numberOfLines={2}>{item.title}</Text>
                <Text style={styles.muted}>
                  {item.profiles?.username || 'Channel'} · {item.views ?? 0} views
                </Text>
              </View>
            </View>
          </TouchableOpacity>
        )}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0F0F0F' },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  brand: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  brandText: { color: '#FFFFFF', fontSize: 20, fontWeight: '700' },
  card: { marginBottom: 20 },
  thumb: { width: '100%', height: 215, backgroundColor: '#222' },
  meta: { flexDirection: 'row', gap: 10, paddingHorizontal: 12, paddingTop: 10 },
  metaText: { flex: 1 },
  title: { color: '#FFFFFF', fontSize: 15, fontWeight: '600' },
  muted: { color: '#AAAAAA', fontSize: 13, marginTop: 2 },
  empty: { padding: 32, alignItems: 'center' },
});
