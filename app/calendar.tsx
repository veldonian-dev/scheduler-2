import { useCallback, useEffect, useState } from 'react';
import { Alert, FlatList, Pressable, RefreshControl, Text, View } from 'react-native';
import { router } from 'expo-router';
import { cancelRegistration, getCalendar, registerForClass, type AppClass } from '../src/lib/classes';
import { supabase } from '../src/lib/supabase';

export default function Calendar() {
  const [classes, setClasses] = useState<AppClass[]>([]);
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async () => {
    const now = new Date();
    const end = new Date(now); end.setDate(end.getDate() + 30);
    try { setClasses(await getCalendar(now.toISOString(), end.toISOString())); }
    catch (error: any) { Alert.alert('Unable to load calendar', error.message); }
  }, []);

  useEffect(() => { load(); }, [load]);

  async function toggle(item: AppClass) {
    try {
      item.is_registered ? await cancelRegistration(item.id) : await registerForClass(item.id);
      await load();
    } catch (error: any) { Alert.alert('Booking unavailable', error.message); }
  }

  async function signOut() {
    await supabase.auth.signOut();
    router.replace('/sign-in');
  }

  return (
    <View style={{ flex: 1, padding: 16 }}>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 12 }}><Text style={{ fontSize: 24, fontWeight: '700' }}>Upcoming classes</Text><Pressable onPress={signOut}><Text style={{ color: '#2563eb' }}>Sign out</Text></Pressable></View>
      <FlatList
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={async () => { setRefreshing(true); await load(); setRefreshing(false); }} />}
        data={classes}
        keyExtractor={(item) => item.id}
        ItemSeparatorComponent={() => <View style={{ height: 12 }} />}
        renderItem={({ item }) => (
          <View style={{ borderWidth: 1, borderColor: '#d1d5db', borderRadius: 12, padding: 16 }}>
            <Text style={{ fontSize: 18, fontWeight: '700' }}>{item.title}</Text>
            {item.description ? <Text style={{ marginTop: 4 }}>{item.description}</Text> : null}
            <Text style={{ marginTop: 8 }}>{new Date(item.starts_at).toLocaleString()}</Text>
            <Text>{item.registered_count}/{item.capacity} registered</Text>
            <Pressable onPress={() => toggle(item)} style={{ marginTop: 12, backgroundColor: item.is_registered ? '#dc2626' : '#2563eb', borderRadius: 8, padding: 12 }}>
              <Text style={{ color: 'white', textAlign: 'center', fontWeight: '700' }}>{item.is_registered ? 'Cancel registration' : 'Register'}</Text>
            </Pressable>
          </View>
        )}
        ListEmptyComponent={<Text>No upcoming classes.</Text>}
      />
    </View>
  );
}
