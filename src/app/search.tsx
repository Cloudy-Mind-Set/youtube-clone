import { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  FlatList,
  Image,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { supabase } from '../../lib/supabase';

type SearchVideo = {
  id: string;
  title: string;
  thumbnail_url: string;
  views: number;
  is_short: boolean;
  profiles?: { username?: string | null } | null;
};

export default function SearchScreen() {
  const router = useRouter();
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<SearchVideo[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const trimmed = query.trim();
    if (!trimmed) {
      setResults([]);
      return;
    }

    const timer = setTimeout(async () => {
      setLoading(true);
      const { data, error } = await supabase
        .from('videos')
        .select('id, title, thumbnail_url, views, is_short, profiles(username)')
        .ilike('title', `%${trimmed}%`)
        .order('created_at', { ascending: false })
        .limit(30);

      if (!error && data) {
        setResults(data as SearchVideo[]);
      }
      setLoading(false);
    }, 250);

    return () => clearTimeout(timer);
  }, [query]);

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.searchBar}>
        <TouchableOpacity onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={24} color="#FFF" />
        </TouchableOpacity>
        <TextInput
          style={styles.input}
          placeholder="Search YouTube"
          placeholderTextColor="#888"
          autoFocus
          value={query}
          onChangeText={setQuery}
        />
        {query.length > 0 && (
          <TouchableOpacity onPress={() => setQuery('')}>
            <Ionicons name="close" size={20} color="#AAA" />
          </TouchableOpacity>
        )}
      </View>

      {loading ? (
        <ActivityIndicator color="#FF0000" style={styles.loader} />
      ) : (
        <FlatList
          data={results}
          keyExtractor={(item) => item.id}
          ListEmptyComponent={
            <Text style={styles.muted}>
              {query.trim() ? 'Koi matching video nahi mila.' : 'Title likh kar search karein.'}
            </Text>
          }
          renderItem={({ item }) => (
            <TouchableOpacity style={styles.row} onPress={() => router.push(`/watch/${item.id}`)}>
              <Image source={{ uri: item.thumbnail_url }} style={styles.thumb} />
              <View style={styles.meta}>
                <Text style={styles.title} numberOfLines={2}>{item.title}</Text>
                <Text style={styles.sub}>
                  {item.profiles?.username || 'Channel'} · {item.views ?? 0} views
                  {item.is_short ? ' · Short' : ''}
                </Text>
              </View>
            </TouchableOpacity>
          )}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0F0F0F' },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderBottomColor: '#272727',
    borderBottomWidth: 1,
  },
  input: {
    flex: 1,
    backgroundColor: '#1E1E1E',
    color: '#FFF',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
  },
  loader: { marginTop: 24 },
  muted: { color: '#AAA', textAlign: 'center', marginTop: 32 },
  row: { flexDirection: 'row', gap: 10, padding: 10 },
  thumb: { width: 132, height: 74, borderRadius: 6, backgroundColor: '#222' },
  meta: { flex: 1, justifyContent: 'center' },
  title: { color: '#FFF', fontSize: 14, fontWeight: '600' },
  sub: { color: '#AAA', fontSize: 12, marginTop: 4 },
});
