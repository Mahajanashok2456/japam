import React, { useState } from 'react';
import { Modal, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Radii, Spacing, Typography, getFont } from '../../constants/theme';
import { useSadhana } from '../../context/SadhanaContext';

interface RoundsPickerModalProps {
  visible: boolean;
  mantraId: string;
  mantraTitle: string;
  initialRounds: number;
  onClose: () => void;
}

const PRESET_ROUNDS = [1, 3, 5, 11, 21] as const;

export const RoundsPickerModal: React.FC<RoundsPickerModalProps> = ({
  visible,
  mantraId,
  mantraTitle,
  initialRounds,
  onClose,
}) => {
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      {visible ? (
        <RoundsPickerModalContent
          mantraId={mantraId}
          mantraTitle={mantraTitle}
          initialRounds={initialRounds}
          onClose={onClose}
        />
      ) : null}
    </Modal>
  );
};

const RoundsPickerModalContent: React.FC<Omit<RoundsPickerModalProps, 'visible'>> = ({
  mantraId,
  mantraTitle,
  initialRounds,
  onClose,
}) => {
  const { isDarkTheme, updateMantraRounds } = useSadhana();
  const titleFont = getFont('en', 'heading');
  const [roundsInput, setRoundsInput] = useState(String(initialRounds || 5));

  const cardBg = isDarkTheme ? Colors.eyesClosedCard : Colors.surfaceIvory;
  const warmBg = isDarkTheme ? Colors.eyesClosedSurface : Colors.surfaceWarm;
  const textMain = isDarkTheme ? Colors.eyesClosedText : Colors.textSecondary;
  const textBody = isDarkTheme ? Colors.eyesClosedText : Colors.textPrimary;
  const textSub = isDarkTheme ? Colors.eyesClosedTextMuted : Colors.textMuted;
  const borderCol = isDarkTheme ? Colors.eyesClosedBorder : 'rgba(222, 193, 177, 0.5)';

  const handleSave = () => {
    const parsed = parseInt(roundsInput.replace(/[^0-9]/g, ''), 10);
    if (!isNaN(parsed) && parsed > 0) {
      updateMantraRounds(mantraId, parsed);
      onClose();
    }
  };

  return (
    <View style={styles.overlay}>
      <View style={[styles.card, { backgroundColor: cardBg, borderColor: borderCol }]}>
          <View style={styles.header}>
            <View style={styles.headerLeft}>
              <Ionicons name="repeat-outline" size={20} color={Colors.primary} />
              <Text style={[styles.title, { fontFamily: titleFont, color: textMain }]}>
                Session Rounds
              </Text>
            </View>
            <Pressable onPress={onClose} hitSlop={8}>
              <Ionicons name="close" size={20} color={textSub} />
            </Pressable>
          </View>

          <Text style={[styles.subtitle, { color: textSub }]}>
            Choose how many Mala rounds you want to chant per session for{' '}
            <Text style={{ fontWeight: '700', color: textBody }}>{mantraTitle}</Text>:
          </Text>

          <View style={styles.presetRow}>
            {PRESET_ROUNDS.map((val) => {
              const selected = roundsInput === String(val);
              return (
                <Pressable
                  key={val}
                  onPress={() => setRoundsInput(String(val))}
                  style={[
                    styles.presetPill,
                    { backgroundColor: warmBg, borderColor: borderCol },
                    selected && styles.presetPillActive,
                  ]}
                >
                  <Text
                    style={[
                      styles.presetText,
                      { color: textSub },
                      selected && styles.presetTextActive,
                    ]}
                  >
                    {val}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          <Text style={[styles.inputLabel, { color: textSub }]}>
            Or enter custom number of rounds (1 – 1008):
          </Text>
          <TextInput
            value={roundsInput}
            onChangeText={(txt) => setRoundsInput(txt.replace(/[^0-9]/g, ''))}
            keyboardType="number-pad"
            maxLength={4}
            style={[
              styles.input,
              { backgroundColor: warmBg, borderColor: borderCol, color: textMain },
            ]}
          />

          <View style={styles.btnRow}>
            <Pressable onPress={onClose} style={styles.cancelBtn}>
              <Text style={[styles.cancelText, { color: textSub }]}>Cancel</Text>
            </Pressable>
            <Pressable
              onPress={handleSave}
              style={({ pressed }) => [styles.saveBtn, pressed && styles.pressed]}
            >
              <Text style={styles.saveText}>Set Rounds</Text>
            </Pressable>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.62)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: Spacing.md,
  },
  card: {
    width: '100%',
    maxWidth: 340,
    borderRadius: Radii.xxl,
    borderWidth: 1.2,
    padding: Spacing.lg,
    gap: Spacing.md,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  title: {
    fontSize: 18,
    fontWeight: '600',
  },
  subtitle: {
    fontFamily: Typography.fontSans,
    fontSize: 12.5,
    lineHeight: 18,
  },
  presetRow: {
    flexDirection: 'row',
    gap: 6,
  },
  presetPill: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: Radii.md,
    borderWidth: 1,
    alignItems: 'center',
  },
  presetPillActive: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  presetText: {
    fontFamily: Typography.fontSansSemiBold,
    fontSize: 13,
    fontWeight: '600',
  },
  presetTextActive: {
    color: '#FFFFFF',
    fontWeight: '700',
  },
  inputLabel: {
    fontFamily: Typography.fontSansSemiBold,
    fontSize: 11,
  },
  input: {
    borderRadius: Radii.md,
    borderWidth: 1,
    paddingHorizontal: Spacing.md,
    paddingVertical: 8,
    fontFamily: Typography.fontPlayfair,
    fontSize: 20,
    fontWeight: '700',
    textAlign: 'center',
  },
  btnRow: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    alignItems: 'center',
    gap: 10,
  },
  cancelBtn: {
    paddingHorizontal: Spacing.md,
    paddingVertical: 8,
  },
  cancelText: {
    fontFamily: Typography.fontSans,
    fontSize: 13,
  },
  saveBtn: {
    backgroundColor: Colors.primary,
    paddingHorizontal: Spacing.lg,
    paddingVertical: 10,
    borderRadius: Radii.md,
  },
  saveText: {
    fontFamily: Typography.fontSansSemiBold,
    fontSize: 13,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  pressed: {
    opacity: 0.85,
    transform: [{ scale: 0.985 }],
  },
});
