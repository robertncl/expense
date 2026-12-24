import React, { memo, useMemo } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { normalizeDigits } from './i18n';
import { categories } from './model';
import { filterExpenses, summarize } from './insights';
import { Badge, Button, Empty, Figures, List, ListRow, Table, TableRow } from './controls';
import { DateField } from './fields';

const TREND_DAYS = 7;
// Rows shown at first. The rest follow once the user asks for them, in App's virtualized list.
export const FIRST_ROWS = 10;
export const noFilter = { category: 'All', date: '', showAll: false };

// `rows` are the expenses that match `filter`, newest first.
function OverviewView({ expenses, rows, filter, onFilter, onEdit, ui }) {
  const { s, fmt, styles, wide } = ui;
  const { total: totalSpent, byCategory, trend: days } = useMemo(() => summarize(expenses, TREND_DAYS), [expenses]);

  // On phones the sections sit on the page; from medium up each is a card.
  const breakdown = <Breakdown byCategory={byCategory} totalSpent={totalSpent} ui={ui} />;
  const trend = <Trend days={days} ui={ui} />;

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
      <Transactions expenses={expenses} rows={rows} filter={filter} onFilter={onFilter} onEdit={onEdit} ui={ui} />
    </>
  );
}

export default memo(OverviewView);

function Breakdown({ byCategory, totalSpent, ui: { s, fmt, styles, wide } }) {
  const totals = categories
    .map(({ name }) => ({ name, amount: byCategory[name] ?? 0 }))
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

// The last days with spending, each a bar; the highest is the one takeaway, in blue.
function Trend({ days, ui: { s, fmt, styles, wide } }) {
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

const columnsFor = s => [
  { key: 'date', label: s.date, flex: 16 },
  { key: 'desc', label: s.description, flex: 40 },
  { key: 'category', label: s.category, flex: 18 },
  { key: 'amount', label: s.spent, flex: 14, num: true },
  { key: 'edit', hiddenLabel: s.edit, flex: 12, num: true },
];

const tableRow = (e, onEdit, ui) => {
  const { s, fmt, styles } = ui;
  return {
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
  };
};

const listItem = (e, onEdit, { s, fmt }) => ({
  id: e.id,
  title: e.desc,
  meta: `${e.subscriptionId ? s.subscription : s.categories[e.category]} · ${fmt.rowDate(e.date)}`,
  value: fmt.money(-e.amount),
  onPress: () => onEdit(e),
});

// A row after the first ones, drawn by App's list right below this view.
export const ExpenseRow = memo(({ item, last, onEdit, ui }) => {
  const { s, styles, wide } = ui;
  return wide ? (
    <TableRow columns={columnsFor(s)} row={tableRow(item, onEdit, ui)} styles={styles} />
  ) : (
    <ListRow item={listItem(item, onEdit, ui)} style={[styles.listRowMore, last && styles.listRowEnd]} styles={styles} />
  );
});

function Transactions({ expenses, rows, filter, onFilter, onEdit, ui }) {
  const { s, fmt, styles, wide } = ui;
  const { category, date, showAll } = filter;
  const isoDate = normalizeDigits(date);
  const onDate = useMemo(() => filterExpenses(expenses, 'All', isoDate), [expenses, isoDate]);
  const shown = rows.slice(0, FIRST_ROWS);
  const clear = () => onFilter(noFilter);

  return (
    <View style={styles.section}>
      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle} role="heading" aria-level={2}>{s.transactions}</Text>
        <View style={styles.dateFilter}>
          {date ? <Button label={s.clearFilters} variant="ghost" onPress={clear} ui={ui} /> : null}
          <DateField label={s.filterDate} value={date} onChangeText={d => onFilter({ ...filter, date: d, showAll: false })} style={styles.dateFilterField} ui={ui} />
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
                onPress={() => onFilter({ ...filter, category: name, showAll: false })}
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
      ) : rows.length === 0 ? (
        <Empty title={s.noExpenses} text={s.noMatches} ui={ui}>
          <Button label={s.clearFilters} onPress={clear} ui={ui} />
        </Empty>
      ) : wide ? (
        <Table label={s.transactions} columns={columnsFor(s)} rows={shown.map(e => tableRow(e, onEdit, ui))} ui={ui} />
      ) : (
        <List items={shown.map(e => listItem(e, onEdit, ui))} open={showAll && rows.length > FIRST_ROWS} ui={ui} />
      )}

      {!showAll && rows.length > FIRST_ROWS ? (
        <Button
          label={s.showAll.replace('{count}', () => fmt.number(rows.length))}
          onPress={() => onFilter({ ...filter, showAll: true })}
          style={styles.btnStart}
          ui={ui}
        />
      ) : null}
    </View>
  );
}
