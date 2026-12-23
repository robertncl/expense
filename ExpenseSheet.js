import React, { useEffect, useState } from 'react';
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { normalizeDigits, parseAmount } from './i18n';
import { CategoryPicker, PrimaryButton, SheetHeader } from './controls';
import { categories, maxLength } from './model';
import { isISODate } from './dates';

// Holds its own form state, so typing re-renders the sheet and not the screen behind it.
export default function ExpenseSheet({ visible, expense, today, onSave, onDelete, onClose, ui }) {
  const { s, fmt, styles, t } = ui;
  const editing = !!expense;
  const [desc, setDesc] = useState('');
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState(categories[0].name);
  const [date, setDate] = useState(today);

  // Reset the form each time the sheet opens, not when `today` changes while it is open.
  useEffect(() => {
    if (!visible) return;
    setDesc(expense?.desc ?? '');
    setAmount(expense ? fmt.amountInput(expense.amount) : '');
    setCategory(expense?.category ?? categories[0].name);
    setDate(expense?.date ?? today);
  }, [visible, expense]);

  const parsedAmount = parseAmount(amount, fmt.decimal);
  const isoDate = normalizeDigits(date);
  const canSave = desc.trim() && Number.isFinite(parsedAmount) && parsedAmount > 0 && isISODate(isoDate);

  const save = () => {
    if (!canSave) return;
    onSave({
      ...(expense ?? { id: Date.now().toString() }),
      desc: desc.trim(),
      amount: parsedAmount,
      category,
      date: isoDate,
    });
  };

  return (
    <Modal visible={visible} animationType="slide" transparent onRequestClose={onClose}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={styles.modalBg}>
        <Pressable style={StyleSheet.absoluteFill} onPress={onClose} accessibilityLabel={s.cancel} />
        <View style={[styles.sheet, styles.sheetTall]}>
          <ScrollView keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
            <SheetHeader title={editing ? s.editExpense : s.newExpense} onClose={onClose} ui={ui} />

            <View style={styles.amountRow}>
              <Text style={styles.amountCurrency}>{fmt.currencySymbol}</Text>
              <TextInput
                style={styles.amountInput}
                placeholder="0.00"
                placeholderTextColor={t.ink3}
                value={amount}
                onChangeText={setAmount}
                accessibilityLabel={s.amount}
                maxLength={maxLength.amount}
                keyboardType="decimal-pad"
                autoFocus={!editing}
              />
            </View>

            <Text style={styles.fieldLabel}>{s.description}</Text>
            <TextInput
              style={styles.input}
              placeholder={s.descPlaceholder}
              placeholderTextColor={t.ink3}
              value={desc}
              onChangeText={setDesc}
              accessibilityLabel={s.description}
              maxLength={maxLength.text}
            />

            <Text style={styles.fieldLabel}>{s.date}</Text>
            <TextInput
              style={styles.input}
              placeholder="YYYY-MM-DD"
              placeholderTextColor={t.ink3}
              value={date}
              onChangeText={setDate}
              accessibilityLabel={s.date}
              maxLength={maxLength.date}
            />

            <CategoryPicker value={category} onChange={setCategory} ui={ui} />

            <View style={styles.sheetActions}>
              <PrimaryButton
                label={editing ? s.saveChanges : s.addExpense}
                onPress={save}
                disabled={!canSave}
                ui={ui}
              />
              {editing ? (
                <View style={styles.sheetSecondary}>
                  <Pressable onPress={() => onDelete(expense.id)} style={styles.textBtn} accessibilityRole="button">
                    <Text style={styles.dangerBtnText}>{s.deleteExpense}</Text>
                  </Pressable>
                </View>
              ) : null}
            </View>
          </ScrollView>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}
