import { useState } from 'react';
import { Alert, Pressable, Text, TextInput, View } from 'react-native';
import { router } from 'expo-router';
import { supabase } from '../src/lib/supabase';

export default function SignIn() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const submit = async (signUp = false) => {
    setLoading(true);
    const { error } = signUp
      ? await supabase.auth.signUp({ email, password })
      : await supabase.auth.signInWithPassword({ email, password });
    setLoading(false);
    if (error) Alert.alert('Authentication error', error.message);
    else if (signUp) Alert.alert('Check your email', 'Confirm your account, then sign in.');
    else router.replace('/calendar');
  };

  return (
    <View style={{ flex: 1, justifyContent: 'center', gap: 12, padding: 24 }}>
      <Text style={{ fontSize: 24, fontWeight: '700', textAlign: 'center' }}>Scheduler</Text>
      <TextInput autoCapitalize="none" keyboardType="email-address" placeholder="Email" value={email} onChangeText={setEmail} style={{ borderWidth: 1, borderRadius: 8, padding: 12 }} />
      <TextInput secureTextEntry placeholder="Password" value={password} onChangeText={setPassword} style={{ borderWidth: 1, borderRadius: 8, padding: 12 }} />
      <Pressable disabled={loading} onPress={() => submit(false)} style={{ backgroundColor: '#2563eb', borderRadius: 8, padding: 14 }}><Text style={{ color: 'white', textAlign: 'center' }}>Sign in</Text></Pressable>
      <Pressable disabled={loading} onPress={() => submit(true)}><Text style={{ color: '#2563eb', textAlign: 'center' }}>Create account</Text></Pressable>
    </View>
  );
}
