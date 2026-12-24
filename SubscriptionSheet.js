import React, { useEffect, useState } from 'react';
import { Text, View } from 'react-native';
import { normalizeDigits, parseAmount } from './i18n';
import { Button, Sheet } from './controls';
import { DateField, Select, TextField } from './fields';
import { categories, maxLength } from './model';
import { cycles } from './subscriptions';
import { addDays, isISODate } from './dates';

// Past charges are added from the first charge date on, so keep it within ten years:
// a mistyped year would otherwise add thousands of expenses at once.
const MAX_BACKFILL_DAYS = 3653;

export default function SubscriptionSheet({ visible, subscription, today, onSave, onEnd, onDelete, onClose, ui }) {
  const { s, fmt, styles } = ui;
  const editing = !!subscription;
  const [name, setName] = useState('');
  const [amount, setAmount] = useState('');
  const [cycle, setCycle] = useState('monthly');
  const [startDate, setStartDate] = useState(today);
  const [category, setCategory] = useState('Bills');
  const [confirming, setConfirming] = useState(false);

  // Reset the form each time the sheet opens, not when `today` changes while it is open.
  useEffect(() => {
    if (!visible) return;
    setName(subscription?.name ?? '');
    setAmount(subscription ? fmt.amountInput(subscription.amount) : '');
    setCycle(subscription?.cycle ?? 'monthly');
    setStartDate(subscription?.startDate ?? today);
    setCategory(subscription?.category ?? 'Bills');
    setConfirming(false);
  }, [visible, subscription]);

  const parsedAmount = parseAmount(amount, fmt.decimal);
  const isoStart = normalizeDigits(startDate);
  const canSave =
    !!name.trim() &&
    Number.isFinite(parsedAmount) &&
    parsedAmount > 0 &&
    isISODate(isoStart) &&
    isoStart >= addDays(today, -MAX_BACKFILL_DAYS);

  const save = () => {
    if (!canSave) return;
    onSave({
      ...(subscription ?? { id: `sub-${Date.now()}`, postedThrough: null }),
      name: name.trim(),
      amount: parsedAmount,
      cycle,
      startDate: isoStart,
      category,
    });
  };

  if (confirming) {
    return (
      <Sheet
        visible={visible}
        title={s.deleteSubscriptionTitle.replace('{name}', () => subscription.name)}
        confirm
        onClose={onClose}
        actions={[
          { label: s.cancel, onPress: onClose },
          { label: s.confirmDeleteSubscription, onPress: () => onDelete(subscription.id), variant: 'danger' },
        ]}
        ui={ui}
      >
        <Text style={styles.body}>{s.deleteChargesConfirm}</Text>
      </Sheet>
    );
  }

  return (
    <Sheet
      visible={visible}
      title={editing ? s.editSubscription : s.newSubscription}
      onClose={onClose}
      actions={[
        { label: s.cancel, onPress: onClose },
        { label: editing ? s.saveChanges : s.addSubscription, onPress: save, disabled: !canSave, variant: 'primary' },
      ]}
      ui={ui}
    >
      <TextField label={s.name} placeholder={s.namePlaceholder} value={name} onChangeText={setName} maxLength={maxLength.text} autoFocus={!editing} ui={ui} />
      <View style={styles.fieldRow}>
        <TextField
          label={`${s.amount} (${fmt.currencySymbol})`}
          placeholder={fmt.amountPlaceholder}
          value={amount}
          onChangeText={setAmount}
          maxLength={maxLength.amount}
          inputMode="decimal"
          style={styles.fieldHalf}
          ui={ui}
        />
        <Select
          label={s.billingCycle}
          options={cycles.map(c => ({ value: c, label: s.cycles[c] }))}
          value={cycle}
          onChange={setCycle}
          style={styles.fieldHalf}
          ui={ui}
        />
      </View>
      <View style={styles.fieldRow}>
        <DateField label={s.firstCharge} value={startDate} onChangeText={setStartDate} style={styles.fieldHalf} ui={ui} />
        <Select
          label={s.category}
          options={categories.map(c => ({ value: c.name, label: s.categories[c.name] }))}
          value={category}
          onChange={setCategory}
          style={styles.fieldHalf}
          ui={ui}
        />
      </View>
      <Text style={styles.help}>{editing ? s.futureChangesNote : s.subscriptionNote}</Text>
      {editing ? (
        <View style={styles.sheetActions}>
          <Button label={s.endSubscription} onPress={() => onEnd(subscription.id)} ui={ui} />
          <Button label={s.deleteSubscription} variant="ghost" onPress={() => setConfirming(true)} ui={ui} />
        </View>
      ) : null}
    </Sheet>
  );
}
