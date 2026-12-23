import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { StatusBar } from 'expo-status-bar';
import * as SplashScreen from 'expo-splash-screen';
import {
  AppState,
  StyleSheet,
  Text,
  View,
  FlatList,
  Platform,
  ScrollView,
  Modal,
  Pressable,
  useColorScheme,
  useWindowDimensions,
} from 'react-native';
import { useFonts } from 'expo-font';
// Per-weight imports, so only the five weights in use are bundled.
import { Archivo_400Regular } from '@expo-google-fonts/archivo/400Regular';
import { Archivo_500Medium } from '@expo-google-fonts/archivo/500Medium';
import { Archivo_600SemiBold } from '@expo-google-fonts/archivo/600SemiBold';
import { Archivo_700Bold } from '@expo-google-fonts/archivo/700Bold';
import { Archivo_800ExtraBold } from '@expo-google-fonts/archivo/800ExtraBold';
import {
  languages,
  languageByCode,
  strings,
  detectLanguage,
  isLanguage,
  makeFormatters,
  allowsLetterSpacing,
  normalizeDigits,
} from './i18n';
import { themes, makeStyles } from './theme';
import { localToday } from './dates';
import { postCharges } from './subscriptions';
import { loadState, saveState } from './storage';
import { filterExpenses } from './insights';
import OverviewView, { ExpenseRow } from './OverviewView';
import HistoryView from './HistoryView';
import SubscriptionsView from './SubscriptionsView';
import ExpenseSheet from './ExpenseSheet';
import SubscriptionSheet from './SubscriptionSheet';
import { PrimaryButton, SheetHeader } from './controls';
import { CheckIcon, GlobeIcon, PlusIcon } from './icons';

// Keep the splash screen up until saved data has loaded.
SplashScreen.preventAutoHideAsync();

const noFilter = { category: 'All', date: '' };
const noRows = [];
const keyOf = item => item.id;

const tabs = ['overview', 'history', 'subscriptions'];

export default function App() {
  const scheme = useColorScheme();
  const t = themes[scheme === 'dark' ? 'dark' : 'light'];
  const { width } = useWindowDimensions();
  // Wide screens (tablets, desktop web) get the header action and two-column sections.
  const wide = width >= 900;
  const [fontsLoaded, fontError] = useFonts({
    Archivo_400Regular,
    Archivo_500Medium,
    Archivo_600SemiBold,
    Archivo_700Bold,
    Archivo_800ExtraBold,
  });
  // A font that fails to load falls back to the system face rather than blocking the app.
  const fontsSettled = fontsLoaded || !!fontError;
  const [lang, setLang] = useState(detectLanguage);
  // The language the user picked, saved so it survives restarts; null follows the device.
  const [pickedLang, setPickedLang] = useState(null);
  const rtl = !!languageByCode[lang].rtl;
  const s = useMemo(() => ({ ...strings.en, ...strings[lang] }), [lang]);
  const fmt = useMemo(() => makeFormatters(lang), [lang]);
  const styles = useMemo(
    () => makeStyles(t, { rtl, letterSpacing: allowsLetterSpacing(lang), wide, fonts: fontsLoaded }),
    [t, rtl, lang, wide, fontsLoaded],
  );
  const ui = useMemo(() => ({ s, fmt, styles, t, wide }), [s, fmt, styles, t, wide]);

  const [loaded, setLoaded] = useState(false);
  const writable = useRef(false);
  const [today, setToday] = useState(localToday);
  const [tab, setTab] = useState('overview');
  const [langPickerVisible, setLangPickerVisible] = useState(false);
  const [expenses, setExpenses] = useState([]);
  const [subscriptions, setSubscriptions] = useState([]);
  const [filter, setFilter] = useState(noFilter);
  const [expenseSheet, setExpenseSheet] = useState({ visible: false, expense: null });
  const [subSheet, setSubSheet] = useState({ visible: false, subscription: null });

  useEffect(() => {
    loadState().then(({ data, writable: canWrite }) => {
      writable.current = canWrite;
      setExpenses(data.expenses);
      setSubscriptions(data.subscriptions);
      if (isLanguage(data.lang)) {
        setLang(data.lang);
        setPickedLang(data.lang);
      }
      setLoaded(true);
    });
  }, []);

  useEffect(() => {
    if (loaded && fontsSettled) SplashScreen.hideAsync();
  }, [loaded, fontsSettled]);

  useEffect(() => {
    if (!loaded || !writable.current) return;
    saveState({ expenses, subscriptions, lang: pickedLang }).catch(e => console.warn('Could not save data', e));
  }, [loaded, expenses, subscriptions, pickedLang]);

  // On web, match the page around the app to it: language for screen readers, tab title,
  // and colors for scrollbars and overscroll.
  useEffect(() => {
    if (Platform.OS !== 'web') return;
    document.title = s.expenses;
    const { documentElement: root, body } = document;
    root.lang = lang;
    root.style.colorScheme = scheme === 'dark' ? 'dark' : 'light';
    body.style.backgroundColor = t.paper;
  }, [lang, s, scheme, t]);

  // Add subscription charges as they come due.
  useEffect(() => {
    if (!loaded) return;
    const posted = postCharges(subscriptions, expenses, today);
    if (posted) {
      setSubscriptions(posted.subscriptions);
      setExpenses(posted.expenses);
    }
  }, [loaded, subscriptions, expenses, today]);

  // The app can stay open across midnight; pick up the new date when it comes back.
  useEffect(() => {
    const listener = AppState.addEventListener('change', state => {
      if (state === 'active') setToday(localToday());
    });
    return () => listener.remove();
  }, []);

  // Stable callbacks, so opening a sheet doesn't re-render the memoized views behind it.
  const openExpense = useCallback(expense => setExpenseSheet({ visible: true, expense }), []);
  const openSubscription = useCallback(subscription => setSubSheet({ visible: true, subscription }), []);
  // Keep the record while a sheet slides away, so its content doesn't change.
  const closeExpense = () => setExpenseSheet(prev => ({ ...prev, visible: false }));
  const closeSubscription = () => setSubSheet(prev => ({ ...prev, visible: false }));

  const saveExpense = expense => {
    setExpenses(prev =>
      prev.some(e => e.id === expense.id) ? prev.map(e => (e.id === expense.id ? expense : e)) : [...prev, expense],
    );
    closeExpense();
  };
  const deleteExpense = id => {
    setExpenses(prev => prev.filter(e => e.id !== id));
    closeExpense();
  };

  const saveSubscription = sub => {
    setSubscriptions(prev =>
      prev.some(x => x.id === sub.id)
        ? prev.map(x => (x.id === sub.id ? { ...sub, postedThrough: x.postedThrough } : x))
        : [...prev, sub],
    );
    closeSubscription();
  };

  // Ending keeps the charges already added; deleting removes them too.
  const endSubscription = id => {
    setSubscriptions(prev => prev.filter(x => x.id !== id));
    closeSubscription();
  };
  const deleteSubscription = id => {
    setSubscriptions(prev => prev.filter(x => x.id !== id));
    setExpenses(prev => prev.filter(e => e.subscriptionId !== id));
    closeSubscription();
  };

  const onOverview = tab === 'overview';
  const onSubscriptionsTab = tab === 'subscriptions';
  const addLabel = onSubscriptionsTab ? s.addSubscription : s.addExpense;
  const onAdd = useCallback(
    () => (onSubscriptionsTab ? openSubscription(null) : openExpense(null)),
    [onSubscriptionsTab, openSubscription, openExpense],
  );

  const rows = useMemo(
    () => filterExpenses(expenses, filter.category, normalizeDigits(filter.date)),
    [expenses, filter],
  );
  const renderRow = useCallback(({ item }) => <ExpenseRow item={item} onEdit={openExpense} ui={ui} />, [openExpense, ui]);

  const header = useMemo(() => (
    <>
      <View style={styles.header}>
        <View style={styles.headerTitleBox}>
          {wide ? <Text style={styles.title} accessibilityRole="header">{s.expenses}</Text> : null}
          <Text style={styles.eyebrow}>{fmt.longDate(new Date())}</Text>
          {wide ? null : <Text style={styles.title} accessibilityRole="header">{s.expenses}</Text>}
        </View>
        <View style={styles.headerActions}>
          <Pressable
            onPress={() => setLangPickerVisible(true)}
            style={styles.langBtn}
            hitSlop={8}
            accessibilityRole="button"
            accessibilityLabel={`${s.language}: ${languageByCode[lang].name}`}
          >
            <GlobeIcon color={t.ink} />
            <Text style={styles.langBtnText}>{wide ? languageByCode[lang].name : lang.toUpperCase()}</Text>
          </Pressable>
          {wide ? (
            <PrimaryButton
              label={addLabel}
              onPress={onAdd}
              icon={<PlusIcon color={t.onBlue} />}
              style={styles.primaryBtnHeader}
              ui={ui}
            />
          ) : null}
        </View>
      </View>

      <View style={styles.tabs} accessibilityRole="tablist">
        {tabs.map(key => {
          const active = tab === key;
          return (
            <Pressable
              key={key}
              onPress={() => {
                if (active) return;
                setTab(key);
                setFilter(noFilter);
              }}
              style={[styles.tab, active && styles.tabActive]}
              accessibilityRole="tab"
              accessibilityState={{ selected: active }}
            >
              <Text style={[styles.tabText, active && styles.tabTextActive]} numberOfLines={1}>
                {s[key]}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </>
  ), [ui, lang, tab, today, addLabel, onAdd]);

  if (!loaded || !fontsSettled) return null;

  return (
    <View style={styles.screen}>
      <View style={styles.topBar} />
      {/* One list for every tab, so the header keeps keyboard focus when the tab changes. Only
          the expense rows near the screen are mounted. */}
      <FlatList
        data={onOverview ? rows : noRows}
        keyExtractor={keyOf}
        renderItem={renderRow}
        ListHeaderComponent={
          <>
            {header}
            {onOverview && (
              <OverviewView expenses={expenses} filter={filter} onFilter={setFilter} hasRows={rows.length > 0} ui={ui} />
            )}
            {tab === 'history' && (
              <HistoryView expenses={expenses} subscriptions={subscriptions} today={today} ui={ui} />
            )}
            {onSubscriptionsTab && (
              <SubscriptionsView subscriptions={subscriptions} today={today} onEdit={openSubscription} ui={ui} />
            )}
          </>
        }
        ListEmptyComponent={
          onOverview ? (
            <View style={styles.emptyState}>
              <Text style={styles.emptyTitle}>{s.noExpenses}</Text>
              <Text style={styles.emptyText}>{s.tapToAdd}</Text>
            </View>
          ) : null
        }
        contentContainerStyle={styles.container}
        keyboardShouldPersistTaps="handled"
        initialNumToRender={12}
        windowSize={11}
      />

      {wide ? null : (
        <View style={styles.bottomBar}>
          <PrimaryButton label={addLabel} onPress={onAdd} icon={<PlusIcon color={t.onBlue} />} ui={ui} />
        </View>
      )}

      <ExpenseSheet
        visible={expenseSheet.visible}
        expense={expenseSheet.expense}
        today={today}
        onSave={saveExpense}
        onDelete={deleteExpense}
        onClose={closeExpense}
        ui={ui}
      />

      <SubscriptionSheet
        visible={subSheet.visible}
        subscription={subSheet.subscription}
        today={today}
        onSave={saveSubscription}
        onEnd={endSubscription}
        onDelete={deleteSubscription}
        onClose={closeSubscription}
        ui={ui}
      />

      <Modal
        visible={langPickerVisible}
        animationType="slide"
        transparent
        onRequestClose={() => setLangPickerVisible(false)}
      >
        <View style={styles.modalBg}>
          <Pressable
            style={StyleSheet.absoluteFill}
            onPress={() => setLangPickerVisible(false)}
            accessibilityLabel={s.cancel}
          />
          <View style={styles.sheet}>
            <SheetHeader title={s.language} onClose={() => setLangPickerVisible(false)} ui={ui} />
            <ScrollView style={styles.langList}>
              {languages.map(l => {
                const active = l.code === lang;
                return (
                  <Pressable
                    key={l.code}
                    onPress={() => { setLang(l.code); setPickedLang(l.code); setLangPickerVisible(false); }}
                    style={[styles.langRow, active && styles.langRowActive]}
                    accessibilityRole="radio"
                    accessibilityState={{ checked: active }}
                  >
                    <Text style={[styles.langName, active && styles.langNameActive]}>{l.name}</Text>
                    {active ? <CheckIcon color={t.blue} /> : null}
                  </Pressable>
                );
              })}
            </ScrollView>
          </View>
        </View>
      </Modal>

      <StatusBar style={scheme === 'dark' ? 'light' : 'dark'} />
    </View>
  );
}
