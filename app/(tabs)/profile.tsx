import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { StyleSheet } from 'react-native';
import { useEffect } from 'react';
import { UserProfile } from '@/components/feature/UserProfile';
import { colors } from '@/constants/theme';
import { analytics } from '@/services/analytics';

export default function ProfileScreen() {
  const insets = useSafeAreaInsets();

  useEffect(() => {
    analytics.trackScreen('Profile');
  }, []);

  return (
    <SafeAreaView style={[styles.container, { paddingTop: insets.top }]} edges={['top']}>
      <UserProfile />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
});
