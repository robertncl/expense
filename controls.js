import React from 'react';
import { Pressable, Text, View, useWindowDimensions } from 'react-native';
import { categories } from './model';
import { CloseIcon } from './icons';

// The one primary action on a view: a blue fill.
export const PrimaryButton = ({ label, onPress, disabled, icon, style, ui: { styles } }) => (
  <Pressable
    onPress={onPress}
    disabled={disabled}
    accessibilityRole="button"
    accessibilityState={{ disabled: !!disabled }}
    style={({ pressed }) => [styles.primaryBtn, style, pressed && styles.primaryBtnPressed, disabled && styles.disabled]}
  >
    {icon}
    <Text style={styles.primaryBtnText}>{label}</Text>
  </Pressable>
);

// Every other button: a 2px ink border that fills with ink when pressed.
export const SecondaryButton = ({ label, onPress, ui: { styles } }) => (
  <Pressable
    onPress={onPress}
    accessibilityRole="button"
    style={({ pressed }) => [styles.secondaryBtn, pressed && styles.secondaryBtnPressed]}
  >
    {({ pressed }) => <Text style={[styles.secondaryBtnText, pressed && styles.secondaryBtnTextPressed]}>{label}</Text>}
  </Pressable>
);

export const SheetHeader = ({ title, onClose, ui: { s, styles, t } }) => (
  <View style={styles.sheetHeader}>
    <Text style={styles.modalTitle} accessibilityRole="header">{title}</Text>
    <Pressable onPress={onClose} style={styles.textBtn} accessibilityRole="button" hitSlop={8}>
      <CloseIcon color={t.blue} />
      <Text style={styles.textBtnText}>{s.cancel}</Text>
    </Pressable>
  </View>
);

export const CategoryPicker = ({ value, onChange, ui: { s, styles } }) => (
  <>
    <Text style={styles.fieldLabel}>{s.category}</Text>
    <View style={styles.catGrid} accessibilityRole="radiogroup">
      {categories.map(cat => {
        const active = value === cat.name;
        return (
          <Pressable
            key={cat.name}
            onPress={() => onChange(cat.name)}
            accessibilityRole="radio"
            accessibilityState={{ checked: active }}
            style={[styles.catTile, active && styles.chipActive]}
          >
            <Text style={[styles.catTileText, active && styles.catTileTextActive]} numberOfLines={1}>
              {s.categories[cat.name]}
            </Text>
          </Pressable>
        );
      })}
    </View>
  </>
);

// A label and its value on one hairline row.
export const Stat = ({ styles, label, value }) => (
  <View style={styles.statRow}>
    <Text style={styles.statLabel}>{label}</Text>
    <Text style={styles.statValue}>{value}</Text>
  </View>
);

// The headline number of a view, sized so it always shows in full.
export const Figure = ({ value, ui: { styles, wide } }) => {
  const { width } = useWindowDimensions();
  // Wide layouts give it two thirds of the page, next to the stats.
  const room = wide ? ((Math.min(width, 1344) - 64 - 24) * 2) / 3 : width - 40;
  return (
    <Text style={[styles.figure, styles.figureSize(value, room)]} adjustsFontSizeToFit numberOfLines={1}>{value}</Text>
  );
};

// The value above a chart bar.
export const BarValue = ({ value, highlight, ui: { styles } }) => (
  <View style={styles.barValueBox}>
    <Text style={[styles.barValue, highlight && styles.barValueHighlight]} numberOfLines={1}>{value}</Text>
  </View>
);
