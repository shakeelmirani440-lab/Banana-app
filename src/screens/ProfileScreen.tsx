import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  FlatList,
  Alert,
} from 'react-native';
import { COLORS } from '../utils/colors';
import { useApp, Transaction } from '../context/AppContext';

function TransactionItem({ item }: { item: Transaction }) {
  const isEarned = item.type === 'earned';
  return (
    <View style={styles.transactionItem}>
      <View style={styles.transactionLeft}>
        <View
          style={[
            styles.transactionIcon,
            { backgroundColor: isEarned ? COLORS.success + '20' : COLORS.accent + '20' },
          ]}
        >
          <Text style={styles.transactionIconText}>
            {isEarned ? '📈' : '🛒'}
          </Text>
        </View>
        <View>
          <Text style={styles.transactionDesc}>{item.description}</Text>
          <Text style={styles.transactionDate}>{item.date}</Text>
        </View>
      </View>
      <Text
        style={[
          styles.transactionAmount,
          { color: isEarned ? COLORS.success : COLORS.accent },
        ]}
      >
        {isEarned ? '+' : '-'}{item.amount}
      </Text>
    </View>
  );
}

export default function ProfileScreen() {
  const { user, points, totalEarned, adsWatched, transactions, logout } = useApp();

  const handleLogout = () => {
    Alert.alert('Logout', 'Are you sure you want to logout?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Logout', style: 'destructive', onPress: logout },
    ]);
  };

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      <View style={styles.header}>
        <View style={styles.avatarContainer}>
          <Text style={styles.avatar}>
            {user?.name?.charAt(0)?.toUpperCase() || 'P'}
          </Text>
        </View>
        <Text style={styles.userName}>{user?.name || 'Player'}</Text>
        <Text style={styles.userEmail}>{user?.email || 'player@banana.app'}</Text>
      </View>

      <View style={styles.statsContainer}>
        <View style={styles.statCard}>
          <Text style={styles.statEmoji}>🪙</Text>
          <Text style={styles.statValue}>{points.toLocaleString()}</Text>
          <Text style={styles.statLabel}>Current Points</Text>
        </View>
        <View style={styles.statCard}>
          <Text style={styles.statEmoji}>⭐</Text>
          <Text style={styles.statValue}>{totalEarned.toLocaleString()}</Text>
          <Text style={styles.statLabel}>Total Earned</Text>
        </View>
        <View style={styles.statCard}>
          <Text style={styles.statEmoji}>📺</Text>
          <Text style={styles.statValue}>{adsWatched}</Text>
          <Text style={styles.statLabel}>Ads Watched</Text>
        </View>
      </View>

      <View style={styles.levelCard}>
        <View style={styles.levelHeader}>
          <Text style={styles.levelTitle}>🏅 Your Level</Text>
          <Text style={styles.levelBadge}>
            {totalEarned >= 10000
              ? '👑 Diamond'
              : totalEarned >= 5000
              ? '💎 Platinum'
              : totalEarned >= 2000
              ? '🥇 Gold'
              : totalEarned >= 500
              ? '🥈 Silver'
              : '🥉 Bronze'}
          </Text>
        </View>
        <View style={styles.levelProgressBar}>
          <View
            style={[
              styles.levelProgressFill,
              {
                width: `${Math.min(
                  (totalEarned / (totalEarned >= 10000 ? 20000 : totalEarned >= 5000 ? 10000 : totalEarned >= 2000 ? 5000 : totalEarned >= 500 ? 2000 : 500)) * 100,
                  100
                )}%`,
              },
            ]}
          />
        </View>
        <Text style={styles.levelProgress}>
          {totalEarned.toLocaleString()} /{' '}
          {totalEarned >= 10000
            ? '20,000'
            : totalEarned >= 5000
            ? '10,000'
            : totalEarned >= 2000
            ? '5,000'
            : totalEarned >= 500
            ? '2,000'
            : '500'}{' '}
          points to next level
        </Text>
      </View>

      <View style={styles.historySection}>
        <Text style={styles.historyTitle}>📋 Transaction History</Text>
        {transactions.length === 0 ? (
          <View style={styles.emptyHistory}>
            <Text style={styles.emptyEmoji}>📭</Text>
            <Text style={styles.emptyText}>No transactions yet</Text>
            <Text style={styles.emptySubtext}>
              Start watching ads to earn points!
            </Text>
          </View>
        ) : (
          <FlatList
            data={transactions}
            renderItem={({ item }) => <TransactionItem item={item} />}
            keyExtractor={item => item.id}
            scrollEnabled={false}
          />
        )}
      </View>

      <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
        <Text style={styles.logoutButtonText}>Logout</Text>
      </TouchableOpacity>

      <View style={{ height: 40 }} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  header: {
    alignItems: 'center',
    paddingTop: 50,
    paddingBottom: 24,
  },
  avatarContainer: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: COLORS.primary,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
    shadowColor: COLORS.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 6,
  },
  avatar: {
    fontSize: 36,
    fontWeight: 'bold',
    color: COLORS.secondary,
  },
  userName: {
    fontSize: 24,
    fontWeight: 'bold',
    color: COLORS.text,
  },
  userEmail: {
    fontSize: 14,
    color: COLORS.textSecondary,
    marginTop: 4,
  },
  statsContainer: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    gap: 10,
    marginBottom: 16,
  },
  statCard: {
    flex: 1,
    backgroundColor: COLORS.card,
    borderRadius: 16,
    padding: 14,
    alignItems: 'center',
  },
  statEmoji: {
    fontSize: 24,
    marginBottom: 6,
  },
  statValue: {
    fontSize: 20,
    fontWeight: 'bold',
    color: COLORS.text,
  },
  statLabel: {
    fontSize: 11,
    color: COLORS.textSecondary,
    marginTop: 4,
    textAlign: 'center',
  },
  levelCard: {
    marginHorizontal: 20,
    backgroundColor: COLORS.card,
    borderRadius: 16,
    padding: 20,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: COLORS.primary + '20',
  },
  levelHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  levelTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: COLORS.text,
  },
  levelBadge: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.primary,
  },
  levelProgressBar: {
    height: 8,
    backgroundColor: COLORS.secondaryLight,
    borderRadius: 4,
    overflow: 'hidden',
    marginBottom: 8,
  },
  levelProgressFill: {
    height: '100%',
    backgroundColor: COLORS.primary,
    borderRadius: 4,
  },
  levelProgress: {
    fontSize: 12,
    color: COLORS.textSecondary,
  },
  historySection: {
    marginHorizontal: 20,
  },
  historyTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: COLORS.text,
    marginBottom: 12,
  },
  transactionItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: COLORS.card,
    borderRadius: 12,
    padding: 14,
    marginBottom: 8,
  },
  transactionLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  transactionIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  transactionIconText: {
    fontSize: 18,
  },
  transactionDesc: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.text,
  },
  transactionDate: {
    fontSize: 12,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  transactionAmount: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  emptyHistory: {
    backgroundColor: COLORS.card,
    borderRadius: 16,
    padding: 32,
    alignItems: 'center',
  },
  emptyEmoji: {
    fontSize: 48,
    marginBottom: 12,
  },
  emptyText: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.text,
    marginBottom: 4,
  },
  emptySubtext: {
    fontSize: 14,
    color: COLORS.textSecondary,
  },
  logoutButton: {
    marginHorizontal: 20,
    marginTop: 20,
    backgroundColor: COLORS.accent + '20',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.accent + '40',
  },
  logoutButtonText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: COLORS.accent,
  },
});
