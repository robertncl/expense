import React from 'react';
import { Pressable, Text, View } from 'react-native';
import { colors } from './theme';
import { HistoryIcon, OverviewIcon, RepeatIcon } from './icons';

export const destinations = [
  { key: 'overview', Icon: OverviewIcon },
  { key: 'history', Icon: HistoryIcon },
  { key: 'subscriptions', Icon: RepeatIcon },
];

export const APP_NAME = 'Expense Tracker';

const Wordmark = ({ styles }) => (
  <View style={styles.wordmark} role="img" aria-label={APP_NAME} accessible>
    <View style={styles.wordmarkMark}>
      <Text style={styles.wordmarkLetter}>{APP_NAME[0]}</Text>
    </View>
    <Text style={styles.wordmarkText} numberOfLines={1}>{APP_NAME}</Text>
  </View>
);

export const Topbar = ({ current, onNavigate, children, ui: { s, styles, wide, insets } }) => (
  <View role="banner" style={[styles.topbar, { minHeight: 56 + insets.top, paddingTop: insets.top }]}>
    <Wordmark styles={styles} />
    {/* Phones carry the destinations in the tab bar. */}
    {wide ? (
      <View role="navigation" style={styles.topbarNav}>
        {destinations.map(({ key }) => {
          const active = key === current;
          return (
            <Pressable
              key={key}
              onPress={() => onNavigate(key)}
              role="link"
              aria-current={active ? 'page' : undefined}
              aria-selected={active}
              style={({ hovered }) => [styles.topbarLink, hovered && styles.topbarLinkHover, active && styles.topbarLinkCurrent]}
            >
              <Text style={[styles.topbarLinkText, active && styles.topbarLinkTextCurrent]} numberOfLines={1}>{s[key]}</Text>
            </Pressable>
          );
        })}
      </View>
    ) : null}
    <View style={styles.topbarActions}>{children}</View>
  </View>
);

export const Tabbar = ({ current, onNavigate, ui: { s, styles, insets } }) => (
  <View role="navigation" style={[styles.tabbar, { paddingBottom: insets.bottom }]}>
    {destinations.map(({ key, Icon }) => {
      const active = key === current;
      return (
        <Pressable
          key={key}
          onPress={() => onNavigate(key)}
          role="link"
          aria-current={active ? 'page' : undefined}
          aria-selected={active}
          style={[styles.tabbarItem, active && styles.tabbarItemCurrent]}
        >
          <Icon color={active ? colors.text : colors.textMuted} />
          <Text style={[styles.tabbarText, active && styles.tabbarTextCurrent]} numberOfLines={1}>{s[key]}</Text>
        </Pressable>
      );
    })}
  </View>
);
