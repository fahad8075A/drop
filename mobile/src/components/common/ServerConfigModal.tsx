import React, { useState, useEffect } from 'react';
import {
  Modal,
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  TouchableWithoutFeedback,
  Alert,
} from 'react-native';
import axios from 'axios';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '../../theme/colors';
import { borderRadius, spacing } from '../../theme/spacing';
import {
  DEFAULT_API_BASE_URL,
  getApiBaseUrl,
  resetApiBaseUrl,
  setApiBaseUrl,
} from '../../config/api';
import { Input } from './Input';
import { Button } from './Button';

interface ServerConfigModalProps {
  visible: boolean;
  onClose: () => void;
  onSaved?: () => void;
}

export const ServerConfigModal: React.FC<ServerConfigModalProps> = ({
  visible,
  onClose,
  onSaved,
}) => {
  const [url, setUrl] = useState('');
  const [testing, setTesting] = useState(false);
  const [testResult, setTestResult] = useState<{ success: boolean; message: string } | null>(null);

  useEffect(() => {
    if (visible) {
      getApiBaseUrl().then((currentUrl) => {
        setUrl(currentUrl);
        setTestResult(null);
      });
    }
  }, [visible]);

  const testConnection = async (targetUrl: string) => {
    setTesting(true);
    setTestResult(null);
    try {
      const cleanUrl = targetUrl.replace(/\/api\/v1\/?$/, '');
      const healthUrl = `${cleanUrl}/health`;
      const res = await axios.get(healthUrl, { timeout: 8000 });
      if (res.data?.status === 'ok') {
        setTestResult({
          success: true,
          message: `Connected! Service: ${res.data.service || 'DropPilot REST API'}`,
        });
      } else {
        setTestResult({ success: false, message: 'Server reached, but unexpected response.' });
      }
    } catch (err: any) {
      setTestResult({
        success: false,
        message: `Failed to reach server: ${err.message || 'Network error'}`,
      });
    } finally {
      setTesting(false);
    }
  };

  const handleSave = async () => {
    if (!url.trim()) {
      Alert.alert('Error', 'Please provide a valid server URL');
      return;
    }
    await setApiBaseUrl(url.trim());
    Alert.alert('Saved', 'API server endpoint updated successfully.');
    onClose();
    if (onSaved) onSaved();
  };

  const handleReset = async () => {
    await resetApiBaseUrl();
    setUrl(DEFAULT_API_BASE_URL);
    setTestResult(null);
    Alert.alert('Reset', 'Default Production Render API endpoint restored.');
  };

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
                  <Text style={styles.headerTitle}>Server Endpoint Setup</Text>
                  <Text style={styles.headerSubtitle}>
                    Configure Express REST API backend address
                  </Text>
                </View>
                <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
                  <Ionicons name="close" size={20} color={colors.textSecondary} />
                </TouchableOpacity>
              </View>

              <Input
                label="Backend API Base URL"
                value={url}
                onChangeText={(text) => {
                  setUrl(text);
                  setTestResult(null);
                }}
                placeholder="https://drop-1-g1wz.onrender.com/api/v1"
                autoCapitalize="none"
                autoCorrect={false}
              />

              <Text style={styles.presetsLabel}>Quick Presets:</Text>
              <View style={styles.presetsRow}>
                <TouchableOpacity
                  style={[styles.presetChip, styles.primaryPresetChip]}
                  onPress={() => setUrl(DEFAULT_API_BASE_URL)}
                >
                  <Ionicons name="cloud-done-outline" size={13} color={colors.primaryLight} style={{ marginRight: 4 }} />
                  <Text style={[styles.presetText, { color: colors.primaryLight, fontWeight: '700' }]}>
                    Render Production (Live)
                  </Text>
                </TouchableOpacity>
              </View>

              {testResult && (
                <View
                  style={[
                    styles.testResultBox,
                    testResult.success ? styles.successBox : styles.errorBox,
                  ]}
                >
                  <Ionicons
                    name={testResult.success ? 'checkmark-circle' : 'alert-circle'}
                    size={18}
                    color={testResult.success ? colors.success : colors.danger}
                  />
                  <Text
                    style={[
                      styles.testResultText,
                      { color: testResult.success ? colors.success : colors.danger },
                    ]}
                  >
                    {testResult.message}
                  </Text>
                </View>
              )}

              <View style={styles.buttonRow}>
                <Button
                  title={testing ? 'Testing...' : 'Test Connection'}
                  variant="outline"
                  onPress={() => testConnection(url)}
                  disabled={testing}
                  style={{ flex: 1, marginRight: spacing.sm }}
                />
                <Button
                  title="Save & Apply"
                  variant="primary"
                  onPress={handleSave}
                  style={{ flex: 1 }}
                />
              </View>

              <TouchableOpacity onPress={handleReset} style={styles.resetBtn}>
                <Text style={styles.resetText}>Reset to Default (Render Production API)</Text>
              </TouchableOpacity>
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
    justifyContent: 'center',
    padding: spacing.xl,
  },
  modalContent: {
    backgroundColor: colors.card,
    borderRadius: borderRadius.xl,
    padding: spacing.xl,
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
  presetsLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.textSecondary,
    marginBottom: spacing.xs,
  },
  presetsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.xs,
    marginBottom: spacing.md,
  },
  presetChip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.cardSecondary,
    paddingHorizontal: spacing.sm + 2,
    paddingVertical: spacing.xs,
    borderRadius: borderRadius.sm,
    borderWidth: 1,
    borderColor: colors.border,
  },
  primaryPresetChip: {
    backgroundColor: colors.primaryBg,
    borderColor: colors.primary,
  },
  presetText: {
    fontSize: 11,
    color: colors.textPrimary,
  },
  testResultBox: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: spacing.sm,
    borderRadius: borderRadius.md,
    marginBottom: spacing.md,
  },
  successBox: {
    backgroundColor: colors.successBg,
  },
  errorBox: {
    backgroundColor: colors.dangerBg,
  },
  testResultText: {
    fontSize: 12,
    fontWeight: '500',
    marginLeft: spacing.xs,
    flex: 1,
  },
  buttonRow: {
    flexDirection: 'row',
    marginTop: spacing.sm,
  },
  resetBtn: {
    marginTop: spacing.md,
    alignItems: 'center',
  },
  resetText: {
    fontSize: 12,
    color: colors.textMuted,
    textDecorationLine: 'underline',
  },
});
