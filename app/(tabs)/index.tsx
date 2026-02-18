import { useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  StyleSheet,
  TextInput,
  View,
} from 'react-native';

import ParallaxScrollView from '@/components/parallax-scroll-view';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import type { UserRole } from '@/services/auth';
import { getCurrentUser, login, logout, signup } from '@/services/auth';

type Mode = 'login' | 'signup';

export default function AuthScreen() {
  const [mode, setMode] = useState<Mode>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [role, setRole] = useState<UserRole>('parent');
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [userVersion, setUserVersion] = useState(0);

  const currentUser = getCurrentUser();

  function handleSwitchMode(nextMode: Mode) {
    setMode(nextMode);
    setError(null);
    setMessage(null);
  }

  function handleSubmit() {
    setError(null);
    setMessage(null);

    if (!email || !password) {
      setError('Please enter an email and password.');
      return;
    }

    if (mode === 'signup') {
      if (password !== confirmPassword) {
        setError('Passwords do not match.');
        return;
      }

      const result = signup(email, password, role);
      if (!result.ok) {
        setError(result.error);
        return;
      }

      setMessage(`Account created for ${result.user.email} as ${result.user.role}.`);
      setUserVersion((v) => v + 1);
      return;
    }

    const result = login(email, password);
    if (!result.ok) {
      setError(result.error);
      return;
    }

    setMessage(`Logged in as ${result.user.email}.`);
    setUserVersion((v) => v + 1);
  }

  function handleLogout() {
    logout();
    setUserVersion((v) => v + 1);
    setMessage('You have been logged out.');
  }

  return (
    <ParallaxScrollView
      headerBackgroundColor={{ light: '#A1CEDC', dark: '#1D3D47' }}
      headerImage={null}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.container}>
        <ThemedView style={styles.card}>
          <ThemedText type="title" style={styles.title}>
            Parent–Child Tracker
          </ThemedText>
          <ThemedText style={styles.subtitle}>
          </ThemedText>

          <View style={styles.modeRow}>
            <Pressable
              onPress={() => handleSwitchMode('login')}
              style={[styles.modeButton, mode === 'login' && styles.modeButtonActive]}>
              <ThemedText type="defaultSemiBold">Login</ThemedText>
            </Pressable>
            <Pressable
              onPress={() => handleSwitchMode('signup')}
              style={[styles.modeButton, mode === 'signup' && styles.modeButtonActive]}>
              <ThemedText type="defaultSemiBold">Sign up</ThemedText>
            </Pressable>
          </View>

          <View style={styles.fieldGroup}>
            <ThemedText type="defaultSemiBold">Email</ThemedText>
            <TextInput
              autoCapitalize="none"
              autoCorrect={false}
              keyboardType="email-address"
              placeholder="you@example.com"
              placeholderTextColor="#999"
              style={styles.input}
              value={email}
              onChangeText={setEmail}
            />
          </View>

          <View style={styles.fieldGroup}>
            <ThemedText type="defaultSemiBold">Password</ThemedText>
            <TextInput
              secureTextEntry
              placeholder="Enter password"
              placeholderTextColor="#999"
              style={styles.input}
              value={password}
              onChangeText={setPassword}
            />
          </View>

          {mode === 'signup' && (
            <>
              <View style={styles.fieldGroup}>
                <ThemedText type="defaultSemiBold">Confirm password</ThemedText>
                <TextInput
                  secureTextEntry
                  placeholder="Re-enter password"
                  placeholderTextColor="#999"
                  style={styles.input}
                  value={confirmPassword}
                  onChangeText={setConfirmPassword}
                />
              </View>

              <View style={styles.fieldGroup}>
                <ThemedText type="defaultSemiBold">Account type</ThemedText>
                <View style={styles.roleRow}>
                  <Pressable
                    onPress={() => setRole('parent')}
                    style={[styles.roleButton, role === 'parent' && styles.roleButtonActive]}>
                    <ThemedText>Parent</ThemedText>
                  </Pressable>
                  <Pressable
                    onPress={() => setRole('child')}
                    style={[styles.roleButton, role === 'child' && styles.roleButtonActive]}>
                    <ThemedText>Child</ThemedText>
                  </Pressable>
                </View>
              </View>
            </>
          )}

          {error && <ThemedText style={styles.errorText}>{error}</ThemedText>}
          {message && <ThemedText style={styles.messageText}>{message}</ThemedText>}

          <Pressable onPress={handleSubmit} style={styles.primaryButton}>
            <ThemedText type="defaultSemiBold" style={styles.primaryButtonLabel}>
              {mode === 'login' ? 'Login' : 'Create account'}
            </ThemedText>
          </Pressable>

          {currentUser && (
            <ThemedView style={styles.currentUserBox} key={userVersion}>
              <ThemedText type="defaultSemiBold">Current session</ThemedText>
              <ThemedText>Email: {currentUser.email}</ThemedText>
              <ThemedText>Role: {currentUser.role}</ThemedText>
              <Pressable onPress={handleLogout} style={styles.secondaryButton}>
                <ThemedText type="defaultSemiBold" style={styles.secondaryButtonLabel}>
                  Logout
                </ThemedText>
              </Pressable>
            </ThemedView>
          )}
        </ThemedView>
      </KeyboardAvoidingView>
    </ParallaxScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: 16,
    paddingVertical: 24,
    justifyContent: 'center',
  },
  card: {
    gap: 16,
  },
  title: {
    textAlign: 'center',
  },
  subtitle: {
    textAlign: 'center',
  },
  modeRow: {
    flexDirection: 'row',
    gap: 8,
    justifyContent: 'center',
  },
  modeButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: '#ccc',
  },
  modeButtonActive: {
    backgroundColor: '#A1CEDC',
    borderColor: '#4C8DA0',
  },
  fieldGroup: {
    gap: 4,
  },
  input: {
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    backgroundColor: '#fff',
  },
  roleRow: {
    flexDirection: 'row',
    gap: 8,
  },
  roleButton: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#ccc',
    alignItems: 'center',
  },
  roleButtonActive: {
    backgroundColor: '#A1CEDC',
    borderColor: '#4C8DA0',
  },
  errorText: {
    color: '#b91c1c',
  },
  messageText: {
    color: '#166534',
  },
  primaryButton: {
    marginTop: 8,
    backgroundColor: '#2563eb',
    paddingVertical: 12,
    borderRadius: 999,
    alignItems: 'center',
  },
  primaryButtonLabel: {
    color: '#fff',
  },
  currentUserBox: {
    marginTop: 16,
    padding: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#ccc',
    gap: 4,
  },
  secondaryButton: {
    marginTop: 8,
    paddingVertical: 8,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: '#666',
    alignItems: 'center',
  },
  secondaryButtonLabel: {
    color: '#111',
  },
});
