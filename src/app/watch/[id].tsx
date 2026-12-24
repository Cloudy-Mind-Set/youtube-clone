import { useEffect, useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  FlatList,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams } from 'expo-router';
import { useVideoPlayer, VideoView } from 'expo-video';
import { Ionicons } from '@expo/vector-icons';
import { supabase } from '../../../lib/supabase';

type VideoDetail = {
  id: string;
  user_id: string;
  title: string;
  description: string | null;
  video_url: string;
  views: number;
  profiles?: { username?: string; subscribers_count?: number } | null;
};

type CommentItem = {
  id: string;
  body: string;
  created_at: string;
  profiles?: { username?: string } | null;
};

export default function WatchScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const [video, setVideo] = useState<VideoDetail | null>(null);
  const [liked, setLiked] = useState(false);
  const [subscribed, setSubscribed] = useState(false);
  const [comments, setComments] = useState<CommentItem[]>([]);
  const [commentText, setCommentText] = useState('');
  const [loading, setLoading] = useState(true);

  const player = useVideoPlayer(video?.video_url ?? '', (p) => {
    p.loop = false;
    if (video?.video_url) p.play();
  });

  const loadData = useCallback(async () => {
    if (!id) return;
    setLoading(true);

    const { data: vid } = await supabase
      .from('videos')
      .select('id, user_id, title, description, video_url, views, profiles(username, subscribers_count)')
      .eq('id', id)
      .single();

    if (vid) {
      setVideo(vid as VideoDetail);
    }

    const { data: updatedViews } = await supabase.rpc('increment_video_views', {
      p_video_id: id,
    });
    if (typeof updatedViews === 'number') {
      setVideo((prev) => (prev ? { ...prev, views: updatedViews } : prev));
    }

    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (user && vid) {
      await supabase
        .from('watch_history')
        .upsert({ user_id: user.id, video_id: id, watched_at: new Date().toISOString() });

      const { data: likeRow } = await supabase
        .from('likes')
        .select('video_id')
        .eq('user_id', user.id)
        .eq('video_id', id)
        .maybeSingle();
      setLiked(!!likeRow);

      const { data: subRow } = await supabase
        .from('subscriptions')
        .select('channel_id')
        .eq('subscriber_id', user.id)
        .eq('channel_id', vid.user_id)
        .maybeSingle();
      setSubscribed(!!subRow);
    }

    const { data: cmts } = await supabase
      .from('comments')
      .select('id, body, created_at, profiles(username)')
      .eq('video_id', id)
      .order('created_at', { ascending: false });
    setComments((cmts as CommentItem[]) || []);
    setLoading(false);
  }, [id]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const toggleLike = async () => {
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user || !id) return;

    if (liked) {
      await supabase.from('likes').delete().eq('user_id', user.id).eq('video_id', id);
      setLiked(false);
    } else {
      await supabase.from('likes').insert({ user_id: user.id, video_id: id });
      setLiked(true);
    }
  };

  const toggleSubscribe = async () => {
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user || !video || user.id === video.user_id) return;

    if (subscribed) {
      await supabase
        .from('subscriptions')
        .delete()
        .eq('subscriber_id', user.id)
        .eq('channel_id', video.user_id);
      setSubscribed(false);
    } else {
      await supabase
        .from('subscriptions')
        .insert({ subscriber_id: user.id, channel_id: video.user_id });
      setSubscribed(true);
    }
  };

  const postComment = async () => {
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user || !id || !commentText.trim()) return;

    const { data, error } = await supabase
      .from('comments')
      .insert({ user_id: user.id, video_id: id, body: commentText.trim() })
      .select('id, body, created_at, profiles(username)')
      .single();

    if (!error && data) {
      setComments((prev) => [data as CommentItem, ...prev]);
      setCommentText('');
    }
  };

  if (loading || !video) {
    return (
      <SafeAreaView style={styles.center}>
        <ActivityIndicator color="#FFF" />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <VideoView player={player} style={styles.player} nativeControls />

      <FlatList
        data={comments}
        keyExtractor={(item) => item.id}
        ListHeaderComponent={
          <View style={styles.headerBox}>
            <Text style={styles.title}>{video.title}</Text>
            <Text style={styles.muted}>{video.views ?? 0} views</Text>

            <View style={styles.channelRow}>
              <Text style={styles.channelName}>{video.profiles?.username || 'Channel'}</Text>
              <TouchableOpacity
                style={[styles.subBtn, subscribed && styles.subBtnActive]}
                onPress={toggleSubscribe}
              >
                <Text style={styles.subText}>{subscribed ? 'Subscribed' : 'Subscribe'}</Text>
              </TouchableOpacity>
            </View>

            <View style={styles.actions}>
              <TouchableOpacity style={styles.chip} onPress={toggleLike}>
                <Ionicons
                  name={liked ? 'thumbs-up' : 'thumbs-up-outline'}
                  size={18}
                  color="#FFF"
                />
                <Text style={styles.chipText}>{liked ? 'Liked' : 'Like'}</Text>
              </TouchableOpacity>
            </View>

            {video.description ? <Text style={styles.desc}>{video.description}</Text> : null}

            <View style={styles.commentBox}>
              <TextInput
                style={styles.input}
                placeholder="Add a comment..."
                placeholderTextColor="#888"
                value={commentText}
                onChangeText={setCommentText}
              />
              <TouchableOpacity style={styles.postBtn} onPress={postComment}>
                <Text style={styles.postText}>Post</Text>
              </TouchableOpacity>
            </View>
          </View>
        }
        renderItem={({ item }) => (
          <View style={styles.commentRow}>
            <Text style={styles.commentAuthor}>{item.profiles?.username || 'User'}</Text>
            <Text style={styles.commentBody}>{item.body}</Text>
          </View>
        )}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0F0F0F' },
  center: { flex: 1, backgroundColor: '#0F0F0F', justifyContent: 'center', alignItems: 'center' },
  player: { width: '100%', height: 230, backgroundColor: '#000' },
  headerBox: { padding: 14, gap: 10 },
  title: { color: '#FFF', fontSize: 18, fontWeight: '700' },
  muted: { color: '#AAA', fontSize: 13 },
  channelRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  channelName: { color: '#FFF', fontSize: 15, fontWeight: '600' },
  subBtn: { backgroundColor: '#FF0000', paddingHorizontal: 14, paddingVertical: 8, borderRadius: 20 },
  subBtnActive: { backgroundColor: '#333' },
  subText: { color: '#FFF', fontWeight: '600' },
  actions: { flexDirection: 'row', gap: 10 },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#272727',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
  },
  chipText: { color: '#FFF', fontWeight: '600' },
  desc: { color: '#DDD', fontSize: 14, lineHeight: 20 },
  commentBox: { flexDirection: 'row', gap: 8, marginTop: 6 },
  input: {
    flex: 1,
    backgroundColor: '#1E1E1E',
    color: '#FFF',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderWidth: 1,
    borderColor: '#333',
  },
  postBtn: { backgroundColor: '#272727', justifyContent: 'center', paddingHorizontal: 16, borderRadius: 8 },
  postText: { color: '#FFF', fontWeight: '600' },
  commentRow: { paddingHorizontal: 14, paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: '#1E1E1E' },
  commentAuthor: { color: '#AAA', fontSize: 12, fontWeight: '600' },
  commentBody: { color: '#FFF', fontSize: 14, marginTop: 2 },
});
