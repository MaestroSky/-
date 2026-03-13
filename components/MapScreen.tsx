import React, { useEffect, useState } from 'react';
import {
  View,
  StyleSheet,
  SafeAreaView,
  ActivityIndicator,
  Text,
  TouchableOpacity,
  Platform,
  Alert,
} from 'react-native';
import * as Location from 'expo-location';
import { useThreats } from '@/contexts/ThreatsContext';
import { useAuth } from '@/contexts/AuthContext';
import { MapPin, RefreshCw } from 'lucide-react-native';

let MapView: any;
let Marker: any;
let Circle: any;

if (Platform.OS !== 'web') {
  const RNMaps = require('react-native-maps');
  MapView = RNMaps.default;
  Marker = RNMaps.Marker;
  Circle = RNMaps.Circle;
}

export default function MapScreen() {
  const { threats, loading, refreshThreats } = useThreats();
  const { user, updateLocation } = useAuth();
  const [userLocation, setUserLocation] = useState<{
    latitude: number;
    longitude: number;
  } | null>(null);
  const [mapReady, setMapReady] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [locationPermission, setLocationPermission] = useState<boolean | null>(null);

  useEffect(() => {
    checkLocationPermission();
  }, []);

  async function checkLocationPermission() {
    try {
      const { status } = await Location.getForegroundPermissionsAsync();
      setLocationPermission(status === 'granted');
      
      if (status === 'granted') {
        getUserLocation();
        // Обновляем местоположение каждые 10 секунд
        const interval = setInterval(getUserLocation, 10000);
        return () => clearInterval(interval);
      }
    } catch (error) {
      console.error('Error checking permission:', error);
    }
  }

  async function requestLocationPermission() {
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      setLocationPermission(status === 'granted');
      
      if (status === 'granted') {
        getUserLocation();
        const interval = setInterval(getUserLocation, 10000);
        return () => clearInterval(interval);
      }
    } catch (error) {
      console.error('Error requesting permission:', error);
    }
  }

  async function getUserLocation() {
    try {
      const location = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.High,
      });

      const newLocation = {
        latitude: location.coords.latitude,
        longitude: location.coords.longitude,
      };

      setUserLocation(newLocation);

      if (user) {
        await updateLocation(newLocation.latitude, newLocation.longitude);
      }
    } catch (error) {
      console.error('Error getting location:', error);
      Alert.alert('Ошибка', 'Не удалось определить ваше местоположение');
    }
  }

  async function handleRefresh() {
    setRefreshing(true);
    
    if (locationPermission) {
      await getUserLocation();
      await refreshThreats();
    } else {
      await requestLocationPermission();
    }
    
    setRefreshing(false);
  }

  function getThreatColor(threatType: 'fpv' | 'shaheed') {
    return threatType === 'fpv' ? '#f97316' : '#dc2626';
  }

  function getThreatIcon(threatType: 'fpv' | 'shaheed') {
    return threatType === 'fpv' ? '🚁' : '💣';
  }

  const timeRemaining = (expiresAt: string) => {
    const expires = new Date(expiresAt).getTime();
    const now = Date.now();
    const remaining = Math.max(0, Math.floor((expires - now) / 1000));
    const minutes = Math.floor(remaining / 60);
    const seconds = remaining % 60;
    return `${minutes}:${seconds.toString().padStart(2, '0')}`;
  };

  // Если разрешение еще не проверено или не получено
  if (locationPermission === null) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loaderContainer}>
          <ActivityIndicator size="large" color="#2563eb" />
          <Text style={styles.loaderText}>Проверка разрешений...</Text>
        </View>
      </SafeAreaView>
    );
  }

  // Если разрешение отклонено
  if (locationPermission === false) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.permissionContainer}>
          <MapPin size={48} color="#2563eb" strokeWidth={1.5} />
          <Text style={styles.permissionTitle}>Доступ к местоположению</Text>
          <Text style={styles.permissionText}>
            Для отображения угроз рядом с вами приложению нужен доступ к вашему местоположению
          </Text>
          <TouchableOpacity
            style={styles.permissionButton}
            onPress={requestLocationPermission}
          >
            <Text style={styles.permissionButtonText}>Разрешить доступ</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  // Если местоположение еще загружается
  if (loading || !userLocation) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loaderContainer}>
          <ActivityIndicator size="large" color="#2563eb" />
          <Text style={styles.loaderText}>Определение местоположения...</Text>
        </View>
      </SafeAreaView>
    );
  }

  // Веб-версия
  if (Platform.OS === 'web') {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.mapContainer}>
          <View style={styles.mapPlaceholder}>
            <View style={styles.mapHeader}>
              <Text style={styles.mapTitle}>Карта угроз</Text>
              <TouchableOpacity
                style={styles.refreshIcon}
                onPress={handleRefresh}
                disabled={refreshing}
              >
                <RefreshCw
                  size={20}
                  color="white"
                  strokeWidth={2}
                  style={refreshing ? { opacity: 0.6 } : {}}
                />
              </TouchableOpacity>
            </View>

            <View style={styles.locationInfo}>
              <View style={styles.locationRow}>
                <Text style={styles.locationLabel}>Ваше местоположение:</Text>
                <Text style={styles.locationValue}>
                  {userLocation?.latitude.toFixed(4)}, {userLocation?.longitude.toFixed(4)}
                </Text>
              </View>
            </View>

            <View style={styles.threatsContainer}>
              <Text style={styles.threatsTitle}>Активные угрозы ({threats.length})</Text>

              {threats.length === 0 ? (
                <View style={styles.noThreats}>
                  <Text style={styles.noThreatsText}>Нет активных угроз в вашем районе</Text>
                </View>
              ) : (
                <View style={styles.threatsList}>
                  {threats.map((threat, index) => (
                    <View key={threat.id} style={styles.threatItem}>
                      <View style={styles.threatIndex}>
                        <Text style={styles.threatIndexText}>{index + 1}</Text>
                      </View>
                      <View style={styles.threatDetails}>
                        <View style={styles.threatHeader}>
                          <Text style={styles.threatEmoji}>
                            {getThreatIcon(threat.threat_type)}
                          </Text>
                          <Text style={styles.threatType}>
                            {threat.threat_type === 'fpv' ? 'FPV дрон' : 'Shaheed'}
                          </Text>
                          <Text
                            style={[
                              styles.threatTimer,
                              { color: getThreatColor(threat.threat_type) },
                            ]}
                          >
                            {timeRemaining(threat.expires_at)}
                          </Text>
                        </View>
                        <Text style={styles.threatLocation}>
                          {threat.latitude.toFixed(4)}, {threat.longitude.toFixed(4)}
                        </Text>
                        <Text style={styles.threatDetection}>
                          {threat.detection_method === 'visual' ? '👁 Визуально' : '🔊 Аудио'}
                        </Text>
                      </View>
                    </View>
                  ))}
                </View>
              )}
            </View>
          </View>
        </View>

        <View style={styles.stats}>
          <Text style={styles.statsText}>Активных угроз: {threats.length}</Text>
        </View>
      </SafeAreaView>
    );
  }

  // Нативная версия с картой
  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.mapContainer}>
        <MapView
          style={styles.map}
          initialRegion={{
            latitude: userLocation.latitude,
            longitude: userLocation.longitude,
            latitudeDelta: 0.05,
            longitudeDelta: 0.05,
          }}
          onMapReady={() => setMapReady(true)}
        >
          {userLocation && (
            <>
              <Marker
                coordinate={{
                  latitude: userLocation.latitude,
                  longitude: userLocation.longitude,
                }}
                title="Ваше местоположение"
                description={user?.username || 'Вы'}
              >
                <View style={styles.userMarker}>
                  <MapPin size={20} color="#2563eb" fill="#2563eb" />
                </View>
              </Marker>
            </>
          )}

          {threats.map((threat) => (
            <React.Fragment key={threat.id}>
              <Circle
                center={{
                  latitude: threat.latitude,
                  longitude: threat.longitude,
                }}
                radius={1500}
                fillColor="rgba(220, 38, 38, 0.1)"
                strokeColor={getThreatColor(threat.threat_type)}
                strokeWidth={2}
              />

              <Marker
                coordinate={{
                  latitude: threat.latitude,
                  longitude: threat.longitude,
                }}
                title={`${threat.threat_type === 'fpv' ? 'FPV дрон' : 'Shaheed'}`}
                description={`${threat.detection_method === 'visual' ? 'Визуально' : 'Аудио'} | ${timeRemaining(threat.expires_at)}`}
              >
                <View
                  style={[
                    styles.threatMarker,
                    {
                      backgroundColor: getThreatColor(threat.threat_type),
                    },
                  ]}
                >
                  <Text style={styles.threatEmoji}>
                    {getThreatIcon(threat.threat_type)}
                  </Text>
                </View>
              </Marker>
            </React.Fragment>
          ))}
        </MapView>
      </View>

      <TouchableOpacity
        style={styles.refreshButton}
        onPress={handleRefresh}
        disabled={refreshing}
      >
        <RefreshCw
          size={20}
          color="white"
          strokeWidth={2}
          style={refreshing ? { opacity: 0.6 } : {}}
        />
      </TouchableOpacity>

      <View style={styles.stats}>
        <Text style={styles.statsText}>Активных угроз: {threats.length}</Text>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#ffffff',
  },
  mapContainer: {
    flex: 1,
  },
  map: {
    flex: 1,
  },
  mapPlaceholder: {
    flex: 1,
    backgroundColor: '#f8fafc',
    borderRadius: 12,
    margin: 12,
    overflow: 'hidden',
    display: 'flex',
    flexDirection: 'column',
  },
  mapHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#2563eb',
  },
  mapTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: 'white',
  },
  refreshIcon: {
    padding: 8,
  },
  loaderContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loaderText: {
    marginTop: 12,
    fontSize: 14,
    color: '#64748b',
  },
  permissionContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 32,
  },
  permissionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1e293b',
    marginTop: 16,
    marginBottom: 8,
  },
  permissionText: {
    fontSize: 14,
    color: '#64748b',
    textAlign: 'center',
    marginBottom: 24,
  },
  permissionButton: {
    backgroundColor: '#2563eb',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
  },
  permissionButtonText: {
    color: 'white',
    fontSize: 14,
    fontWeight: '600',
  },
  locationInfo: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#eff6ff',
    borderBottomWidth: 1,
    borderBottomColor: '#bfdbfe',
  },
  locationRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  locationLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: '#1e40af',
  },
  locationValue: {
    fontSize: 12,
    color: '#1e40af',
    fontWeight: '500',
  },
  threatsContainer: {
    flex: 1,
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  threatsTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#1e293b',
    marginBottom: 12,
  },
  noThreats: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  noThreatsText: {
    fontSize: 14,
    color: '#94a3b8',
  },
  threatsList: {
    flex: 1,
  },
  threatItem: {
    flexDirection: 'row',
    backgroundColor: 'white',
    borderRadius: 8,
    marginBottom: 8,
    padding: 12,
    borderLeftWidth: 4,
    borderLeftColor: '#2563eb',
  },
  threatIndex: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#f1f5f9',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  threatIndexText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#2563eb',
  },
  threatDetails: {
    flex: 1,
  },
  threatHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 4,
  },
  threatEmoji: {
    fontSize: 16,
  },
  threatType: {
    fontSize: 12,
    fontWeight: '600',
    color: '#1e293b',
    flex: 1,
  },
  threatTimer: {
    fontSize: 11,
    fontWeight: '600',
  },
  threatLocation: {
    fontSize: 11,
    color: '#64748b',
    marginBottom: 4,
  },
  threatDetection: {
    fontSize: 11,
    color: '#94a3b8',
  },
  userMarker: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'white',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 3,
    borderColor: '#2563eb',
  },
  threatMarker: {
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 3,
    borderColor: 'white',
  },
  threatMarkerEmoji: {
    fontSize: 20,
  },
  refreshButton: {
    position: 'absolute',
    bottom: 80,
    right: 16,
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: '#2563eb',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
  stats: {
    position: 'absolute',
    top: 12,
    left: 16,
    right: 16,
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
    borderRadius: 8,
    paddingHorizontal: 16,
    paddingVertical: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 3.84,
    elevation: 3,
  },
  statsText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1e293b',
  },
});