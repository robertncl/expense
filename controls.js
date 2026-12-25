import React from 'react';
import { KeyboardAvoidingView, Modal, Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { colors } from './theme';
import { InfoIcon } from './icons';

// Native shrinks a long figure to fit its line; the web can't, so there it wraps, never cut off.
export const figure = Platform.OS === 'web' ? {} : { adjustsFontSizeToFit: true, numberOfLines: 1 };

const cap = str => str[0].toUpperCase() + str.slice(1);

// variant: primary (ink, one per view), secondary, ghost, or danger (confirmed deletes only).
export const Button = ({ label, onPress, variant = 'secondary', size, block, disabled, style, accessibilityLabel, ui: { styles } }) => {
  const look = `btn${cap(variant)}`;
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      role="button"
      aria-disabled={!!disabled}
      aria-label={accessibilityLabel}
      style={({ pressed, hovered }) => [
        styles.btn,
        size && styles[`btn${cap(size)}`],
        block && styles.btnBlock,
        styles[look],
        hovered && styles[`${look}Hover`],
        pressed && styles[`${look}Pressed`],
        disabled && styles.btnDisabled,
        style,
      ]}
    >
      <Text
        numberOfLines={1}
        style={[
          styles.btnText,
          size && styles[`btnText${cap(size)}`],
          (variant === 'primary' || variant === 'danger') && styles.btnTextOn,
          variant === 'ghost' && styles.btnTextGhost,
          disabled && styles.btnTextDisabled,
        ]}
      >
        {label}
      </Text>
    </Pressable>
  );
};

export const Badge = ({ label, info, ui: { styles } }) => (
  <View style={[styles.badge, info && styles.badgeInfo]}>
    {info ? <InfoIcon size={12} strokeWidth={2.25} color={colors.infoText} /> : null}
    <Text style={[styles.badgeText, info && styles.badgeTextInfo]} numberOfLines={1}>{label}</Text>
  </View>
);

export const Metric = ({ label, value, ui: { styles } }) => (
  <View style={[styles.card, styles.cardMetric]}>
    <Text style={styles.body}>{label}</Text>
    <Text style={styles.metric} {...figure}>{value}</Text>
  </View>
);

// Labels and values on hairline rows: [[label, value], …].
export const Stats = ({ items, ui: { styles } }) => (
  <View>
    {items.map(([label, value], i) => (
      <View key={label} style={[styles.statRow, i === items.length - 1 && styles.statRowLast]}>
        <Text style={styles.statLabel}>{label}</Text>
        <Text style={styles.statValue}>{value}</Text>
      </View>
    ))}
  </View>
);

// A page's figures: a card each from medium up, one card with rows on phones.
export const Figures = ({ items, ui }) => {
  const { styles, wide } = ui;
  if (wide) {
    return (
      <View style={styles.cardRow}>
        {items.map(([label, value]) => <Metric key={label} label={label} value={value} ui={ui} />)}
      </View>
    );
  }
  const [[label, value], ...rest] = items;
  return (
    <View style={styles.card}>
      <Text style={styles.body}>{label}</Text>
      <Text style={styles.metricLarge} {...figure}>{value}</Text>
      <Stats items={rest} ui={ui} />
    </View>
  );
};

// columns: { key, label, flex, num, hiddenLabel }; rows: { id, <key>: node }.
export const Table = ({ label, columns, rows, minWidth, ui: { styles } }) => {
  const table = (
    <View role="table" aria-label={label} style={minWidth ? { minWidth, flexGrow: 1 } : undefined}>
      <View role="row" style={styles.tableHead}>
        {columns.map(col => (
          <View
            key={col.key}
            role="columnheader"
            aria-label={col.hiddenLabel}
            style={[styles.tableHeadCell, { flex: col.flex }, col.num && styles.tableNum]}
          >
            {col.label ? <Text style={styles.tableHeadText} numberOfLines={1}>{col.label}</Text> : null}
          </View>
        ))}
      </View>
      {rows.map(row => (
        <TableRow key={row.id} columns={columns} row={row} role="row" cellRole="cell" styles={styles} />
      ))}
    </View>
  );
  return minWidth ? (
    <ScrollView horizontal contentContainerStyle={{ flexGrow: 1 }}>{table}</ScrollView>
  ) : table;
};

const Hoverable = ({ style, hoverStyle, ...props }) => {
  const [hovered, setHovered] = React.useState(false);
  return (
    <View
      {...props}
      onPointerEnter={() => setHovered(true)}
      onPointerLeave={() => setHovered(false)}
      style={[style, hovered && hoverStyle]}
    />
  );
};

// One table row; without roles when it is drawn outside its table.
export const TableRow = ({ columns, row, role, cellRole, styles }) => (
  <Hoverable role={role} style={styles.tableRow} hoverStyle={styles.tableRowHover}>
    {columns.map(col => (
      <View key={col.key} role={cellRole} style={[styles.tableCell, { flex: col.flex }, col.num && styles.tableNum]}>
        {row[col.key]}
      </View>
    ))}
  </Hoverable>
);

// The phone form of a table. items: { id, title, meta, value, onPress }. `open` leaves the
// bottom edge off for rows that carry on below it.
export const List = ({ items, open, ui: { styles } }) => (
  <View style={[styles.list, open && styles.listOpen]}>
    {items.map((item, i) => (
      <ListRow key={item.id} item={item} style={!open && i === items.length - 1 && styles.listRowLast} styles={styles} />
    ))}
  </View>
);

export const ListRow = ({ item, style, styles }) => {
  const content = (
    <>
      <View style={styles.listBody}>
        <Text style={styles.listTitle} numberOfLines={1}>{item.title}</Text>
        {item.meta ? <Text style={styles.listMeta} numberOfLines={1}>{item.meta}</Text> : null}
      </View>
      <Text style={styles.listValue}>{item.value}</Text>
    </>
  );
  return item.onPress ? (
    <Pressable
      onPress={item.onPress}
      role="button"
      style={({ pressed, hovered }) => [styles.listRow, style, (pressed || hovered) && styles.tableRowHover]}
    >
      {content}
    </Pressable>
  ) : (
    <View style={[styles.listRow, style]}>{content}</View>
  );
};

export const Empty = ({ title, text, children, ui: { styles } }) => (
  <View style={styles.empty}>
    <Text style={styles.emptyTitle}>{title}</Text>
    {text ? <Text style={styles.emptyText}>{text}</Text> : null}
    {children}
  </View>
);

// actions: [{ label, onPress, variant, disabled }], safe action first. `confirm` keeps a tap
// outside from dismissing a delete confirmation.
export const Sheet = ({ visible, title, onClose, actions, confirm, children, ui }) => {
  const { styles, wide, insets } = ui;
  return (
    <Modal visible={visible} animationType={wide ? 'fade' : 'slide'} transparent onRequestClose={onClose} aria-label={title}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={styles.scrim}>
        <Pressable
          style={StyleSheet.absoluteFill}
          onPress={confirm ? undefined : onClose}
          tabIndex={-1}
          aria-hidden
          accessible={false}
        />
        <View style={styles.sheet}>
          {wide ? null : <View style={styles.sheetHandle} />}
          <Text style={styles.sheetTitle} role="heading" aria-level={2}>{title}</Text>
          <ScrollView style={styles.sheetScroll} contentContainerStyle={styles.sheetBody} keyboardShouldPersistTaps="handled">
            {children}
          </ScrollView>
          {actions ? (
            <View style={[styles.sheetFooter, !wide && { paddingBottom: 16 + insets.bottom }]}>
              {actions.map(a => (
                <Button key={a.label} {...a} size={wide ? undefined : 'lg'} block={!wide} ui={ui} />
              ))}
            </View>
          ) : null}
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
};
