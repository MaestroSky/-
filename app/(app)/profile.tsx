import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { useAuth } from '@/contexts/AuthContext';
import { useLanguage } from '@/contexts/LanguageContext';
import { useRouter } from 'expo-router';
import { LogOut, User, Globe } from 'lucide-react-native';

export default function ProfileScreen() {
  const { user, signOut } = useAuth();
  const { language, setLanguage, t } = useLanguage();
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  async function handleSignOut() {
    Alert.alert(t('profile.confirmSignOut'), t('profile.areYouSure'), [
      {
        text: t('profile.cancel'),
        onPress: () => {},
        style: 'cancel',
      },
      {
        text: t('profile.signOut'),
        onPress: async () => {
          setLoading(true);
          try {
            await signOut();
            router.replace('/(auth)/login');
          } catch (error) {
            Alert.alert(t('map.error'), t('map.locationError'));
          } finally {
            setLoading(false);
          }
        },
        style: 'destructive',
      },
    ]);
  }

  function handleLanguageChange(lang: 'en' | 'uk') {
    setLanguage(lang);
  }

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.headerSection}>
          <View style={styles.avatarContainer}>
            <User size={40} color="white" strokeWidth={2} />
          </View>
          <Text style={styles.username}>{user?.username || t('profile.notSet')}</Text>
          <Text style={styles.userEmail}>{user?.diya_id || 'diya_user'}</Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>{t('profile.accountInfo')}</Text>

          <View style={styles.infoRow}>
            <View style={styles.infoIcon}>
              <User size={20} color="#2563eb" strokeWidth={2} />
            </View>
            <View style={styles.infoContent}>
              <Text style={styles.infoLabel}>{t('profile.fullName')}</Text>
              <Text style={styles.infoValue}>{user?.username || t('profile.notSet')}</Text>
            </View>
          </View>

          <View style={styles.infoRow}>
            <View style={styles.infoIcon}>
              <Globe size={20} color="#2563eb" strokeWidth={2} />
            </View>
            <View style={styles.infoContent}>
              <Text style={styles.infoLabel}>{t('profile.diyaId')}</Text>
              <Text style={styles.infoValue}>{user?.diya_id || 'diya_user'}</Text>
            </View>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>{t('profile.language')}</Text>

          <View style={styles.languageContainer}>
            <TouchableOpacity
              style={[
                styles.languageButton,
                language === 'en' && styles.languageButtonActive,
              ]}
              onPress={() => handleLanguageChange('en')}
            >
              <Text
                style={[
                  styles.languageButtonText,
                  language === 'en' && styles.languageButtonTextActive,
                ]}
              >
                {t('profile.english')}
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[
                styles.languageButton,
                language === 'uk' && styles.languageButtonActive,
              ]}
              onPress={() => handleLanguageChange('uk')}
            >
              <Text
                style={[
                  styles.languageButtonText,
                  language === 'uk' && styles.languageButtonTextActive,
                ]}
              >
                {t('profile.ukrainian')}
              </Text>
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>{t('profile.about')}</Text>

          <View style={styles.aboutBox}>
            <Text style={styles.aboutTitle}>{t('profile.whatIs')}</Text>
            <Text style={styles.aboutText}>
              {t('profile.whatIsText')}
            </Text>
          </View>

          <View style={styles.aboutBox}>
            <Text style={styles.aboutTitle}>{t('profile.howWorks')}</Text>
            <Text style={styles.aboutText}>
              {t('profile.howWorksText')}
            </Text>
          </View>

          <View style={styles.aboutBox}>
            <Text style={styles.aboutTitle}>{t('profile.privacy')}</Text>
            <Text style={styles.aboutText}>
              {t('profile.privacyText')}
            </Text>
          </View>
        </View>

        <TouchableOpacity
          style={[styles.signOutButton, loading && styles.buttonDisabled]}
          onPress={handleSignOut}
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator color="white" />
          ) : (
            <>
              <LogOut size={20} color="white" strokeWidth={2} />
              <Text style={styles.signOutButtonText}>{t('profile.signOut')}</Text>
            </>
          )}
        </TouchableOpacity>

        <Text style={styles.versionText}>{t('profile.version')}</Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#ffffff',
  },
  content: {
    flexGrow: 1,
    paddingHorizontal: 24,
    paddingTop: 24,
    paddingBottom: 40,
  },
  headerSection: {
    alignItems: 'center',
    marginBottom: 32,
  },
  avatarContainer: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#2563eb',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },
  username: {
    fontSize: 24,
    fontWeight: '700',
    color: '#1e293b',
  },
  userEmail: {
    fontSize: 14,
    color: '#64748b',
    marginTop: 4,
  },
  section: {
    marginBottom: 32,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#1e293b',
    marginBottom: 16,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#e2e8f0',
  },
  infoIcon: {
    width: 40,
    height: 40,
    borderRadius: 8,
    backgroundColor: '#f1f5f9',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  infoContent: {
    flex: 1,
  },
  infoLabel: {
    fontSize: 12,
    color: '#94a3b8',
    fontWeight: '500',
    marginBottom: 2,
  },
  infoValue: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1e293b',
  },
  aboutBox: {
    backgroundColor: '#f8fafc',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
  },
  aboutTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#1e293b',
    marginBottom: 8,
  },
  aboutText: {
    fontSize: 13,
    color: '#64748b',
    lineHeight: 20,
  },
  signOutButton: {
    backgroundColor: '#dc2626',
    borderRadius: 8,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
    marginTop: 24,
    gap: 8,
  },
  buttonDisabled: {
    opacity: 0.6,
  },
  signOutButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
  versionText: {
    fontSize: 12,
    color: '#cbd5e1',
    textAlign: 'center',
    marginTop: 24,
  },
  languageContainer: {
    flexDirection: 'row',
    gap: 12,
  },
  languageButton: {
    flex: 1,
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 8,
    borderWidth: 2,
    borderColor: '#e2e8f0',
    backgroundColor: '#f8fafc',
    alignItems: 'center',
  },
  languageButtonActive: {
    backgroundColor: '#2563eb',
    borderColor: '#2563eb',
  },
  languageButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1e293b',
  },
  languageButtonTextActive: {
    color: 'white',
  },
});
