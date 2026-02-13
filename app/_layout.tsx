import { Stack } from 'expo-router';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { AlertProvider, AuthProvider } from '@/template';
import { AppErrorBoundary } from '@/components/system/AppErrorBoundary';
import { colors } from '@/constants/theme';
import { revenueCat } from '@/services/revenuecat';

export default function RootLayout() {
  useEffect(() => {
    // Initialize RevenueCat on app start
    revenueCat.initialize().catch(console.error);
  }, []);

  return (
    <AppErrorBoundary>
      <AlertProvider>
        <AuthProvider>
          <SafeAreaProvider>
            <StatusBar style="light" />
            <Stack
              screenOptions={{
                headerShown: false,
                contentStyle: { backgroundColor: colors.background },
                animation: 'fade',
              }}
            >
              <Stack.Screen name="index" />
              <Stack.Screen 
                name="login" 
                options={{ 
                  headerShown: false,
                  presentation: 'card',
                  animation: 'slide_from_bottom',
                }} 
              />
              <Stack.Screen 
                name="onboarding" 
                options={{ 
                  headerShown: false,
                  presentation: 'card',
                  animation: 'none',
                }} 
              />
              <Stack.Screen 
                name="legal/privacy" 
                options={{ 
                  headerShown: false,
                  presentation: 'card',
                }} 
              />
              <Stack.Screen 
                name="legal/terms" 
                options={{ 
                  headerShown: false,
                  presentation: 'card',
                }} 
              />
            </Stack>
          </SafeAreaProvider>
        </AuthProvider>
      </AlertProvider>
    </AppErrorBoundary>
  );
}
