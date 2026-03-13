import React, { useState, useEffect } from 'react';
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
import * as Location from 'expo-location';
import { useThreats } from '@/contexts/ThreatsContext';
import { Zap, Radio, Check } from 'lucide-react-native';

type Step = 'type' | 'detection' | 'confirm';
type ThreatType = 'fpv' | 'shaheed' | null;
type DetectionMethod = 'visual' | 'audio' | null;

export default function ReportScreen() {
  const [step, setStep] = useState<Step>('type');
  const [threatType, setThreatType] = useState<ThreatType>(null);
  const [detectionMethod, setDetectionMethod] = useState<DetectionMethod>(null);
  const [loading, setLoading] = useState(false);
  const [userLocation, setUserLocation] = useState<{
    latitude: number;
    longitude: number;
  } | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const { reportThreat } = useThreats();

  useEffect(() => {
    getUserLocation();
  }, []);

  async function getUserLocation() {
    try {
      const location = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.High,
      });

      setUserLocation({
        latitude: location.coords.latitude,
        longitude: location.coords.longitude,
      });
    } catch (error) {
      console.error('Error getting location:', error);
      Alert.alert('Error', 'Could not get your location');
    }
  }

  async function handleSubmitReport() {
    if (!threatType || !detectionMethod || !userLocation) return;

    setLoading(true);

    try {
      await reportThreat(
        userLocation.latitude,
        userLocation.longitude,
        threatType,
        detectionMethod
      );

      setSubmitted(true);
      setTimeout(() => {
        setStep('type');
        setThreatType(null);
        setDetectionMethod(null);
        setSubmitted(false);
      }, 2500);
    } catch (error) {
      Alert.alert('Error', 'Failed to submit report');
      console.error('Error submitting report:', error);
    } finally {
      setLoading(false);
    }
  }

  function handleNext() {
    if (step === 'type' && threatType) {
      setStep('detection');
    } else if (step === 'detection' && detectionMethod) {
      setStep('confirm');
    }
  }

  function handleBack() {
    if (step === 'detection') {
      setStep('type');
      setDetectionMethod(null);
    } else if (step === 'confirm') {
      setStep('detection');
    }
  }

  if (submitted) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.successContainer}>
          <View style={styles.successIcon}>
            <Check size={48} color="white" strokeWidth={2} />
          </View>
          <Text style={styles.successTitle}>Threat Reported!</Text>
          <Text style={styles.successMessage}>
            Your report has been submitted and is now visible to the community.
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.content}>
        {step === 'type' && (
          <View style={styles.stepContainer}>
            <Text style={styles.stepTitle}>What type of threat?</Text>
            <Text style={styles.stepSubtitle}>
              Select the type of aircraft you detected
            </Text>

            <View style={styles.optionsContainer}>
              <TouchableOpacity
                style={[
                  styles.optionCard,
                  threatType === 'fpv' && styles.optionCardSelected,
                ]}
                onPress={() => setThreatType('fpv')}
              >
                <View style={styles.optionHeader}>
                  <Text style={styles.optionIcon}>🚁</Text>
                  <Text style={styles.optionTitle}>FPV Drone</Text>
                </View>
                <Text style={styles.optionDescription}>
                  First-person view drone or quadcopter
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[
                  styles.optionCard,
                  threatType === 'shaheed' && styles.optionCardSelected,
                ]}
                onPress={() => setThreatType('shaheed')}
              >
                <View style={styles.optionHeader}>
                  <Text style={styles.optionIcon}>💣</Text>
                  <Text style={styles.optionTitle}>Shaheed</Text>
                </View>
                <Text style={styles.optionDescription}>
                  Unmanned aerial vehicle with payload
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        )}

        {step === 'detection' && (
          <View style={styles.stepContainer}>
            <Text style={styles.stepTitle}>How did you detect it?</Text>
            <Text style={styles.stepSubtitle}>
              Select your detection method
            </Text>

            <View style={styles.optionsContainer}>
              <TouchableOpacity
                style={[
                  styles.optionCard,
                  detectionMethod === 'visual' && styles.optionCardSelected,
                ]}
                onPress={() => setDetectionMethod('visual')}
              >
                <View style={styles.optionHeader}>
                  <Zap size={24} color="#2563eb" strokeWidth={2} />
                  <Text style={styles.optionTitle}>Visual Contact</Text>
                </View>
                <Text style={styles.optionDescription}>
                  I saw it in the sky
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[
                  styles.optionCard,
                  detectionMethod === 'audio' && styles.optionCardSelected,
                ]}
                onPress={() => setDetectionMethod('audio')}
              >
                <View style={styles.optionHeader}>
                  <Radio size={24} color="#2563eb" strokeWidth={2} />
                  <Text style={styles.optionTitle}>Audio Detection</Text>
                </View>
                <Text style={styles.optionDescription}>
                  I heard the characteristic sound
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        )}

        {step === 'confirm' && (
          <View style={styles.stepContainer}>
            <Text style={styles.stepTitle}>Confirm Your Report</Text>

            <View style={styles.confirmContainer}>
              <View style={styles.confirmRow}>
                <Text style={styles.confirmLabel}>Threat Type:</Text>
                <Text style={styles.confirmValue}>
                  {threatType === 'fpv' ? 'FPV Drone' : 'Shaheed'}
                </Text>
              </View>

              <View style={styles.confirmRow}>
                <Text style={styles.confirmLabel}>Detection Method:</Text>
                <Text style={styles.confirmValue}>
                  {detectionMethod === 'visual' ? 'Visual Contact' : 'Audio Detection'}
                </Text>
              </View>

              <View style={styles.confirmRow}>
                <Text style={styles.confirmLabel}>Your Location:</Text>
                <Text style={styles.confirmValue}>
                  {userLocation
                    ? `${userLocation.latitude.toFixed(4)}, ${userLocation.longitude.toFixed(4)}`
                    : 'Getting location...'}
                </Text>
              </View>

              <View style={styles.infoBox}>
                <Text style={styles.infoText}>
                  This threat will be visible to all users for 15 minutes within a 1.5 km radius. Please ensure the information is accurate.
                </Text>
              </View>
            </View>
          </View>
        )}

        <View style={styles.buttonContainer}>
          {step !== 'type' && (
            <TouchableOpacity
              style={styles.backButtonMain}
              onPress={handleBack}
              disabled={loading}
            >
              <Text style={styles.backButtonText}>Back</Text>
            </TouchableOpacity>
          )}

          <TouchableOpacity
            style={[
              styles.nextButton,
              (step === 'type' && !threatType) ||
              (step === 'detection' && !detectionMethod) ||
              loading
                ? styles.nextButtonDisabled
                : {},
            ]}
            onPress={
              step === 'confirm' ? handleSubmitReport : handleNext
            }
            disabled={
              (step === 'type' && !threatType) ||
              (step === 'detection' && !detectionMethod) ||
              loading
            }
          >
            {loading ? (
              <ActivityIndicator color="white" />
            ) : (
              <Text style={styles.nextButtonText}>
                {step === 'confirm' ? 'Submit Report' : 'Next'}
              </Text>
            )}
          </TouchableOpacity>
        </View>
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
    paddingBottom: 24,
    justifyContent: 'space-between',
  },
  stepContainer: {
    flex: 1,
  },
  stepTitle: {
    fontSize: 28,
    fontWeight: '700',
    color: '#1e293b',
    marginBottom: 8,
  },
  stepSubtitle: {
    fontSize: 14,
    color: '#64748b',
    marginBottom: 32,
  },
  optionsContainer: {
    gap: 12,
  },
  optionCard: {
    backgroundColor: '#f8fafc',
    borderWidth: 2,
    borderColor: '#e2e8f0',
    borderRadius: 12,
    padding: 16,
    marginBottom: 8,
  },
  optionCardSelected: {
    backgroundColor: '#eff6ff',
    borderColor: '#2563eb',
  },
  optionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 8,
  },
  optionIcon: {
    fontSize: 28,
  },
  optionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1e293b',
  },
  optionDescription: {
    fontSize: 13,
    color: '#64748b',
    marginLeft: 40,
  },
  confirmContainer: {
    backgroundColor: '#f8fafc',
    borderRadius: 12,
    padding: 20,
    marginBottom: 24,
  },
  confirmRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#e2e8f0',
  },
  confirmLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#64748b',
  },
  confirmValue: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1e293b',
  },
  infoBox: {
    backgroundColor: '#eff6ff',
    borderLeftWidth: 4,
    borderLeftColor: '#2563eb',
    borderRadius: 8,
    padding: 12,
    marginTop: 16,
  },
  infoText: {
    fontSize: 13,
    color: '#1e40af',
    lineHeight: 18,
  },
  buttonContainer: {
    flexDirection: 'row',
    gap: 12,
  },
  backButtonMain: {
    flex: 1,
    backgroundColor: '#f1f5f9',
    borderRadius: 8,
    paddingVertical: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  backButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1e293b',
  },
  nextButton: {
    flex: 1,
    backgroundColor: '#2563eb',
    borderRadius: 8,
    paddingVertical: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  nextButtonDisabled: {
    opacity: 0.5,
  },
  nextButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: 'white',
  },
  successContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 24,
  },
  successIcon: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#16a34a',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 24,
  },
  successTitle: {
    fontSize: 24,
    fontWeight: '700',
    color: '#1e293b',
    marginBottom: 12,
    textAlign: 'center',
  },
  successMessage: {
    fontSize: 16,
    color: '#64748b',
    textAlign: 'center',
    lineHeight: 24,
  },
});
