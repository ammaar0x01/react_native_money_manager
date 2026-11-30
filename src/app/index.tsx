import React, { useEffect, useRef, useState } from 'react';
import {
  Animated,
  StyleSheet,
  Text,
  View,
  ScrollView,
  Pressable,
  Image,
  useWindowDimensions,
  Platform,
  StyleProp,
  ViewStyle,
  Linking,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { router, useLocalSearchParams, Redirect } from 'expo-router';

import { openBrowserAsync, WebBrowserPresentationStyle } from 'expo-web-browser';
import Head from 'expo-router/head';
// ====================================================


const HERO_IMAGE = require('@/images/hero.jpg');
// Replace with your dedicated background image asset (e.g. require('@/images/hero-bg.jpg'))
const HERO_BG_IMAGE = require('@/images/hero.jpg');

const CHATBOT_PROMPT = `You are a data transformation assistant for "Money Manager", an offline-first React Native expense tracking app.

Your task is to convert the attached spreadsheet data (e.g., Excel/XLSX/CSV) or raw text into a valid JSON backup file that matches the exact schema and keys of the app's official JSON format.

### Rules & Constraints:
1. DO NOT add any extra root keys or custom fields to individual expense objects. Every expense entry must only use these exact keys:
  - "id": number (starting at 1, and ascending)
  - "title": string (the description of the expense)
  - "amount": number (numeric value, formatted to 2 decimal places where appropriate)
  - "category": string (must be one of: "Food", "Transport", "Bills", "Shopping", "Entertainment", "Health")
  - "date": string in strict "YYYY-MM-DD" format

2. The final JSON output structure must follow this exact top-level wrapper:
{
  "app": "Money Manager",
  "version": "2.0",
  "exportDate": "[Current ISO Timestamp]",
  "data": {
    "expenses": [ ...array of formatted expense objects... ],
    "notes": [ ... ],
    "monthlyBudget": 1500,
    "profile": { ... }
  }
}

3. If categories are missing or unspecified in the source file, infer the most logical category from the transaction description using the allowed categories list ("Food", "Transport", "Bills", "Shopping", "Entertainment", "Health").
4. Output ONLY valid JSON code inside a code block without any conversational filler or markdown explanations outside the code block.`;

const DOWNLOAD_URL =
  'https://github.com/ammaar0x01/react_native_money_manager/releases/tag/release-v1-0-0';

const GITHUB_URL = 'https://github.com/ammaar0x01';

type HoverPressableProps = {
  onPress?: () => void;
  style?: StyleProp<ViewStyle>;
  hoverStyle?: StyleProp<ViewStyle>;
  pressedStyle?: StyleProp<ViewStyle>;
  children: React.ReactNode;
  accessibilityLabel?: string;
};

function HoverPressable({
  onPress,
  style,
  hoverStyle,
  pressedStyle,
  children,
  accessibilityLabel,
}: HoverPressableProps) {
  const [hovered, setHovered] = useState(false);

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      onPress={onPress}
      onHoverIn={() => setHovered(true)}
      onHoverOut={() => setHovered(false)}
      style={({ pressed }) => [
        style,
        hovered && hoverStyle,
        pressed && pressedStyle,
      ]}
    >
      {children}
    </Pressable>
  );
}

function LandingScreen() {
  const scrollViewRef = useRef<ScrollView>(null);
  const scrollY = useRef(new Animated.Value(0)).current;
  const params = useLocalSearchParams();
  const [importSectionY, setImportSectionY] = useState(0);

  // Listen for query params when navigating to this page
  useEffect(() => {
    if (params.scrollTo === 'import' && importSectionY > 0) {
      setTimeout(() => {
        scrollViewRef.current?.scrollTo({ y: importSectionY, animated: true });
      }, 150);
    }
  }, [params.scrollTo, importSectionY]);

  const { width, height } = useWindowDimensions();
  const isWeb = Platform.OS === 'web';
  const isDesktop = width >= 768;
  const [copiedPrompt, setCopiedPrompt] = useState(false);

  // Hero 100vw x 100vh dimensions & parallax interpolations
  const heroWidth = isWeb ? ('100vw' as any) : width;
  const heroHeight = isWeb ? ('100vh' as any) : height;

  const bgTranslateY = scrollY.interpolate({
    inputRange: [0, height],
    outputRange: [0, height * 0.35],
    extrapolate: 'clamp',
  });

  const bgScale = scrollY.interpolate({
    inputRange: [-height, 0, height],
    outputRange: [1.15, 1.06, 1.12],
    extrapolate: 'clamp',
  });

  const foregroundTranslateY = scrollY.interpolate({
    inputRange: [0, height],
    outputRange: [0, -height * 0.08],
    extrapolate: 'clamp',
  });

  const handleCopyPrompt = () => {
    if (Platform.OS === 'web' && typeof navigator !== 'undefined' && navigator.clipboard) {
      navigator.clipboard.writeText(CHATBOT_PROMPT);
    }
    setCopiedPrompt(true);
    setTimeout(() => setCopiedPrompt(false), 2500);
  };

  const openDownload = async () => {
    if (Platform.OS === 'web') {
      if (typeof window !== 'undefined') {
        window.open(DOWNLOAD_URL, '_blank', 'noopener,noreferrer');
      }
      return;
    }

    await openBrowserAsync(DOWNLOAD_URL, {
      presentationStyle: WebBrowserPresentationStyle.AUTOMATIC,
    });
  };

  return (
    <>
      <Head>
        <title>Money Manager</title>
      </Head>

      <View style={styles.container}>
        {/* Sticky landing page navbar */}
        <View style={[styles.navbar, { paddingHorizontal: isDesktop ? 60 : 20 }]}>
          <View style={styles.brandContainer}>
            <View>
              <Text style={styles.brandText}>Money Manager</Text>
              <Text style={styles.brandSubText}>Expense tracker</Text>
            </View>
          </View>

          <HoverPressable
            style={styles.navLaunchButton}
            hoverStyle={styles.navLaunchButtonHover}
            pressedStyle={styles.navLaunchButtonPressed}
            accessibilityLabel="Open the Money Manager app"
            onPress={() => router.replace('/app' as any)}
          >
            <Text style={styles.navLaunchButtonText}>Go to App</Text>
            <Ionicons name="arrow-forward" size={16} color="#FFFFFF" style={{ marginLeft: 6 }} />
          </HoverPressable>
        </View>

        <Animated.ScrollView
          ref={scrollViewRef as any}
          style={styles.scrollView}
          contentContainerStyle={styles.scrollContent}
          scrollEventThrottle={16}
          onScroll={Animated.event(
            [{ nativeEvent: { contentOffset: { y: scrollY } } }],
            { useNativeDriver: !isWeb }
          )}
        >
          {/* Full-Viewport Parallax Hero Section (100vw x 100vh) */}
          <View
            style={[
              heroStyles.heroSection,
              {
                width: heroWidth,
                height: heroHeight,
                paddingHorizontal: isDesktop ? 64 : 20,
              },
            ]}
          >
            {/* Parallax Background Image */}
            <Animated.View
              pointerEvents="none"
              style={[
                StyleSheet.absoluteFill,
                {
                  transform: [{ translateY: bgTranslateY }, { scale: bgScale }],
                },
              ]}
            >
              <Image
                source={HERO_BG_IMAGE}
                style={heroStyles.bgImage}
                resizeMode="cover"
              />
            </Animated.View>

            {/* Dark Scrim Overlay for Contrast */}
            <View pointerEvents="none" style={heroStyles.bgOverlay} />

            {/* Foreground Content */}
            <Animated.View
              style={[
                heroStyles.heroInner,
                isDesktop && heroStyles.heroInnerDesktop,
                { transform: [{ translateY: foregroundTranslateY }] },
              ]}
            >
              {/* Left Text Column */}
              <View
                style={[
                  heroStyles.heroContent,
                  isDesktop && heroStyles.heroContentDesktop,
                ]}
              >
                {/* <View style={heroStyles.badge}>
                  <Ionicons name="shield-checkmark-outline" size={14} color="#95f376" />
                  <Text style={heroStyles.badgeText}>100% On-Device Privacy</Text>
                </View> */}

                <Text
                  style={[
                    heroStyles.heroTitle,
                    { fontSize: isDesktop ? 52 : 34, lineHeight: isDesktop ? 58 : 40 },
                  ]}
                >
                  Know where your money goes
                  {'\n'}
                  <Text style={heroStyles.heroTitleHighlight}>
                    Every month. All the time.
                  </Text>
                </Text>

                <Text style={heroStyles.heroDescription}>
                  Log daily expenses, set monthly budgets, and browse a full year of
                  spending history. Money Manager keeps your finances organized — with
                  everything stored privately on your device.
                </Text>

                <View style={heroStyles.heroButtonsRow}>
                  <HoverPressable
                    style={heroStyles.primaryButton}
                    hoverStyle={heroStyles.primaryButtonHover}
                    pressedStyle={heroStyles.primaryButtonPressed}
                    accessibilityLabel="Import your expense data"
                    onPress={() => router.replace('/app/settings' as any)}
                  >
                    <Text style={heroStyles.primaryButtonText}>Import Data</Text>
                    <Ionicons
                      name="arrow-forward"
                      size={17}
                      color="#0b1409"
                      style={{ marginLeft: 8 }}
                    />
                  </HoverPressable>

                  <HoverPressable
                    style={heroStyles.secondaryButton}
                    hoverStyle={heroStyles.secondaryButtonHover}
                    pressedStyle={heroStyles.secondaryButtonPressed}
                    accessibilityLabel="Open the monthly report"
                    onPress={() => router.replace('/app' as any)}
                  >
                    <Ionicons
                      name="pie-chart-outline"
                      size={17}
                      color="#FFFFFF"
                      style={{ marginRight: 8 }}
                    />
                    <Text style={heroStyles.secondaryButtonText}>Summary</Text>
                  </HoverPressable>

                  <HoverPressable
                    style={heroStyles.secondaryButton}
                    hoverStyle={heroStyles.secondaryButtonHover}
                    pressedStyle={heroStyles.secondaryButtonPressed}
                    accessibilityLabel="Download the Android app"
                    onPress={openDownload}
                  >
                    <Ionicons
                      name="download-outline"
                      size={17}
                      color="#95f376"
                      style={{ marginRight: 8 }}
                    />
                    <Text style={heroStyles.secondaryButtonText}>Android App</Text>
                  </HoverPressable>
                </View>

                {/* <View style={heroStyles.heroTrustRow}>
                  <View style={heroStyles.heroTrustItem}>
                    <Ionicons name="checkmark-circle" size={16} color="#95f376" />
                    <Text style={heroStyles.heroTrustText}>No account needed</Text>
                  </View>
                  <View style={heroStyles.heroTrustItem}>
                    <Ionicons name="checkmark-circle" size={16} color="#95f376" />
                    <Text style={heroStyles.heroTrustText}>Works offline</Text>
                  </View>
                </View>
                 */}
              </View>

              {/* Right Showcase Image Card */}
              {/* <View
                style={[
                  heroStyles.heroImageContainer,
                  isDesktop && heroStyles.heroImageContainerDesktop,
                ]}
              >
                <View style={heroStyles.imageFrame}>
                  <Image
                    source={HERO_IMAGE}
                    style={heroStyles.heroImage}
                    resizeMode="cover"
                  />
                </View>
              </View> */}
           
            </Animated.View>
          </View>

          {/* Features Grid Section */}
          <View style={[styles.featuresSection, { paddingHorizontal: isDesktop ? 60 : 20 }]}>
            <Text style={styles.sectionCategory}>BUILT FOR BETTER SPENDING</Text>
            <Text style={styles.sectionTitle}>Everything you need to stay on budget</Text>

            <View style={[styles.featuresGrid, isDesktop && styles.featuresGridDesktop]}>
              {/* Feature 1 */}
              <View style={styles.featureCard}>
                <Text style={styles.featureCardTitle}>Monthly budgets</Text>
                <Text style={styles.featureCardDesc}>
                  Set a spending limit for the month, then watch the progress bar show exactly
                  how much is left — or how far over budget you are.
                </Text>
              </View>

              {/* Feature 2 */}
              <View style={styles.featureCard}>
                <Text style={styles.featureCardTitle}>Expense History</Text>
                <Text style={styles.featureCardDesc}>
                  Switch between this month and expenses from all previous months. Compare totals,
                  spot trends, and review past purchases month by month.
                </Text>
              </View>

              {/* Feature 3 */}
              <View style={styles.featureCard}>
                <Text style={styles.featureCardTitle}>Private by design</Text>
                <Text style={styles.featureCardDesc}>
                  Your expenses, budgets, and profile stay saved locally on your device.
                  No sign-up, no cloud sync, and no fuss.
                </Text>
              </View>
            </View>
          </View>

          {/* SECTION: How to Convert & Import Expenses via JSON */}
          <View
            onLayout={(event) => {
              setImportSectionY(event.nativeEvent.layout.y);
            }}
            style={[styles.importSection, { paddingHorizontal: isDesktop ? 60 : 20 }]}
          >
            <Text style={styles.sectionCategory}>SEAMLESS MIGRATION</Text>
            <Text style={styles.sectionTitle}>How to convert and import your expenses</Text>
            <Text style={styles.importSubtitle}>
              Have historical financial data in a spreadsheet, CSV, or another app? You can
              effortlessly load your past records into Money Manager by formatting them into a
              standard JSON backup file.
            </Text>

            <View style={[styles.importStepsGrid, isDesktop && styles.importStepsGridDesktop]}>
              {/* Step 1 */}
              <View style={styles.importCard}>
                <View style={styles.importStepBadge}>
                  <Text style={styles.importStepBadgeText}>01</Text>
                </View>
                <Text style={styles.importCardTitle}>Structure your data</Text>
                <Text style={styles.importCardDesc}>
                  Organize each transaction with the required keys:{' '}
                  <Text style={styles.codeText}>id</Text>,{' '}
                  <Text style={styles.codeText}>title</Text>,{' '}
                  <Text style={styles.codeText}>amount</Text> (number),{' '}
                  <Text style={styles.codeText}>category</Text>, and{' '}
                  <Text style={styles.codeText}>date</Text> (in{' '}
                  <Text style={styles.codeText}>YYYY-MM-DD</Text> format).
                </Text>
              </View>

              {/* Step 2 */}
              <View style={styles.importCard}>
                <View style={styles.importStepBadge}>
                  <Text style={styles.importStepBadgeText}>02</Text>
                </View>
                <Text style={styles.importCardTitle}>Wrap in JSON format</Text>
                <Text style={styles.importCardDesc}>
                  Nest your array of expenses inside a{' '}
                  <Text style={styles.codeText}>data.expenses</Text> property along with app
                  metadata (<Text style={styles.codeText}>"app": "Money Manager"</Text>) for full
                  parser compatibility.
                </Text>
              </View>

              {/* Step 3 */}
              <View style={styles.importCard}>
                <View style={styles.importStepBadge}>
                  <Text style={styles.importStepBadgeText}>03</Text>
                </View>
                <Text style={styles.importCardTitle}>Import into the app</Text>
                <Text style={styles.importCardDesc}>
                  Save your file as a <Text style={styles.codeText}>.json</Text> file and use the
                  app's backup or import option in settings to upload it. Your complete history
                  will populate instantly!
                </Text>
              </View>
            </View>

            {/* Code Example Box */}
            <View style={styles.codeBoxContainer}>
              <View style={styles.codeBoxHeader}>
                <Ionicons name="code-slash" size={16} color="#95F376" />
                <Text style={styles.codeBoxHeaderText}>Example JSON Backup Schema</Text>
              </View>
              <Text style={styles.codeBoxContent}>{`{
  "app": "Money Manager",
  "version": "2.0",
  "data": {
    "expenses": [
      {
        "id": 1,
        "title": "Groceries",
        "amount": 650.00,
        "category": "Food",
        "date": "2026-10-31"
      },
      {
        "id": 2,
        "title": "Haircut",
        "amount": 100.00,
        "category": "Shopping",
        "date": "2026-10-31"
      }
    ],
    "monthlyBudget": 1500
  }
}`}</Text>
            </View>

            {/* Chatbot Conversion Prompt with Copy Button */}
            <View style={styles.promptContainer}>
              <View style={styles.promptHeader}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                  <Text style={styles.promptHeaderTitle}>AI Chatbot Conversion Prompt</Text>
                </View>
              </View>

              <HoverPressable
                style={[styles.copyButton, copiedPrompt && styles.copyButtonActive]}
                hoverStyle={copiedPrompt ? undefined : styles.copyButtonHover}
                pressedStyle={styles.copyButtonPressed}
                accessibilityLabel="Copy the AI conversion prompt"
                onPress={handleCopyPrompt}
              >
                <Ionicons
                  name={copiedPrompt ? 'checkmark' : 'copy-outline'}
                  size={14}
                  color={copiedPrompt ? '#FFFFFF' : '#111827'}
                />
                <Text style={[styles.copyButtonText, copiedPrompt && styles.copyButtonTextActive]}>
                  {copiedPrompt ? 'Copied!' : 'Copy Prompt'}
                </Text>
              </HoverPressable>

              <Text style={styles.promptSubtitle}>
                Copy and paste this prompt into ChatGPT, Claude, or Gemini along with your Excel /
                CSV file to instantly convert your spreadsheets into valid app JSON format.
              </Text>

              <View style={styles.promptCodeBox}>
                <Text style={styles.promptCodeText}>{CHATBOT_PROMPT}</Text>
              </View>
            </View>
          </View>

          {/* Footer */}
          <View style={styles.footer}>
            <Text style={styles.footerText}>© 2026 Notes Workspace</Text>
            <Text style={styles.footerText}>Built with React Native & Expo</Text>

            <HoverPressable
              style={styles.githubLink}
              hoverStyle={styles.githubLinkHover}
              pressedStyle={styles.githubLinkPressed}
              accessibilityLabel="View source code on GitHub"
              onPress={() => Linking.openURL(GITHUB_URL)}
            >
              <Ionicons name="logo-github" size={40} color="#000000" />
            </HoverPressable>
          </View>
        </Animated.ScrollView>
      </View>
    </>
  );
}

export default function IndexRoute() {
  const { scrollTo, view } = useLocalSearchParams<{
    scrollTo?: string;
    view?: string;
  }>();

  const allowLandingOnNative = Boolean(scrollTo) || view === 'landing';

  if (Platform.OS !== 'web' && !allowLandingOnNative) {
    return <Redirect href="/app" />;
  }

  return <LandingScreen />;
}
// ========================================================

const heroStyles = StyleSheet.create({
  heroSection: {
    position: 'relative',
    overflow: 'hidden',
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#050807',
  },
  bgImage: {
    width: '100%',
    height: '100%',
  },
  bgOverlay: {
    ...StyleSheet.absoluteFill,
    // backgroundColor: 'rgba(5, 8, 7, 0.74)',
    backgroundColor: 'rgba(0, 0, 0, 0.78)',

  },
  heroInner: {
    width: '100%',
    maxWidth: 1280,
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 28,
    zIndex: 2,
  },
  heroInnerDesktop: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 48,
  },
  heroContent: {
    width: '100%',
    alignItems: 'flex-start',
  },
  heroContentDesktop: {
    flex: 1.15,
  },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
    backgroundColor: 'rgba(149, 243, 118, 0.12)',
    borderWidth: 1,
    borderColor: 'rgba(149, 243, 118, 0.3)',
    marginBottom: 18,
  },
  badgeText: {
    color: '#95f376',
    fontSize: 12,
    fontWeight: '600',
    letterSpacing: 0.3,
  },
  heroTitle: {
    color: '#FFFFFF',
    fontWeight: '800',
    letterSpacing: -0.8,
    marginBottom: 16,
  },
  heroTitleHighlight: {
    color: '#95f376',
  },
  heroDescription: {
    color: 'rgba(255, 255, 255, 0.82)',
    fontSize: 16,
    lineHeight: 25,
    maxWidth: 560,
    marginBottom: 28,
  },
  heroButtonsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: 12,
    marginBottom: 24,
  },
  primaryButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#95f376',
    paddingHorizontal: 22,
    paddingVertical: 13,
    borderRadius: 12,
  },
  primaryButtonHover: {
    backgroundColor: '#aaf88e',
  },
  primaryButtonPressed: {
    transform: [{ scale: 0.98 }],
  },
  primaryButtonText: {
    color: '#0b1409',
    fontWeight: '700',
    fontSize: 15,
  },
  secondaryButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    // backgroundColor: 'rgba(255, 255, 255, 0.08)',
    // borderWidth: 1,
    // borderColor: 'rgba(255, 255, 255, 0.18)',
   
     backgroundColor: 'rgba(149, 243, 118, 0.12)',
    borderWidth: 1,
    borderColor: 'rgba(149, 243, 118, 0.3)',
   
    paddingHorizontal: 18,
    paddingVertical: 13,
    borderRadius: 12,
  },
  secondaryButtonHover: {
    backgroundColor: 'rgba(255, 255, 255, 0.15)',
    borderColor: 'rgba(255, 255, 255, 0.32)',
  },
  secondaryButtonPressed: {
    transform: [{ scale: 0.98 }],
  },
  secondaryButtonText: {
    color: '#FFFFFF',
    fontWeight: '600',
    fontSize: 15,
  },
  heroTrustRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: 18,
  },
  heroTrustItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  heroTrustText: {
    color: 'rgba(255, 255, 255, 0.72)',
    fontSize: 13,
    fontWeight: '500',
  },
  heroImageContainer: {
    width: '100%',
    alignItems: 'center',
  },
  heroImageContainerDesktop: {
    flex: 0.9,
  },
  imageFrame: {
    width: '100%',
    maxWidth: 480,
    aspectRatio: 4 / 3,
    borderRadius: 20,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.14)',
    backgroundColor: 'rgba(255, 255, 255, 0.04)',
  },
  heroImage: {
    width: '100%',
    height: '100%',
  },
});

const styles = StyleSheet.create({
  // newer -----
githubLink: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 4,
    marginTop: 10, 
  },
  githubLinkHover: {
    opacity: 0.8,
  },
  githubLinkPressed: {
    opacity: 0.6,
  },
  // githubLinkText: {
  //   color: '#000000',
  //   fontSize: 14,
  //   fontWeight: '600',
  // },

  // -------------

  
  // --- MAIN
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
  },

  // --- NAVBAR (sticky)
  navbar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 16,
    backgroundColor: '#b4ff9b',
    zIndex: 10,
    shadowColor: '#0B1F16',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.1,
    shadowRadius: 10,
    elevation: 5,
  },
  brandContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  brandText: {
    fontSize: 19,
    fontWeight: '800',
    color: '#111827',
  },
  brandSubText: {
    fontSize: 11,
    fontWeight: '600',
    color: '#6B7280',
    letterSpacing: 0.4,
    textTransform: 'uppercase',
    marginTop: 1,
  },
  navLaunchButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#111827',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 10,
  },
  navLaunchButtonHover: {
    backgroundColor: '#0b4900',
  },
  navLaunchButtonPressed: {
    backgroundColor: '#15803D',
    transform: [{ scale: 0.98 }],
  },
  navLaunchButtonText: {
    color: '#FFFFFF',
    fontWeight: '600',
    fontSize: 14,
  },

  // --- HERO
  heroSection: {
    paddingVertical: 50,
    flexDirection: 'column',
    minHeight: 500,
  },
  heroContent: {
    alignItems: 'flex-start',
    marginBottom: 40,
    marginTop: 20,
  },
  heroContentDesktop: {
    maxWidth: '52%',
    paddingRight: 20,
    marginTop: 60,
  },
  heroImageContainer: {
    width: '100%',
    aspectRatio: 1.45,
    borderRadius: 20,
    overflow: 'hidden',
    backgroundColor: '#F3F4F6',
  },
  heroImageContainerDesktop: {
    position: 'absolute',
    right: 60,
    top: 50,
    width: '40%',
    height: 430,
  },
  heroImage: {
    width: '100%',
    height: '100%',
  },

  heroTitle: {
    fontSize: 38,
    fontWeight: '900',
    color: '#111827',
    lineHeight: 46,
    marginBottom: 16,
  },
  heroTitleHighlight: {
    color: '#1aaa00',
  },
  heroDescription: {
    fontSize: 16,
    color: '#4B5563',
    lineHeight: 25,
    marginBottom: 24,
    maxWidth: 560,
  },
  heroButtonsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  primaryButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#95f376',
    paddingHorizontal: 22,
    paddingVertical: 14,
    borderRadius: 12,
  },
  primaryButtonHover: {
    backgroundColor: '#7ee85c',
    shadowColor: '#1aaa00',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 10,
    elevation: 4,
  },
  primaryButtonPressed: {
    backgroundColor: '#6ad94a',
    transform: [{ scale: 0.98 }],
  },
  primaryButtonText: {
    color: '#2e2d01',
    fontWeight: '700',
    fontSize: 15,
  },
  secondaryButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F3F4F6',
    paddingHorizontal: 22,
    paddingVertical: 14,
    borderRadius: 12,
  },
  secondaryButtonHover: {
    backgroundColor: '#DCFCE7',
    shadowColor: '#1aaa00',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 10,
    elevation: 3,
  },
  secondaryButtonPressed: {
    backgroundColor: '#C7F7B5',
    transform: [{ scale: 0.98 }],
  },
  secondaryButtonText: {
    color: '#1F2937',
    fontWeight: '700',
    fontSize: 15,
  },
  heroTrustRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 16,
    marginTop: 22,
  },
  heroTrustItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  heroTrustText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#6B7280',
  },

  // --- FEATURE SECTION
  featuresSection: {
    minHeight: 300,
    paddingVertical: 50,
    backgroundColor: '#F9FAFB',
    marginTop: 40,
  },
  sectionCategory: {
    fontSize: 12,
    fontWeight: '800',
    color: '#1aaa00',
    letterSpacing: 1.2,
    marginBottom: 8,
  },
  sectionTitle: {
    fontSize: 28,
    fontWeight: '800',
    color: '#111827',
    marginBottom: 16,
  },
  featuresGrid: {
    flexDirection: 'column',
    gap: 20,
    marginTop: 14,
  },
  featuresGridDesktop: {
    flexDirection: 'row',
    gap: 20,
  },
  featureCard: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    padding: 24,
    borderRadius: 16,
    shadowColor: '#0B1F16',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.06,
    shadowRadius: 14,
    elevation: 2,
  },
  featureCardTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#111827',
    marginBottom: 8,
  },
  featureCardDesc: {
    fontSize: 14,
    color: '#4B5563',
    lineHeight: 21,
  },

  // --- IMPORT GUIDE SECTION
  importSection: {
    paddingVertical: 60,
    backgroundColor: '#FFFFFF',
  },
  importSubtitle: {
    fontSize: 15,
    color: '#4B5563',
    lineHeight: 24,
    marginBottom: 36,
    maxWidth: 700,
  },
  importStepsGrid: {
    flexDirection: 'column',
    gap: 20,
    marginBottom: 30,
  },
  importStepsGridDesktop: {
    flexDirection: 'row',
    gap: 20,
  },
  importCard: {
    flex: 1,
    backgroundColor: '#F9FAFB',
    padding: 24,
    borderRadius: 16,
    shadowColor: '#0B1F16',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.05,
    shadowRadius: 14,
    elevation: 2,
  },
  importStepBadge: {
    width: 32,
    height: 32,
    borderRadius: 8,
    backgroundColor: '#DCFCE7',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },
  importStepBadgeText: {
    color: '#15803D',
    fontWeight: '800',
    fontSize: 13,
  },
  importCardTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#111827',
    marginBottom: 8,
  },
  importCardDesc: {
    fontSize: 14,
    color: '#4B5563',
    lineHeight: 21,
  },
  codeText: {
    fontWeight: '700',
    color: '#1F2937',
    backgroundColor: '#E5E7EB',
    paddingHorizontal: 4,
    borderRadius: 4,
  },
  codeBoxContainer: {
    backgroundColor: '#0B1F16',
    borderRadius: 16,
    padding: 20,
    marginTop: 10,
    borderWidth: 1,
    borderColor: 'rgba(149, 243, 118, 0.2)',
  },
  codeBoxHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 12,
  },
  codeBoxHeaderText: {
    color: '#95F376',
    fontWeight: '700',
    fontSize: 13,
  },
  codeBoxContent: {
    fontFamily: Platform.OS === 'ios' ? 'Courier' : 'monospace',
    color: '#E5E7EB',
    fontSize: 12,
    lineHeight: 18,
  },

  // --- PROMPT SECTION
  promptContainer: {
    marginTop: 40,
    backgroundColor: '#F0FDF4',
    borderRadius: 16,
    padding: 24,
    borderWidth: 1,
    borderColor: '#DCFCE7',
  },
  promptHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  promptHeaderTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: '#111827',
  },
  promptSubtitle: {
    fontSize: 14,
    color: '#4B5563',
    lineHeight: 20,
    marginBottom: 16,
  },
  copyButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#FFFFFF',
    maxWidth: 140,
    borderRadius: 8,
    marginBottom: 20,
    paddingHorizontal: 12,
    paddingVertical: 7,
  },
  copyButtonHover: {
    backgroundColor: '#DCFCE7',
  },
  copyButtonPressed: {
    backgroundColor: '#C7F7B5',
    transform: [{ scale: 0.98 }],
  },
  copyButtonActive: {
    backgroundColor: '#16A34A',
  },
  copyButtonText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#111827',
  },
  copyButtonTextActive: {
    color: '#FFFFFF',
  },
  promptCodeBox: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
  },
  promptCodeText: {
    fontFamily: Platform.OS === 'ios' ? 'Courier' : 'monospace',
    fontSize: 12,
    color: '#374151',
    lineHeight: 18,
  },

  // --- FOOTER
  footer: {
    paddingBottom: 30,
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
  },
  footerText: {
    fontSize: 13,
    color: '#6B7280',
    marginBottom: 5,
  },
});
// ========================================================
