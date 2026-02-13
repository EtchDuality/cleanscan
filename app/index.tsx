import { Redirect } from 'expo-router';
import { useLifestyleMode } from '@/hooks/useLifestyleMode';
import { View, ActivityIndicator, StyleSheet } from 'react-native';
import { AuthRouter } from '@/template';
import { colors } from '@/constants/theme';

export default function Index() {
  const { hasProfile, isLoading } = useLifestyleMode();

  if (isLoading) {
    return (
      <View style={styles.loading}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  if (!hasProfile) {
    return <Redirect href="/onboarding" />;
  }

  return (
    <AuthRouter loginRoute="/login">
      <Redirect href="/(tabs)" />
    </AuthRouter>
  );
}

const styles = StyleSheet.create({
  loading: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.background,
  },
});
