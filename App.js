import React, { useEffect, useMemo, useRef, useState } from 'react';
import { StatusBar } from 'expo-status-bar';
import * as SplashScreen from 'expo-splash-screen';
import { AppState, Platform, ScrollView, Text, View, useWindowDimensions } from 'react-native';
import { SafeAreaProvider, initialWindowMetrics, useSafeAreaInsets } from 'react-native-safe-area-context';
import { useFonts } from 'expo-font';
// Per-weight imports, so only the four weights in use are bundled.
import { Inter_400Regular } from '@expo-google-fonts/inter/400Regular';
import { Inter_500Medium } from '@expo-google-fonts/inter/500Medium';
import { Inter_600SemiBold } from '@expo-google-fonts/inter/600SemiBold';
import { Inter_700Bold } from '@expo-google-fonts/inter/700Bold';
import { languages, languageByCode, strings, detectLanguage, isLanguage, makeFormatters, allowsLetterSpacing } from './i18n';
import { EXPANDED, MEDIUM, colors, makeStyles } from './theme';
import { localToday } from './dates';
import { postCharges } from './subscriptions';
import { loadState, saveState } from './storage';
import OverviewView from './OverviewView';
import HistoryView from './HistoryView';
import SubscriptionsView from './SubscriptionsView';
import ExpenseSheet from './ExpenseSheet';
import SubscriptionSheet from './SubscriptionSheet';
import { Button } from './controls';
import { LanguageSelect } from './fields';
import { Tabbar, Topbar } from './Navigation';

// Keep the splash screen up until saved data has loaded.
SplashScreen.preventAutoHideAsync();

// Fingers need bigger targets than pointers do.
const touch = Platform.OS !== 'web' || !!globalThis.matchMedia?.('(pointer: coarse)').matches;

// One focus ring for every control on the web.
if (Platform.OS === 'web' && typeof document !== 'undefined') {
  const style = document.createElement('style');
  style.textContent = `:focus-visible{outline:2px solid ${colors.selected}!important;outline-offset:2px}`;
  document.head.append(style);
}

const languageOptions = languages.map(l => ({ value: l.code, label: l.name }));

export default function App() {
  return (
    <SafeAreaProvider initialMetrics={initialWindowMetrics}>
      <ExpenseApp />
    </SafeAreaProvider>
  );
}

function ExpenseApp() {
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const wide = width >= MEDIUM;
  const expanded = width >= EXPANDED;
  const [fontsLoaded, fontError] = useFonts({ Inter_400Regular, Inter_500Medium, Inter_600SemiBold, Inter_700Bold });
  // A font that fails to load falls back to the system face rather than blocking the app.
  const fontsSettled = fontsLoaded || !!fontError;
  const [lang, setLang] = useState(detectLanguage);
  // The language the user picked, saved so it survives restarts; null follows the device.
  const [pickedLang, setPickedLang] = useState(null);
  const rtl = !!languageByCode[lang].rtl;
  const s = useMemo(() => ({ ...strings.en, ...strings[lang] }), [lang]);
  const fmt = useMemo(() => makeFormatters(lang), [lang]);
  const styles = useMemo(
    () => makeStyles({ rtl, letterSpacing: allowsLetterSpacing(lang), wide, expanded, touch, fonts: fontsLoaded }),
    [rtl, lang, wide, expanded, fontsLoaded],
  );
  const ui = useMemo(() => ({ s, fmt, styles, wide, insets }), [s, fmt, styles, wide, insets]);

  const [loaded, setLoaded] = useState(false);
  const writable = useRef(false);
  const [today, setToday] = useState(localToday);
  const [tab, setTab] = useState('overview');
  const [expenses, setExpenses] = useState([]);
  const [subscriptions, setSubscriptions] = useState([]);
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

  const pickLanguage = code => { setLang(code); setPickedLang(code); };

  const openExpense = expense => setExpenseSheet({ visible: true, expense });
  const openSubscription = subscription => setSubSheet({ visible: true, subscription });
  // Keep the record while a sheet slides away, so its content doesn't change.
  const closeExpense = () => setExpenseSheet(prev => ({ ...prev, visible: false }));
  const closeSubscription = () => setSubSheet(prev => ({ ...prev, visible: false }));

  const saveExpense = entry => {
    const id = expenseSheet.expense?.id;
    setExpenses(prev =>
      id !== undefined
        ? prev.map(e => (e.id === id ? { ...e, ...entry } : e))
        : [...prev, { id: Date.now().toString(), ...entry }],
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

  if (!loaded || !fontsSettled) return null;

  const onSubscriptionsTab = tab === 'subscriptions';
  const add = {
    variant: 'primary',
    label: onSubscriptionsTab ? s.addSubscription : s.addExpense,
    onPress: () => (onSubscriptionsTab ? openSubscription(null) : openExpense(null)),
    ui,
  };

  return (
    <View style={styles.screen}>
      <Topbar current={tab} onNavigate={setTab} ui={ui}>
        <LanguageSelect label={s.language} options={languageOptions} value={lang} onChange={pickLanguage} ui={ui} />
      </Topbar>

      {/* Keyed by page, so each one opens at its top. */}
      <ScrollView key={tab} style={styles.scroll} contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
        <View style={styles.pageHeader}>
          <View style={{ flexShrink: 1 }}>
            <Text style={styles.pageTitle} role="heading" aria-level={1}>{s[tab]}</Text>
            <Text style={styles.pageDate}>{fmt.longDate(new Date())}</Text>
          </View>
          {wide ? <Button {...add} /> : null}
        </View>

        {tab === 'overview' && <OverviewView expenses={expenses} onEdit={openExpense} ui={ui} />}
        {tab === 'history' && <HistoryView expenses={expenses} subscriptions={subscriptions} today={today} ui={ui} />}
        {onSubscriptionsTab && (
          <SubscriptionsView subscriptions={subscriptions} today={today} onEdit={openSubscription} ui={ui} />
        )}
      </ScrollView>

      {wide ? null : (
        <>
          <View style={styles.footerAction}>
            <Button {...add} size="lg" block />
          </View>
          <Tabbar current={tab} onNavigate={setTab} ui={ui} />
        </>
      )}

      <ExpenseSheet
        {...expenseSheet}
        today={today}
        onSave={saveExpense}
        onDelete={deleteExpense}
        onClose={closeExpense}
        ui={ui}
      />
      <SubscriptionSheet
        {...subSheet}
        today={today}
        onSave={saveSubscription}
        onEnd={endSubscription}
        onDelete={deleteSubscription}
        onClose={closeSubscription}
        ui={ui}
      />

      <StatusBar style="dark" />
    </View>
  );
}
