import React from 'react';
import {
  Modal,
  View,
  Text,
  TouchableOpacity,
  FlatList,
  StyleSheet,
  TouchableWithoutFeedback,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '../../theme/colors';
import { borderRadius, spacing } from '../../theme/spacing';
import { useAuth } from '../../context/AuthContext';
import { Badge } from './Badge';

interface StoreSelectorModalProps {
  visible: boolean;
  onClose: () => void;
  onCreateStore?: () => void;
}

export const StoreSelectorModal: React.FC<StoreSelectorModalProps> = ({
  visible,
  onClose,
  onCreateStore,
}) => {
  const { stores, selectedStoreId, selectStore } = useAuth();

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <TouchableWithoutFeedback onPress={onClose}>
        <View style={styles.overlay}>
          <TouchableWithoutFeedback>
            <View style={styles.modalContent}>
              <View style={styles.header}>
                <View>
                  <Text style={styles.headerTitle}>Select Active Store</Text>
                  <Text style={styles.headerSubtitle}>
                    Switch between your dropshipping stores
                  </Text>
                </View>
                <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
                  <Ionicons name="close" size={20} color={colors.textSecondary} />
                </TouchableOpacity>
              </View>

              <FlatList
                data={stores}
                keyExtractor={(item) => item.id}
                contentContainerStyle={styles.list}
                renderItem={({ item }) => {
                  const isSelected = item.id === selectedStoreId;
                  return (
                    <TouchableOpacity
                      activeOpacity={0.7}
                      onPress={async () => {
                        await selectStore(item.id);
                        onClose();
                      }}
                      style={[
                        styles.storeItem,
                        isSelected && styles.selectedStoreItem,
                      ]}
                    >
                      <View style={styles.storeInfo}>
                        <View style={styles.storeIcon}>
                          <Ionicons
                            name="storefront"
                            size={18}
                            color={isSelected ? colors.primaryLight : colors.textSecondary}
                          />
                        </View>
                        <View style={styles.storeTextCol}>
                          <Text style={styles.storeName}>{item.name}</Text>
                          <Text style={styles.storeSlug}>
                            {item.slug}.droppilot.store • {item.currency}
                          </Text>
                        </View>
                      </View>
                      <View style={styles.rightSide}>
                        <Badge label={item.status} size="sm" />
                        {isSelected && (
                          <Ionicons
                            name="checkmark-circle"
                            size={20}
                            color={colors.primaryLight}
                            style={{ marginLeft: spacing.xs }}
                          />
                        )}
                      </View>
                    </TouchableOpacity>
                  );
                }}
              />

              {onCreateStore && (
                <TouchableOpacity
                  activeOpacity={0.7}
                  onPress={() => {
                    onClose();
                    onCreateStore();
                  }}
                  style={styles.createStoreBtn}
                >
                  <Ionicons name="add-circle-outline" size={20} color={colors.primaryLight} />
                  <Text style={styles.createStoreText}>Create New Store</Text>
                </TouchableOpacity>
              )}
            </View>
          </TouchableWithoutFeedback>
        </View>
      </TouchableWithoutFeedback>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: colors.overlay,
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: colors.card,
    borderTopLeftRadius: borderRadius.xl,
    borderTopRightRadius: borderRadius.xl,
    padding: spacing.xl,
    maxHeight: '75%',
    borderWidth: 1,
    borderColor: colors.border,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.lg,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  headerSubtitle: {
    fontSize: 13,
    color: colors.textSecondary,
    marginTop: 2,
  },
  closeBtn: {
    padding: spacing.xs,
  },
  list: {
    paddingBottom: spacing.md,
  },
  storeItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: spacing.md,
    borderRadius: borderRadius.md,
    backgroundColor: colors.cardSecondary,
    marginBottom: spacing.sm,
    borderWidth: 1,
    borderColor: 'transparent',
  },
  selectedStoreItem: {
    borderColor: colors.primary,
    backgroundColor: colors.primaryBg,
  },
  storeInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  storeIcon: {
    width: 36,
    height: 36,
    borderRadius: borderRadius.sm,
    backgroundColor: colors.card,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.md,
  },
  storeTextCol: {
    flex: 1,
  },
  storeName: {
    fontSize: 15,
    fontWeight: '600',
    color: colors.textPrimary,
  },
  storeSlug: {
    fontSize: 12,
    color: colors.textMuted,
    marginTop: 2,
  },
  rightSide: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  createStoreBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: spacing.md,
    borderRadius: borderRadius.md,
    borderWidth: 1,
    borderColor: colors.primary,
    borderStyle: 'dashed',
    marginTop: spacing.sm,
  },
  createStoreText: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.primaryLight,
    marginLeft: spacing.xs,
  },
});

