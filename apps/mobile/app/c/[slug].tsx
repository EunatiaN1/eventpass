import { router, useLocalSearchParams } from "expo-router";
import { ArrowLeft, Share2, Ticket } from "lucide-react-native";
import { useEffect, useState } from "react";
import { ActivityIndicator, Pressable, SafeAreaView, ScrollView, Share, StyleSheet, Text, View } from "react-native";
import { buildWebUrl, useAuth } from "../../src/auth/AuthContext";
import { GlassCard } from "../../src/components/GlassCard";
import { PrimaryButton } from "../../src/components/PrimaryButton";
import { colors, radius, spacing, typography } from "../../src/theme/tokens";

type CampaignListing = {
  id: string;
  ticket_id: string;
  tier: string;
  asking_price_zar: number;
  marketplace_fee_zar: number;
  seller_proceeds_zar: number;
  status: string;
};

type CampaignDetail = {
  campaign: { id: string; slug: string; title: string; status: string };
  event: { id: string; title: string; venue?: string; event_date?: string };
  available_count: number;
  total_count: number;
  listings: CampaignListing[];
};

export default function CampaignDeepLinkScreen() {
  const { slug } = useLocalSearchParams<{ slug?: string | string[] }>();
  const resolvedSlug = Array.isArray(slug) ? slug[0] : slug || "";
  const { api } = useAuth();
  const [detail, setDetail] = useState<CampaignDetail | null>(null);
  const [loading, setLoading] = useState(() => Boolean(resolvedSlug));
  const [error, setError] = useState(() =>
    resolvedSlug ? "" : "Campaign link is missing a campaign code."
  );

  useEffect(() => {
    if (!resolvedSlug) return undefined;
    let active = true;
    api<CampaignDetail>(`/api/campaigns/${encodeURIComponent(resolvedSlug)}`)
      .then((data) => {
        if (!active) return;
        setDetail(data);
        setError("");
      })
      .catch((err: any) => {
        if (!active) return;
        setDetail(null);
        setError(err?.message || "This resale campaign could not be found.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [api, resolvedSlug]);

  const shareCampaign = () => {
    if (!detail) return;
    const shareUrl = buildWebUrl(`/c/${detail.campaign.slug}`);
    void Share.share({
      title: detail.campaign.title,
      message: `${detail.campaign.title}\n${shareUrl}`,
      url: shareUrl,
    });
  };

  const goBack = () => {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace("/(tabs)/resale");
    }
  };

  return (
    <SafeAreaView style={styles.screen}>
      <ScrollView contentContainerStyle={styles.content}>
        <Pressable accessibilityRole="button" onPress={goBack} style={styles.backButton}>
          <ArrowLeft size={16} color={colors.text} />
          <Text style={styles.backText}>Back to Resale</Text>
        </Pressable>

        {loading ? (
          <View style={styles.center}>
            <ActivityIndicator color={colors.orange} />
            <Text style={styles.muted}>Loading campaign…</Text>
          </View>
        ) : error || !detail ? (
          <GlassCard style={styles.card}>
            <Text style={styles.title}>Campaign Not Found</Text>
            <Text style={styles.subtitle}>{error || "This resale campaign link is unavailable."}</Text>
            <PrimaryButton onPress={() => router.replace("/(tabs)/resale")} style={styles.action}>
              Browse Live Resale Campaigns
            </PrimaryButton>
          </GlassCard>
        ) : (
          <View style={styles.stack}>
            <Text style={styles.eyebrow}>SOCIAL RESALE CAMPAIGN</Text>
            <Text style={styles.title}>{detail.campaign.title}</Text>
            <Text style={styles.subtitle}>
              {detail.event.title}
              {detail.event.venue ? ` · ${detail.event.venue}` : ""}
            </Text>

            <GlassCard style={styles.card}>
              <Text style={styles.summaryTitle}>
                {detail.available_count} of {detail.total_count} passes available
              </Text>
              <Text style={styles.muted}>5% platform fee · 95% seller proceeds</Text>
              <PrimaryButton secondary onPress={shareCampaign} style={styles.action}>
                <Share2 size={15} color={colors.text} />
                Share Campaign Link
              </PrimaryButton>
            </GlassCard>

            {detail.listings.map((listing) => (
              <GlassCard key={listing.id} style={styles.card}>
                <View style={styles.row}>
                  <View style={styles.ticketRow}>
                    <Ticket size={16} color={colors.orangeSoft} />
                    <Text style={styles.listingId}>{listing.ticket_id}</Text>
                  </View>
                  <Text style={[styles.badge, listing.status === "active" && styles.badgeActive]}>
                    {listing.status.toUpperCase()}
                  </Text>
                </View>
                <Text style={styles.price}>R{listing.asking_price_zar} ZAR</Text>
                <Text style={styles.muted}>
                  {listing.tier} · Fee R{listing.marketplace_fee_zar} · Seller R{listing.seller_proceeds_zar}
                </Text>
              </GlassCard>
            ))}
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  content: { padding: spacing.lg, gap: spacing.md, paddingBottom: 48 },
  backButton: {
    alignSelf: "flex-start",
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  backText: { color: colors.text, fontSize: 12, fontWeight: "700" },
  center: { alignItems: "center", gap: 12, paddingVertical: 64 },
  stack: { gap: spacing.md },
  eyebrow: { color: colors.orangeSoft, fontWeight: "800", fontSize: 10, letterSpacing: 1.7 },
  title: { ...typography.title, color: colors.text, fontSize: 26 },
  subtitle: { ...typography.body, color: colors.secondary, fontSize: 13 },
  card: { gap: 10 },
  summaryTitle: { color: colors.text, fontSize: 16, fontWeight: "700" },
  muted: { color: colors.muted, fontSize: 12 },
  action: { marginTop: 6 },
  row: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  ticketRow: { flexDirection: "row", alignItems: "center", gap: 8 },
  listingId: { color: colors.text, fontSize: 13, fontWeight: "700" },
  badge: { color: colors.muted, fontSize: 10, fontWeight: "800", letterSpacing: 1 },
  badgeActive: { color: colors.emerald },
  price: { color: colors.text, fontSize: 20, fontWeight: "800" },
});
