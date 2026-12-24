import React, { useEffect, useState } from 'react';
import { Text, View } from 'react-native';
import { normalizeDigits, parseAmount } from './i18n';
import { Button, Sheet } from './controls';
import { DateField, Select, TextField } from './fields';
import { categories, maxLength } from './model';
import { isISODate } from './dates';

export default function ExpenseSheet({ visible, expense, today, onSave, onDelete, onClose, ui }) {
  const { s, fmt, styles } = ui;
  const editing = !!expense;
  const [amount, setAmount] = useState('');
  const [desc, setDesc] = useState('');
  const [date, setDate] = useState(today);
  const [category, setCategory] = useState(categories[0].name);
  const [confirming, setConfirming] = useState(false);

  // Reset the form each time the sheet opens, not when `today` changes while it is open.
  useEffect(() => {
    if (!visible) return;
    setAmount(expense ? fmt.amountInput(expense.amount) : '');
    setDesc(expense?.desc ?? '');
    setDate(expense?.date ?? today);
    setCategory(expense?.category ?? categories[0].name);
    setConfirming(false);
  }, [visible, expense]);

  const parsedAmount = parseAmount(amount, fmt.decimal);
  const isoDate = normalizeDigits(date);
  const canSave = !!desc.trim() && Number.isFinite(parsedAmount) && parsedAmount > 0 && isISODate(isoDate);

  const save = () => {
    if (canSave) onSave({ desc: desc.trim(), amount: parsedAmount, category, date: isoDate });
  };

  if (confirming) {
    return (
      <Sheet
        visible={visible}
        title={s.deleteExpenseTitle}
        confirm
        onClose={onClose}
        actions={[
          { label: s.cancel, onPress: onClose },
          { label: s.deleteExpense, onPress: () => onDelete(expense.id), variant: 'danger' },
        ]}
        ui={ui}
      >
        <Text style={styles.body}>{s.deleteExpenseConfirm.replace('{name}', () => expense.desc)}</Text>
      </Sheet>
    );
  }

  return (
    <Sheet
      visible={visible}
      title={editing ? s.editExpense : s.newExpense}
      onClose={onClose}
      actions={[
        { label: s.cancel, onPress: onClose },
        { label: editing ? s.saveChanges : s.addExpense, onPress: save, disabled: !canSave, variant: 'primary' },
      ]}
      ui={ui}
    >
      <TextField
        label={`${s.amount} (${fmt.currencySymbol})`}
        placeholder={fmt.amountPlaceholder}
        value={amount}
        onChangeText={setAmount}
        maxLength={maxLength.amount}
        inputMode="decimal"
        autoFocus={!editing}
        ui={ui}
      />
      <TextField label={s.description} placeholder={s.descPlaceholder} value={desc} onChangeText={setDesc} maxLength={maxLength.text} ui={ui} />
      <View style={styles.fieldRow}>
        <DateField label={s.date} value={date} onChangeText={setDate} style={styles.fieldHalf} ui={ui} />
        <Select
          label={s.category}
          options={categories.map(c => ({ value: c.name, label: s.categories[c.name] }))}
          value={category}
          onChange={setCategory}
          style={styles.fieldHalf}
          ui={ui}
        />
      </View>
      {canSave ? null : <Text style={styles.help}>{s.fillToSave}</Text>}
      {editing ? (
        <View style={styles.sheetActions}>
          <Button label={s.deleteExpense} onPress={() => setConfirming(true)} ui={ui} />
        </View>
      ) : null}
    </Sheet>
  );
}
