import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Animated,
  Alert,
  Modal,
} from 'react-native';
import { COLORS } from '../utils/colors';
import { useApp } from '../context/AppContext';

const AD_TYPES = [
  { id: '1', name: 'Video Ad', points: 10, duration: 5, icon: '🎬', color: '#FF6B6B' },
  { id: '2', name: 'Banner Ad', points: 5, duration: 3, icon: '📢', color: '#4ECDC4' },
  { id: '3', name: 'Reward Ad', points: 20, duration: 8, icon: '🎁', color: '#FFE66D' },
  { id: '4', name: 'Premium Ad', points: 30, duration: 10, icon: '💰', color: '#A8E6CF' },
];

export default function HomeScreen() {
  const { points, totalEarned, adsWatched, earnPoints } = useApp();
  const [watchingAd, setWatchingAd] = useState(false);
  const [currentAd, setCurrentAd] = useState<typeof AD_TYPES[0] | null>(null);
  const [countdown, setCountdown] = useState(0);
  const progressAnim = useRef(new Animated.Value(0)).current;
  const pulseAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 1.05,
          duration: 1000,
          useNativeDriver: false,
        }),
        Animated.timing(pulseAnim, {
          toValue: 1,
          duration: 1000,
          useNativeDriver: false,
        }),
      ])
    ).start();
  }, [pulseAnim]);

  const watchAd = (ad: typeof AD_TYPES[0]) => {
    setCurrentAd(ad);
    setWatchingAd(true);
    setCountdown(ad.duration);
    progressAnim.setValue(0);

    Animated.timing(progressAnim, {
      toValue: 1,
      duration: ad.duration * 1000,
      useNativeDriver: false,
    }).start();
  };

  useEffect(() => {
    if (!watchingAd || countdown <= 0) return;
    const timer = setTimeout(() => {
      if (countdown <= 1) {
        setWatchingAd(false);
        if (currentAd) {
          earnPoints(currentAd.points, `Watched ${currentAd.name}`);
          Alert.alert(
            '🎉 Points Earned!',
            `You earned ${currentAd.points} points from ${currentAd.name}!`
          );
        }
        setCurrentAd(null);
        setCountdown(0);
      } else {
        setCountdown(prev => prev - 1);
      }
    }, 1000);
    return () => clearTimeout(timer);
  }, [watchingAd, countdown, currentAd, earnPoints]);

  const progressWidth = progressAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['0%', '100%'],
  });

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      <View style={styles.header}>
        <Text style={styles.greeting}>Welcome Back! 👋</Text>
        <Animated.View style={[styles.pointsCard, { transform: [{ scale: pulseAnim }] }]}>
          <Text style={styles.pointsLabel}>YOUR POINTS</Text>
          <Text style={styles.pointsValue}>{points.toLocaleString()}</Text>
          <View style={styles.statsRow}>
            <View style={styles.statItem}>
              <Text style={styles.statValue}>{totalEarned.toLocaleString()}</Text>
              <Text style={styles.statLabel}>Total Earned</Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.statItem}>
              <Text style={styles.statValue}>{adsWatched}</Text>
              <Text style={styles.statLabel}>Ads Watched</Text>
            </View>
          </View>
        </Animated.View>
      </View>

      <Text style={styles.sectionTitle}>📺 Watch Ads & Earn</Text>
      <View style={styles.adsGrid}>
        {AD_TYPES.map(ad => (
          <TouchableOpacity
            key={ad.id}
            style={[styles.adCard, { borderLeftColor: ad.color, borderLeftWidth: 4 }]}
            onPress={() => watchAd(ad)}
            disabled={watchingAd}
          >
            <View style={styles.adCardContent}>
              <Text style={styles.adIcon}>{ad.icon}</Text>
              <View style={styles.adInfo}>
                <Text style={styles.adName}>{ad.name}</Text>
                <Text style={styles.adDuration}>{ad.duration}s watch time</Text>
              </View>
              <View style={styles.adPointsBadge}>
                <Text style={styles.adPoints}>+{ad.points}</Text>
                <Text style={styles.adPointsLabel}>pts</Text>
              </View>
            </View>
          </TouchableOpacity>
        ))}
      </View>

      <View style={styles.tipsCard}>
        <Text style={styles.tipsTitle}>💡 Tips</Text>
        <Text style={styles.tipsText}>
          • Watch Premium Ads for maximum points{'\n'}
          • Collect enough points to redeem UC{'\n'}
          • Check the UC Store for available packages
        </Text>
      </View>

      <Modal visible={watchingAd} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalIcon}>{currentAd?.icon}</Text>
            <Text style={styles.modalTitle}>Watching {currentAd?.name}</Text>
            <Text style={styles.modalCountdown}>{countdown}s</Text>
            <View style={styles.progressBar}>
              <Animated.View style={[styles.progressFill, { width: progressWidth }]} />
            </View>
            <Text style={styles.modalReward}>
              You will earn {currentAd?.points} points
            </Text>
            <Text style={styles.modalHint}>Please wait for the ad to finish...</Text>
          </View>
        </View>
      </Modal>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  header: {
    padding: 20,
    paddingTop: 50,
  },
  greeting: {
    fontSize: 24,
    fontWeight: 'bold',
    color: COLORS.text,
    marginBottom: 16,
  },
  pointsCard: {
    backgroundColor: COLORS.card,
    borderRadius: 20,
    padding: 24,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.primary + '30',
    shadowColor: COLORS.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 12,
    elevation: 8,
  },
  pointsLabel: {
    fontSize: 12,
    color: COLORS.textSecondary,
    letterSpacing: 3,
    marginBottom: 4,
  },
  pointsValue: {
    fontSize: 48,
    fontWeight: 'bold',
    color: COLORS.primary,
  },
  statsRow: {
    flexDirection: 'row',
    marginTop: 16,
    width: '100%',
    justifyContent: 'center',
  },
  statItem: {
    alignItems: 'center',
    flex: 1,
  },
  statDivider: {
    width: 1,
    backgroundColor: COLORS.cardLight,
  },
  statValue: {
    fontSize: 18,
    fontWeight: 'bold',
    color: COLORS.text,
  },
  statLabel: {
    fontSize: 12,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: COLORS.text,
    paddingHorizontal: 20,
    marginTop: 8,
    marginBottom: 12,
  },
  adsGrid: {
    paddingHorizontal: 20,
    gap: 12,
  },
  adCard: {
    backgroundColor: COLORS.card,
    borderRadius: 16,
    padding: 16,
    marginBottom: 4,
  },
  adCardContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  adIcon: {
    fontSize: 36,
    marginRight: 14,
  },
  adInfo: {
    flex: 1,
  },
  adName: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.text,
  },
  adDuration: {
    fontSize: 13,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  adPointsBadge: {
    backgroundColor: COLORS.primary + '20',
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 8,
    alignItems: 'center',
  },
  adPoints: {
    fontSize: 18,
    fontWeight: 'bold',
    color: COLORS.primary,
  },
  adPointsLabel: {
    fontSize: 11,
    color: COLORS.primary,
  },
  tipsCard: {
    margin: 20,
    backgroundColor: COLORS.card,
    borderRadius: 16,
    padding: 20,
    borderWidth: 1,
    borderColor: COLORS.primary + '20',
  },
  tipsTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: COLORS.primary,
    marginBottom: 8,
  },
  tipsText: {
    fontSize: 14,
    color: COLORS.textSecondary,
    lineHeight: 22,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.85)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    backgroundColor: COLORS.card,
    borderRadius: 24,
    padding: 32,
    width: '85%',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: COLORS.primary + '40',
  },
  modalIcon: {
    fontSize: 64,
    marginBottom: 16,
  },
  modalTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: COLORS.text,
    marginBottom: 12,
  },
  modalCountdown: {
    fontSize: 48,
    fontWeight: 'bold',
    color: COLORS.primary,
    marginBottom: 20,
  },
  progressBar: {
    width: '100%',
    height: 8,
    backgroundColor: COLORS.secondaryLight,
    borderRadius: 4,
    overflow: 'hidden',
    marginBottom: 16,
  },
  progressFill: {
    height: '100%',
    backgroundColor: COLORS.primary,
    borderRadius: 4,
  },
  modalReward: {
    fontSize: 16,
    color: COLORS.success,
    fontWeight: '600',
    marginBottom: 8,
  },
  modalHint: {
    fontSize: 13,
    color: COLORS.textSecondary,
  },
});
