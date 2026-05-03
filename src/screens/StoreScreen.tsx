import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Alert,
  Modal,
} from 'react-native';
import { COLORS } from '../utils/colors';
import { useApp, UC_PACKAGES } from '../context/AppContext';

export default function StoreScreen() {
  const { points, redeemPoints } = useApp();
  const [selectedPackage, setSelectedPackage] = useState<typeof UC_PACKAGES[0] | null>(null);
  const [showModal, setShowModal] = useState(false);
  const [redeemSuccess, setRedeemSuccess] = useState(false);

  const handleRedeem = (pkg: typeof UC_PACKAGES[0]) => {
    setSelectedPackage(pkg);
    setShowModal(true);
    setRedeemSuccess(false);
  };

  const confirmRedeem = () => {
    if (!selectedPackage) return;
    const success = redeemPoints(
      selectedPackage.pointsCost,
      `Redeemed ${selectedPackage.name}`
    );
    if (success) {
      setRedeemSuccess(true);
    } else {
      Alert.alert(
        'Not Enough Points',
        `You need ${selectedPackage.pointsCost - points} more points to redeem ${selectedPackage.name}.`
      );
      setShowModal(false);
    }
  };

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      <View style={styles.header}>
        <Text style={styles.title}>🎮 UC Store</Text>
        <View style={styles.balanceCard}>
          <Text style={styles.balanceLabel}>Available Points</Text>
          <Text style={styles.balanceValue}>{points.toLocaleString()}</Text>
        </View>
      </View>

      <Text style={styles.sectionTitle}>Choose UC Package</Text>

      <View style={styles.packagesContainer}>
        {UC_PACKAGES.map((pkg) => {
          const canAfford = points >= pkg.pointsCost;
          const progress = Math.min((points / pkg.pointsCost) * 100, 100);

          return (
            <TouchableOpacity
              key={pkg.id}
              style={[
                styles.packageCard,
                canAfford && styles.packageCardAffordable,
              ]}
              onPress={() => handleRedeem(pkg)}
            >
              <View style={styles.packageHeader}>
                <Text style={styles.packageIcon}>{pkg.image}</Text>
                <View style={styles.packageInfo}>
                  <Text style={styles.packageName}>{pkg.name}</Text>
                  <Text style={styles.packageUC}>PUBG Mobile UC</Text>
                </View>
                {canAfford && (
                  <View style={styles.affordableBadge}>
                    <Text style={styles.affordableText}>Available</Text>
                  </View>
                )}
              </View>

              <View style={styles.packageFooter}>
                <View style={styles.costContainer}>
                  <Text style={styles.costLabel}>Cost:</Text>
                  <Text style={styles.costValue}>
                    {pkg.pointsCost.toLocaleString()} pts
                  </Text>
                </View>
                <View style={styles.progressBarContainer}>
                  <View style={styles.progressBar}>
                    <View
                      style={[
                        styles.progressFill,
                        {
                          width: `${progress}%`,
                          backgroundColor: canAfford
                            ? COLORS.success
                            : COLORS.primary,
                        },
                      ]}
                    />
                  </View>
                  <Text style={styles.progressText}>
                    {canAfford
                      ? 'Ready to redeem!'
                      : `${Math.round(progress)}% collected`}
                  </Text>
                </View>
              </View>
            </TouchableOpacity>
          );
        })}
      </View>

      <View style={styles.infoCard}>
        <Text style={styles.infoTitle}>ℹ️ How It Works</Text>
        <Text style={styles.infoText}>
          1. Watch ads to earn points{'\n'}
          2. Collect enough points for a UC package{'\n'}
          3. Tap on a package to redeem{'\n'}
          4. UC will be sent to your PUBG account within 24 hours
        </Text>
      </View>

      <Modal visible={showModal} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            {redeemSuccess ? (
              <>
                <Text style={styles.successIcon}>🎉</Text>
                <Text style={styles.successTitle}>Redemption Successful!</Text>
                <Text style={styles.successText}>
                  {selectedPackage?.name} has been redeemed successfully!{'\n\n'}
                  Your UC will be delivered to your PUBG account within 24 hours.
                </Text>
                <TouchableOpacity
                  style={styles.modalButton}
                  onPress={() => setShowModal(false)}
                >
                  <Text style={styles.modalButtonText}>Awesome!</Text>
                </TouchableOpacity>
              </>
            ) : (
              <>
                <Text style={styles.modalPackageIcon}>{selectedPackage?.image}</Text>
                <Text style={styles.modalTitle}>Confirm Redemption</Text>
                <Text style={styles.modalSubtitle}>
                  Redeem {selectedPackage?.name} for{' '}
                  {selectedPackage?.pointsCost.toLocaleString()} points?
                </Text>
                <View style={styles.modalDetails}>
                  <View style={styles.modalDetailRow}>
                    <Text style={styles.modalDetailLabel}>Package</Text>
                    <Text style={styles.modalDetailValue}>{selectedPackage?.name}</Text>
                  </View>
                  <View style={styles.modalDetailRow}>
                    <Text style={styles.modalDetailLabel}>Cost</Text>
                    <Text style={styles.modalDetailValue}>
                      {selectedPackage?.pointsCost.toLocaleString()} pts
                    </Text>
                  </View>
                  <View style={styles.modalDetailRow}>
                    <Text style={styles.modalDetailLabel}>Remaining</Text>
                    <Text style={styles.modalDetailValue}>
                      {(points - (selectedPackage?.pointsCost ?? 0)).toLocaleString()} pts
                    </Text>
                  </View>
                </View>
                <View style={styles.modalButtons}>
                  <TouchableOpacity
                    style={[styles.modalButton, styles.cancelButton]}
                    onPress={() => setShowModal(false)}
                  >
                    <Text style={[styles.modalButtonText, styles.cancelButtonText]}>
                      Cancel
                    </Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={styles.modalButton}
                    onPress={confirmRedeem}
                  >
                    <Text style={styles.modalButtonText}>Confirm</Text>
                  </TouchableOpacity>
                </View>
              </>
            )}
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
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: COLORS.text,
    marginBottom: 16,
  },
  balanceCard: {
    backgroundColor: COLORS.card,
    borderRadius: 16,
    padding: 20,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.primary + '30',
  },
  balanceLabel: {
    fontSize: 12,
    color: COLORS.textSecondary,
    letterSpacing: 2,
  },
  balanceValue: {
    fontSize: 36,
    fontWeight: 'bold',
    color: COLORS.primary,
    marginTop: 4,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: COLORS.text,
    paddingHorizontal: 20,
    marginBottom: 12,
  },
  packagesContainer: {
    paddingHorizontal: 20,
    gap: 12,
  },
  packageCard: {
    backgroundColor: COLORS.card,
    borderRadius: 16,
    padding: 18,
    borderWidth: 1,
    borderColor: COLORS.cardLight,
    marginBottom: 4,
  },
  packageCardAffordable: {
    borderColor: COLORS.success + '50',
    shadowColor: COLORS.success,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 4,
  },
  packageHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  packageIcon: {
    fontSize: 36,
    marginRight: 14,
  },
  packageInfo: {
    flex: 1,
  },
  packageName: {
    fontSize: 20,
    fontWeight: 'bold',
    color: COLORS.text,
  },
  packageUC: {
    fontSize: 13,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  affordableBadge: {
    backgroundColor: COLORS.success + '20',
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  affordableText: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.success,
  },
  packageFooter: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  costContainer: {
    marginRight: 16,
  },
  costLabel: {
    fontSize: 11,
    color: COLORS.textSecondary,
  },
  costValue: {
    fontSize: 15,
    fontWeight: 'bold',
    color: COLORS.primary,
  },
  progressBarContainer: {
    flex: 1,
  },
  progressBar: {
    height: 6,
    backgroundColor: COLORS.secondaryLight,
    borderRadius: 3,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: 3,
  },
  progressText: {
    fontSize: 11,
    color: COLORS.textSecondary,
    marginTop: 4,
  },
  infoCard: {
    margin: 20,
    backgroundColor: COLORS.card,
    borderRadius: 16,
    padding: 20,
    borderWidth: 1,
    borderColor: COLORS.primary + '20',
  },
  infoTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: COLORS.primary,
    marginBottom: 8,
  },
  infoText: {
    fontSize: 14,
    color: COLORS.textSecondary,
    lineHeight: 24,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.85)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: COLORS.card,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 32,
    alignItems: 'center',
  },
  modalPackageIcon: {
    fontSize: 56,
    marginBottom: 12,
  },
  modalTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: COLORS.text,
    marginBottom: 8,
  },
  modalSubtitle: {
    fontSize: 16,
    color: COLORS.textSecondary,
    textAlign: 'center',
    marginBottom: 20,
  },
  modalDetails: {
    width: '100%',
    backgroundColor: COLORS.secondaryLight,
    borderRadius: 12,
    padding: 16,
    marginBottom: 20,
  },
  modalDetailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  modalDetailLabel: {
    fontSize: 14,
    color: COLORS.textSecondary,
  },
  modalDetailValue: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.text,
  },
  modalButtons: {
    flexDirection: 'row',
    gap: 12,
    width: '100%',
  },
  modalButton: {
    flex: 1,
    backgroundColor: COLORS.primary,
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
  },
  modalButtonText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: COLORS.secondary,
  },
  cancelButton: {
    backgroundColor: COLORS.cardLight,
  },
  cancelButtonText: {
    color: COLORS.text,
  },
  successIcon: {
    fontSize: 64,
    marginBottom: 16,
  },
  successTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: COLORS.success,
    marginBottom: 12,
  },
  successText: {
    fontSize: 16,
    color: COLORS.textSecondary,
    textAlign: 'center',
    marginBottom: 24,
    lineHeight: 24,
  },
});
