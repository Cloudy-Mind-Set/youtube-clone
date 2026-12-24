import { useEffect, useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { supabase } from '../../../lib/supabase';

export default function ProfileScreen() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [userEmail, setUserEmail] = useState<string | null>(null);

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => setUserEmail(data.user?.email ?? null));
  }, []);

  const signIn = async () => {
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) return Alert.alert('Login error', error.message);
    setUserEmail(data.user?.email ?? null);
  };

  const signUp = async () => {
    const { error } = await supabase.auth.signUp({ email, password });
    if (error) return Alert.alert('Signup error', error.message);
    Alert.alert('Account created', 'Email verify karke login karein.');
  };

  const signOut = async () => {
    await supabase.auth.signOut();
    setUserEmail(null);
  };

  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.heading}>You</Text>
      {userEmail ? (
        <View style={styles.box}>
          <Text style={styles.text}>Signed in as: {userEmail}</Text>
          <TouchableOpacity style={[styles.btn, styles.danger]} onPress={signOut}>
            <Text style={styles.btnText}>Sign Out</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <View style={styles.box}>
          <TextInput
            style={styles.input}
            placeholder="Email"
            placeholderTextColor="#888"
            autoCapitalize="none"
            value={email}
            onChangeText={setEmail}
          />
          <TextInput
            style={styles.input}
            placeholder="Password"
            placeholderTextColor="#888"
            secureTextEntry
            value={password}
            onChangeText={setPassword}
          />
          <TouchableOpacity style={[styles.btn, styles.primary]} onPress={signIn}>
            <Text style={styles.btnText}>Sign In</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.btn} onPress={signUp}>
            <Text style={styles.btnText}>Create Account</Text>
          </TouchableOpacity>
        </View>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0F0F0F', padding: 16 },
  heading: { color: '#FFF', fontSize: 22, fontWeight: '700', marginBottom: 16 },
  box: { gap: 12 },
  input: { backgroundColor: '#1E1E1E', color: '#FFF', padding: 14, borderRadius: 8 },
  btn: { backgroundColor: '#272727', padding: 14, borderRadius: 8, alignItems: 'center' },
  primary: { backgroundColor: '#FF0000' },
  danger: { backgroundColor: '#8B0000' },
  btnText: { color: '#FFF', fontWeight: '600' },
  text: { color: '#FFF', fontSize: 16 },
});
