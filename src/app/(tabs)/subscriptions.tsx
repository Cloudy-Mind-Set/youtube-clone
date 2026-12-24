import { useEffect, useState } from 'react';
import { View, Text, FlatList, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { supabase } from '../../../lib/supabase';

export default function SubscriptionsScreen() {
  const [channels, setChannels] = useState<any[]>([]);

  useEffect(() => {
    supabase.auth.getUser().then(async ({ data }) => {
      if (!data.user) return;
      const { data: subs } = await supabase
        .from('subscriptions')
        .select('channel_id, profiles!subscriptions_channel_id_fkey(username)')
        .eq('subscriber_id', data.user.id);
      if (subs) setChannels(subs);
    });
  }, []);

  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.heading}>Subscriptions</Text>
      <FlatList
        data={channels}
        keyExtractor={(item) => item.channel_id}
        ListEmptyComponent={<Text style={styles.muted}>Abhi koi channel subscribed nahi hai.</Text>}
        renderItem={({ item }) => (
          <View style={styles.row}>
            <Text style={styles.name}>{item.profiles?.username || item.channel_id}</Text>
          </View>
        )}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0F0F0F', padding: 16 },
  heading: { color: '#FFF', fontSize: 22, fontWeight: '700', marginBottom: 14 },
  row: { paddingVertical: 14, borderBottomColor: '#272727', borderBottomWidth: 1 },
  name: { color: '#FFF', fontSize: 16 },
  muted: { color: '#AAAAAA' },
});
