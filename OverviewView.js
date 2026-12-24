import React, { useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { normalizeDigits } from './i18n';
import { categories } from './model';
import { Badge, Button, Empty, Figures, List, Table } from './controls';
import { DateField } from './fields';

const TREND_DAYS = 7;
const FIRST_ROWS = 10;

export default function OverviewView({ expenses, onEdit, ui }) {
  const { s, fmt, styles, wide } = ui;
  const totalSpent = expenses.reduce((sum, e) => sum + e.amount, 0);

  // On phones the sections sit on the page; from medium up each is a card.
  const breakdown = <Breakdown expenses={expenses} totalSpent={totalSpent} ui={ui} />;
  const trend = <Trend expenses={expenses} ui={ui} />;

  return (
    <>
      <Figures
        items={[
          [s.totalSpent, fmt.money(totalSpent)],
          [s.transactions, fmt.number(expenses.length)],
          [s.average, fmt.money(expenses.length ? totalSpent / expenses.length : 0)],
        ]}
        ui={ui}
      />
      {wide ? (
        <View style={styles.cardRow}>
          <View style={[styles.card, styles.cardHalf]}>{breakdown}</View>
          <View style={[styles.card, styles.cardHalf]}>{trend}</View>
        </View>
      ) : (
        <>
          {breakdown}
          {trend}
        </>
      )}
      <Transactions expenses={expenses} onEdit={onEdit} ui={ui} />
    </>
  );
}

function Breakdown({ expenses, totalSpent, ui: { s, fmt, styles, wide } }) {
  const totals = categories
    .map(({ name }) => ({
      name,
      amount: expenses.filter(e => e.category === name).reduce((sum, e) => sum + e.amount, 0),
    }))
    .filter(c => c.amount > 0)
    .sort((a, b) => b.amount - a.amount);

  return (
    <View style={styles.breakdown}>
      <Text style={wide ? styles.cardTitle : styles.sectionTitle} role="heading" aria-level={2}>{s.spendingByCategory}</Text>
      {totals.length === 0 ? <Text style={styles.body}>{s.emptyBreakdown}</Text> : null}
      {totals.map((c, i) => (
        <View key={c.name} style={styles.breakdownItem}>
          <View style={styles.breakdownRow}>
            <Text style={styles.breakdownName}>{s.categories[c.name]}</Text>
            <Text style={styles.breakdownPct}>{fmt.percent(c.amount / totalSpent)}</Text>
            <View style={styles.breakdownAmountBox}>
              <Text style={styles.breakdownAmount}>{fmt.money(c.amount)}</Text>
            </View>
          </View>
          <View style={styles.meter} aria-hidden>
            <View style={[styles.meterFill, i === 0 && styles.dataHighlight, { width: `${(100 * c.amount) / totals[0].amount}%` }]} />
          </View>
        </View>
      ))}
    </View>
  );
}

function Trend({ expenses, ui: { s, fmt, styles, wide } }) {
  // The last days with spending, each a bar; the highest is the one takeaway, in blue.
  const dateTotals = {};
  expenses.forEach(e => {
    dateTotals[e.date] = (dateTotals[e.date] || 0) + e.amount;
  });
  const days = Object.keys(dateTotals).sort().slice(-TREND_DAYS).map(date => ({ date, total: dateTotals[date] }));
  const max = Math.max(0, ...days.map(d => d.total));
  const peak = days.find(d => d.total === max)?.date;
  const height = wide ? 160 : 120;

  return (
    <View style={{ flexGrow: 1 }}>
      <Text style={wide ? styles.cardTitle : styles.sectionTitle} role="heading" aria-level={2}>{s.trend}</Text>
      {days.length === 0 ? (
        <Text style={[styles.body, { marginTop: 20 }]}>{s.noTrend}</Text>
      ) : (
        <>
          <Text style={[styles.caption, { marginTop: 4, marginBottom: 20 }]}>{s.lastDays}</Text>
          {/* Time runs left to right even in RTL layouts. */}
          <View
            style={[styles.ltr, { marginTop: 'auto' }]}
            role="img"
            accessible
            aria-label={days.map(d => `${fmt.shortDate(d.date)} ${fmt.money(d.total)}`).join(', ')}
          >
            <View style={styles.barChart}>
              {days.map(d => {
                const top = d.date === peak;
                return (
                  <View key={d.date} style={styles.barCol}>
                    {/* Narrow bars only have room to label the peak. */}
                    {wide || top ? (
                      <Text style={[styles.barValue, top && styles.barValueHighlight, top && styles.barValueLone]} numberOfLines={1}>
                        {fmt.money(d.total)}
                      </Text>
                    ) : null}
                    <View style={[styles.bar, styles.barTop, top && styles.dataHighlight, { height: Math.max(2, (height * d.total) / max) }]} />
                  </View>
                );
              })}
            </View>
            <View style={styles.barLabels}>
              {days.map(d => (
                <Text key={d.date} style={styles.barLabel} numberOfLines={wide ? 1 : 2}>{fmt.shortDate(d.date)}</Text>
              ))}
            </View>
          </View>
        </>
      )}
    </View>
  );
}

function Transactions({ expenses, onEdit, ui }) {
  const { s, fmt, styles, wide } = ui;
  const [category, setCategory] = useState('All');
  const [date, setDate] = useState('');
  const [showAll, setShowAll] = useState(false);

  const isoDate = normalizeDigits(date);
  const onDate = expenses.filter(e => !isoDate || e.date === isoDate);
  const found = onDate
    .filter(e => category === 'All' || e.category === category)
    .sort((a, b) => b.date.localeCompare(a.date));
  const shown = showAll ? found : found.slice(0, FIRST_ROWS);
  const clear = () => { setCategory('All'); setDate(''); };

  return (
    <View style={styles.section}>
      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle} role="heading" aria-level={2}>{s.transactions}</Text>
        <View style={styles.dateFilter}>
          {date ? <Button label={s.clearFilters} variant="ghost" onPress={clear} ui={ui} /> : null}
          <DateField label={s.filterDate} value={date} onChangeText={setDate} style={styles.dateFilterField} ui={ui} />
        </View>
      </View>

      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ flexGrow: 0 }} contentContainerStyle={{ flexGrow: 1 }}>
        <View style={styles.tabs} role="tablist" aria-label={s.category}>
          {['All', ...categories.map(c => c.name)].map(name => {
            const selected = category === name;
            const count = name === 'All' ? onDate.length : onDate.filter(e => e.category === name).length;
            return (
              <Pressable
                key={name}
                onPress={() => { setCategory(name); setShowAll(false); }}
                role="tab"
                aria-selected={selected}
                style={[styles.tab, selected && styles.tabSelected]}
              >
                <Text style={[styles.tabText, selected && styles.tabTextSelected]}>
                  {name === 'All' ? s.all : s.categories[name]}
                </Text>
                <View style={styles.tabCount}>
                  <Text style={styles.tabCountText}>{fmt.number(count)}</Text>
                </View>
              </Pressable>
            );
          })}
        </View>
      </ScrollView>

      {expenses.length === 0 ? (
        <Empty title={s.noExpenses} text={s.firstExpense} ui={ui} />
      ) : found.length === 0 ? (
        <Empty title={s.noExpenses} text={s.noMatches} ui={ui}>
          <Button label={s.clearFilters} onPress={clear} ui={ui} />
        </Empty>
      ) : wide ? (
        <Table
          label={s.transactions}
          columns={[
            { key: 'date', label: s.date, flex: 16 },
            { key: 'desc', label: s.description, flex: 40 },
            { key: 'category', label: s.category, flex: 18 },
            { key: 'amount', label: s.spent, flex: 14, num: true },
            { key: 'edit', hiddenLabel: s.edit, flex: 12, num: true },
          ]}
          rows={shown.map(e => ({
            id: e.id,
            date: <Text style={[styles.cellText, styles.cellMuted]}>{fmt.rowDate(e.date)}</Text>,
            desc: (
              <>
                <Text style={styles.cellStrong} numberOfLines={1}>{e.desc}</Text>
                {e.subscriptionId ? <Badge label={s.subscription} ui={ui} /> : null}
              </>
            ),
            category: <Text style={styles.cellText} numberOfLines={1}>{s.categories[e.category]}</Text>,
            amount: <Text style={styles.cellNum}>{fmt.money(-e.amount)}</Text>,
            edit: <Button label={s.edit} accessibilityLabel={`${s.edit}: ${e.desc}`} variant="ghost" size="sm" onPress={() => onEdit(e)} ui={ui} />,
          }))}
          ui={ui}
        />
      ) : (
        <List
          items={shown.map(e => ({
            id: e.id,
            title: e.desc,
            meta: `${e.subscriptionId ? s.subscription : s.categories[e.category]} · ${fmt.rowDate(e.date)}`,
            value: fmt.money(-e.amount),
            onPress: () => onEdit(e),
          }))}
          ui={ui}
        />
      )}

      {found.length > shown.length ? (
        <Button
          label={s.showAll.replace('{count}', () => fmt.number(found.length))}
          onPress={() => setShowAll(true)}
          style={styles.btnStart}
          ui={ui}
        />
      ) : null}
    </View>
  );
}
