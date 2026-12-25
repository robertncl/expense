import React, { useState } from 'react';
import { Pressable, Text, TextInput, View } from 'react-native';
import { maxLength } from './model';
import { colors } from './theme';
import { Button, Sheet } from './controls';
import { CheckIcon, ChevronDownIcon } from './icons';

// Form fields for iOS and Android. fields.web.js has the same exports on native HTML controls.

export const TextField = ({ label, style, ui: { styles }, ...input }) => (
  <View style={[styles.field, style]}>
    <Text style={styles.label}>{label}</Text>
    <TextInput style={styles.input} placeholderTextColor={colors.textSubtle} aria-label={label} {...input} />
  </View>
);

// Dates are typed as YYYY-MM-DD, in any of the app's digits.
export const DateField = props => <TextField placeholder="YYYY-MM-DD" maxLength={maxLength.date} autoCorrect={false} {...props} />;

const Options = ({ options, value, onChange, ui: { styles } }) => (
  <View style={styles.options} role="radiogroup">
    {options.map(o => {
      const selected = o.value === value;
      return (
        <Pressable
          key={o.value}
          onPress={() => onChange(o.value)}
          role="radio"
          aria-checked={selected}
          style={[styles.option, selected && styles.optionSelected]}
        >
          <Text style={styles.optionText}>{o.label}</Text>
          {selected ? <CheckIcon size={20} color={colors.selected} /> : null}
        </Pressable>
      );
    })}
  </View>
);

// Opens its options in place, since a sheet never opens another sheet.
export const Select = ({ label, options, value, onChange, style, ui }) => {
  const { styles } = ui;
  const [open, setOpen] = useState(false);
  const current = options.find(o => o.value === value)?.label;
  return (
    <View style={[styles.field, style]}>
      <Text style={styles.label}>{label}</Text>
      <Pressable
        onPress={() => setOpen(!open)}
        role="button"
        aria-expanded={open}
        aria-label={`${label}: ${current}`}
        style={[styles.input, styles.selectButton]}
      >
        <Text style={styles.optionText} numberOfLines={1}>{current}</Text>
        <ChevronDownIcon size={20} color={colors.textMuted} />
      </Pressable>
      {open ? <Options options={options} value={value} onChange={v => { onChange(v); setOpen(false); }} ui={ui} /> : null}
    </View>
  );
};

export const LanguageSelect = ({ label, options, value, onChange, ui }) => {
  const [open, setOpen] = useState(false);
  const current = options.find(o => o.value === value)?.label;
  return (
    <>
      <Button label={current} accessibilityLabel={`${label}: ${current}`} onPress={() => setOpen(true)} ui={ui} />
      <Sheet visible={open} title={label} onClose={() => setOpen(false)} ui={ui}>
        <Options options={options} value={value} onChange={v => { onChange(v); setOpen(false); }} ui={ui} />
      </Sheet>
    </>
  );
};
