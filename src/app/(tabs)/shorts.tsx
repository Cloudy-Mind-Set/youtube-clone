import { useEffect, useState } from 'react';
import { View, Text, FlatList, Dimensions, StyleSheet } from 'react-native';
import { useVideoPlayer, VideoView } from 'expo-video';
import { supabase } from '../../../lib/supabase';

const { height } = Dimensions.get('window');

type ShortItem = {
  id: string;
  title: string;
  video_url: string;
};

function ShortPlayer({ item }: { item: ShortItem }) {
  const player = useVideoPlayer(item.video_url, (p) => {
    p.loop = true;
    p.play();
  });

  return (
    <View style={styles.page}>
      <VideoView player={player} style={styles.video} contentFit="cover" />
      <View style={styles.overlay}>
        <Text style={styles.title}>{item.title}</Text>
      </View>
    </View>
  );
}

export default function ShortsScreen() {
  const [shorts, setShorts] = useState<ShortItem[]>([]);

  useEffect(() => {
    supabase
      .from('videos')
      .select('id, title, video_url')
      .eq('is_short', true)
      .order('created_at', { ascending: false })
      .then(({ data }) => {
        if (data) setShorts(data as ShortItem[]);
      });
  }, []);

  if (!shorts.length) {
    return (
      <View style={[styles.page, styles.center]}>
        <Text style={styles.title}>No Shorts yet</Text>
      </View>
    );
  }

  return (
    <FlatList
      data={shorts}
      keyExtractor={(item) => item.id}
      pagingEnabled
      showsVerticalScrollIndicator={false}
      renderItem={({ item }) => <ShortPlayer item={item} />}
    />
  );
}

const styles = StyleSheet.create({
  page: { width: '100%', height: height - 60, backgroundColor: '#000' },
  video: { width: '100%', height: '100%' },
  overlay: { position: 'absolute', bottom: 24, left: 16, right: 16 },
  title: { color: '#FFFFFF', fontSize: 16, fontWeight: '600' },
  center: { justifyContent: 'center', alignItems: 'center' },
});
