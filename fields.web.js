import React, { useId } from 'react';
import { TextInput, View } from 'react-native';
import { unstable_createElement as createElement } from 'react-native-web';
import { colors } from './theme';

// Form fields for the web: real <label>, <select> and date inputs, so the browser brings its
// own pickers and keyboard support. Same exports as fields.js.

const Labelled = ({ label, style, ui: { styles }, children }) => {
  const id = useId();
  return (
    <View style={[styles.field, style]}>
      {createElement('label', { htmlFor: id, style: styles.label, children: label })}
      {children(id)}
    </View>
  );
};

export const TextField = ({ label, style, ui, ...input }) => (
  <Labelled label={label} style={style} ui={ui}>
    {id => <TextInput id={id} style={ui.styles.input} placeholderTextColor={colors.textSubtle} {...input} />}
  </Labelled>
);

export const DateField = ({ label, style, value, onChangeText, ui }) => (
  <Labelled label={label} style={style} ui={ui}>
    {id => createElement('input', { id, type: 'date', value, onChange: e => onChangeText(e.target.value), style: ui.styles.input })}
  </Labelled>
);

const select = ({ options, value, onChange, style, ...props }) =>
  createElement('select', {
    ...props,
    value,
    onChange: e => onChange(e.target.value),
    style,
    children: options.map(o => <option key={o.value} value={o.value}>{o.label}</option>),
  });

export const Select = ({ label, options, value, onChange, style, ui }) => (
  <Labelled label={label} style={style} ui={ui}>
    {id => select({ id, options, value, onChange, style: ui.styles.input })}
  </Labelled>
);

export const LanguageSelect = ({ label, options, value, onChange, ui: { styles } }) =>
  select({ 'aria-label': label, options, value, onChange, style: [styles.input, styles.inputAuto] });
