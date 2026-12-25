import React, { memo, useMemo } from 'react';
import { Text, View } from 'react-native';
import { categories } from './model';
import { addMonths, monthOf } from './dates';
import { dailyRate, monthlyHistory, projectMonth } from './insights';
import { Badge, Empty, List, Stats, Table, figure } from './controls';

const PAST_MONTHS = 5;
const FUTURE_MONTHS = 2;
const HISTORY_MONTHS = 12;

function HistoryView({ expenses, subscriptions, today, ui }) {
  const { s, fmt, styles, wide } = ui;
  const current = monthOf(today);

  const { thisMonth, nextMonth, bars, rows } = useMemo(() => {
    const ctx = { expenses, subscriptions, today, rate: dailyRate(expenses, today) };
    const history = monthlyHistory(expenses, current, HISTORY_MONTHS, today);
    const first = history.findIndex(r => r.total > 0);
    // Newest first, from the first month with spending; each row knows its change from the month
    // before. The current month isn't over, so it has none.
    const rows = (first === -1 ? [] : history.slice(first))
      .map((row, i, all) => {
        const previous = i > 0 ? all[i - 1].total : 0;
        return { ...row, change: row.month !== current && previous ? (row.total - previous) / previous : null };
      })
      .reverse();
    return {
      thisMonth: projectMonth(current, ctx),
      nextMonth: projectMonth(addMonths(current, 1), ctx),
      bars: Array.from({ length: PAST_MONTHS + 1 + FUTURE_MONTHS }, (_, i) => {
        const month = addMonths(current, i - PAST_MONTHS);
        return { month, ...projectMonth(month, ctx) };
      }),
      rows,
    };
  }, [expenses, subscriptions, today, current]);

  if (!expenses.length && !subscriptions.length) return <Empty title={s.noHistory} ui={ui} />;

  const chart = <MonthChart bars={bars} current={current} ui={ui} />;
  const legend = (
    <View style={styles.legend}>
      <View style={styles.legendItem}>
        <View style={styles.legendSwatch} />
        <Text style={styles.caption}>{s.spent}</Text>
      </View>
      <View style={styles.legendItem}>
        <View style={[styles.legendSwatch, styles.legendSwatchProjected]} />
        <Text style={styles.caption}>{s.projected}</Text>
      </View>
    </View>
  );
  const change = row => (row.change === null ? null : fmt.signedPercent(row.change));

  return (
    <>
      <View style={[styles.card, styles.projection]}>
        <View style={styles.projectionMain}>
          <View>
            <Text style={styles.body} role="heading" aria-level={2}>{s.projectedMonthEnd}</Text>
            <Text style={styles.metricLarge} {...figure}>{fmt.money(thisMonth.total)}</Text>
          </View>
          {thisMonth.total > 0 ? (
            <View
              style={styles.progress}
              role="img"
              accessible
              aria-label={`${s.spentSoFar} ${fmt.money(thisMonth.spent)}, ${s.projected} ${fmt.money(thisMonth.total)}`}
            >
              <View style={[styles.progressSpent, { width: `${(100 * thisMonth.spent) / thisMonth.total}%` }]} />
            </View>
          ) : null}
          <Text style={styles.body}>{s.projectionNote}</Text>
        </View>
        <View style={styles.projectionStats}>
          <Stats
            items={[
              [s.spentSoFar, fmt.money(thisMonth.spent)],
              [s.upcomingCharges, fmt.money(thisMonth.scheduled)],
              [s.estimatedSpending, fmt.money(thisMonth.estimated)],
              [s.nextMonth, fmt.money(nextMonth.total)],
            ]}
            ui={ui}
          />
        </View>
      </View>

      {wide ? (
        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <Text style={styles.cardTitle} role="heading" aria-level={2}>{s.historyChart}</Text>
            {legend}
          </View>
          {chart}
        </View>
      ) : (
        <View style={styles.section}>
          <Text style={styles.sectionTitle} role="heading" aria-level={2}>{s.historyChart}</Text>
          {legend}
          {chart}
        </View>
      )}

      {rows.length > 0 ? (
        <View style={styles.section}>
          <Text style={styles.sectionTitle} role="heading" aria-level={2}>{s.monthlyHistory}</Text>
          {wide ? (
            <Table
              label={s.monthlyHistory}
              minWidth={960}
              columns={[
                { key: 'month', label: s.month, flex: 30 },
                ...categories.map(c => ({ key: c.name, label: s.categories[c.name], flex: 11, num: true })),
                { key: 'change', label: s.change, flex: 10, num: true },
                { key: 'total', label: s.spent, flex: 14, num: true },
              ]}
              rows={rows.map(row => ({
                id: row.month,
                month: (
                  <>
                    <Text style={styles.cellStrong} numberOfLines={1}>{fmt.monthYear(row.month)}</Text>
                    {row.month === current ? <Badge label={s.thisMonth} info ui={ui} /> : null}
                  </>
                ),
                ...Object.fromEntries(
                  categories.map(c => [
                    c.name,
                    <Text style={[styles.cellNum, styles.cellMuted]}>{fmt.money(row.byCategory[c.name] ?? 0)}</Text>,
                  ]),
                ),
                change: <Text style={[styles.cellNum, styles.cellMuted]}>{change(row)}</Text>,
                total: <Text style={styles.cellTotal}>{fmt.money(row.total)}</Text>,
              }))}
              ui={ui}
            />
          ) : (
            <List
              items={rows.map(row => ({
                id: row.month,
                title: fmt.monthYear(row.month),
                meta: row.month === current
                  ? `${s.projected}: ${fmt.money(thisMonth.total)}`
                  : change(row) && `${s.change}: ${change(row)}`,
                value: fmt.money(row.total),
              }))}
              ui={ui}
            />
          )}
        </View>
      ) : null}
    </>
  );
}

export default memo(HistoryView);

function MonthChart({ bars, current, ui: { fmt, styles, wide } }) {
  const max = Math.max(...bars.map(b => b.total));
  const scale = max > 0 ? (wide ? 200 : 120) / max : 0;
  return (
    // Time runs left to right even in RTL layouts.
    <View
      style={styles.ltr}
      role="img"
      accessible
      aria-label={bars.map(b => `${fmt.shortMonth(b.month)} ${fmt.money(b.total)}`).join(', ')}
    >
      <View style={styles.barChart}>
        {bars.map(b => {
          const now = b.month === current;
          const projected = b.scheduled + b.estimated;
          return (
            <View key={b.month} style={styles.barCol}>
              {/* Narrow bars only have room to label the current month. */}
              {wide || now ? (
                <Text style={[styles.barValue, now && styles.barValueHighlight, now && styles.barValueLone]} numberOfLines={1}>
                  {fmt.money(b.total)}
                </Text>
              ) : null}
              {projected > 0 ? (
                <View
                  style={[
                    styles.barProjected,
                    styles.barTop,
                    now && styles.barProjectedHighlight,
                    { height: Math.max(2, projected * scale) },
                  ]}
                />
              ) : null}
              {b.spent > 0 ? (
                <View
                  style={[
                    styles.bar,
                    projected > 0 ? null : styles.barTop,
                    now && styles.dataHighlight,
                    { height: Math.max(2, b.spent * scale) },
                  ]}
                />
              ) : null}
              {b.total > 0 ? null : <View style={styles.barStub} />}
            </View>
          );
        })}
      </View>
      <View style={styles.barLabels}>
        {bars.map(b => (
          <Text key={b.month} style={[styles.barLabel, b.month === current && styles.barLabelCurrent]} numberOfLines={1}>
            {fmt.shortMonth(b.month)}
          </Text>
        ))}
      </View>
    </View>
  );
}
