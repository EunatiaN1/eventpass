import { router } from "expo-router";
import { SafeAreaView, StyleSheet, Text } from "react-native";
import { GlassCard } from "../src/components/GlassCard";
import { PrimaryButton } from "../src/components/PrimaryButton";
import { colors, spacing, typography } from "../src/theme/tokens";

export default function NotFoundScreen() {
  return (
    <SafeAreaView style={styles.screen}>
      <GlassCard style={styles.card}>
        <Text style={styles.eyebrow}>EVENTPASS</Text>
        <Text style={styles.title}>Page Not Found</Text>
        <Text style={styles.body}>This link could not be matched to a screen in EventPass.</Text>
        <PrimaryButton onPress={() => router.replace("/")} style={styles.button}>
          Back to Events
        </PrimaryButton>
      </GlassCard>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.background,
    justifyContent: "center",
    padding: spacing.lg,
  },
  card: { gap: 12, alignItems: "center" },
  eyebrow: { color: colors.orangeSoft, fontSize: 10, fontWeight: "800", letterSpacing: 1.7 },
  title: { ...typography.heading, color: colors.text },
  body: { ...typography.caption, color: colors.secondary, textAlign: "center" },
  button: { alignSelf: "stretch", marginTop: 8 },
});
