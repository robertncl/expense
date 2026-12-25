import React, { memo } from 'react';
import { Text, View } from 'react-native';
import { addDays } from './dates';
import { monthlyCost, nextCharge } from './subscriptions';
import { Badge, Button, Empty, Figures, List, Table } from './controls';

function SubscriptionsView({ subscriptions, today, onEdit, ui }) {
  const { s, fmt, styles, wide } = ui;
  const monthly = subscriptions.reduce((sum, sub) => sum + monthlyCost(sub), 0);
  const upcoming = subscriptions
    .map(sub => ({ sub, next: nextCharge(sub, today) }))
    .sort((a, b) => a.next.localeCompare(b.next));
  // Charges in the next two days are called out.
  const soon = { [addDays(today, 1)]: s.tomorrow, [addDays(today, 2)]: s.inTwoDays };

  return (
    <>
      <Figures
        items={[
          [s.monthlyCost, fmt.money(monthly)],
          [s.perYear, fmt.money(monthly * 12)],
          [s.activeSubscriptions, fmt.number(subscriptions.length)],
        ]}
        ui={ui}
      />

      <View style={styles.section}>
        <Text style={styles.sectionTitle} role="heading" aria-level={2}>{s.nextCharges}</Text>
        {upcoming.length === 0 ? (
          <Empty title={s.noSubscriptions} text={s.subscriptionNote} ui={ui} />
        ) : wide ? (
          <Table
            label={s.nextCharges}
            columns={[
              { key: 'next', label: s.nextCharge, flex: 24 },
              { key: 'name', label: s.name, flex: 26 },
              { key: 'category', label: s.category, flex: 14 },
              { key: 'cycle', label: s.billingCycle, flex: 14 },
              { key: 'amount', label: s.amount, flex: 12, num: true },
              { key: 'edit', hiddenLabel: s.edit, flex: 12, num: true },
            ]}
            rows={upcoming.map(({ sub, next }) => ({
              id: sub.id,
              next: (
                <>
                  <Text style={styles.cellText} numberOfLines={1}>{fmt.rowDate(next)}</Text>
                  {soon[next] ? <Badge label={soon[next]} info ui={ui} /> : null}
                </>
              ),
              name: <Text style={styles.cellStrong} numberOfLines={1}>{sub.name}</Text>,
              category: <Text style={styles.cellText} numberOfLines={1}>{s.categories[sub.category]}</Text>,
              cycle: <Text style={styles.cellText} numberOfLines={1}>{s.cycles[sub.cycle]}</Text>,
              amount: <Text style={styles.cellNum}>{fmt.money(sub.amount)}</Text>,
              edit: <Button label={s.edit} accessibilityLabel={`${s.edit}: ${sub.name}`} variant="ghost" size="sm" onPress={() => onEdit(sub)} ui={ui} />,
            }))}
            ui={ui}
          />
        ) : (
          <List
            items={upcoming.map(({ sub, next }) => ({
              id: sub.id,
              title: sub.name,
              meta: `${s.cycles[sub.cycle]} · ${soon[next] ?? fmt.rowDate(next)}`,
              value: fmt.money(sub.amount),
              onPress: () => onEdit(sub),
            }))}
            ui={ui}
          />
        )}
      </View>
    </>
  );
}

export default memo(SubscriptionsView);
