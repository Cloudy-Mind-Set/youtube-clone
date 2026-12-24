import { useEffect, useState, useCallback } from 'react';
import {
  View,
  Text,
  FlatList,
  Image,
  TouchableOpacity,
  StyleSheet,
  Alert,
  RefreshControl,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { supabase } from '../../lib/supabase';

type HistoryEntry = {
  video_id: string;
  watched_at: string;
  videos?: {
    id: string;
    title: string;
    thumbnail_url: string;
    views: number;
    profiles?: { username?: string | null } | null;
  } | null;
};

export default function HistoryScreen() {
  const router = useRouter();
  const [items, setItems] = useState<HistoryEntry[]>([]);
  const [loading, setLoading] = useState(false);
  const [signedIn, setSignedIn] = useState(true);

  const loadHistory = useCallback(async () => {
    setLoading(true);
    const { data: auth } = await supabase.auth.getUser();
    if (!auth.user) {
      setSignedIn(false);
      setItems([]);
      setLoading(false);
      return;
    }
    setSignedIn(true);

    const { data, error } = await supabase
      .from('watch_history')
      .select('video_id, watched_at, videos(id, title, thumbnail_url, views, profiles(username))')
      .eq('user_id', auth.user.id)
      .order('watched_at', { ascending: false });

    if (!error && data) {
      setItems(data as HistoryEntry[]);
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    loadHistory();
  }, [loadHistory]);

  const clearHistory = async () => {
    const { data: auth } = await supabase.auth.getUser();
    if (!auth.user) return;

    const { error } = await supabase.from('watch_history').delete().eq('user_id', auth.user.id);
    if (error) return Alert.alert('Error', error.message);
    setItems([]);
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <TouchableOpacity onPress={() => router.back()}>
            <Ionicons name="arrow-back" size={24} color="#FFF" />
          </TouchableOpacity>
          <Text style={styles.heading}>Watch history</Text>
        </View>
        {items.length > 0 && (
          <TouchableOpacity onPress={clearHistory}>
            <Text style={styles.clearText}>Clear all</Text>
          </TouchableOpacity>
        )}
      </View>

      <FlatList
        data={items}
        keyExtractor={(item) => item.video_id}
        refreshControl={<RefreshControl refreshing={loading} onRefresh={loadHistory} tintColor="#FFF" />}
        ListEmptyComponent={
          <Text style={styles.muted}>
            {signedIn ? 'Watch history empty hai.' : 'History dekhne ke liye You tab me login karein.'}
          </Text>
        }
        renderItem={({ item }) => {
          const v = item.videos;
          if (!v) return null;
          return (
            <TouchableOpacity style={styles.row} onPress={() => router.push(`/watch/${v.id}`)}>
              <Image source={{ uri: v.thumbnail_url }} style={styles.thumb} />
              <View style={styles.meta}>
                <Text style={styles.title} numberOfLines={2}>{v.title}</Text>
                <Text style={styles.sub}>
                  {v.profiles?.username || 'Channel'} · {v.views ?? 0} views
                </Text>
              </View>
            </TouchableOpacity>
          );
        }}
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
    paddingVertical: 12,
    borderBottomColor: '#272727',
    borderBottomWidth: 1,
  },
  headerLeft: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  heading: { color: '#FFF', fontSize: 18, fontWeight: '700' },
  clearText: { color: '#FF6B6B', fontSize: 14, fontWeight: '600' },
  muted: { color: '#AAA', textAlign: 'center', marginTop: 32 },
  row: { flexDirection: 'row', gap: 10, padding: 10 },
  thumb: { width: 132, height: 74, borderRadius: 6, backgroundColor: '#222' },
  meta: { flex: 1, justifyContent: 'center' },
  title: { color: '#FFF', fontSize: 14, fontWeight: '600' },
  sub: { color: '#AAA', fontSize: 12, marginTop: 4 },
});
