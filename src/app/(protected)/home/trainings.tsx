import { SessionSurveyModal } from "@/components/training/SessionSurveyModal";
import { TrainingCertificateModal } from "@/components/training/TrainingCertificateModal";
import { TrainingInvitationModal } from "@/components/training/TrainingInvitationModal";
import { Text } from "@/components/ui/text";
import { showToast } from "@/lib/toast";
import { trainingService } from "@/services/trainingService";
import { usePreferenceStore } from "@/stores/usePreferenceStore";
import {
  TRAINING_STATUS,
  TrainingInvitation,
  TrainingSession,
  TrainingSessionLink,
} from "@/types/training";
import { router } from "expo-router";
import {
  ArrowLeft,
  Award,
  CalendarDays,
  CheckCircle2,
  ClipboardList,
  ExternalLink,
  MapPin,
  Video,
} from "lucide-react-native";
import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  ActivityIndicator,
  Linking,
  Modal,
  Pressable,
  RefreshControl,
  ScrollView,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

const eventEnd = (item: TrainingInvitation) =>
  new Date(item.TneEndDate ?? item.TneStartDate ?? 0).getTime();

const formatDate = (value: string | null) =>
  value
    ? new Date(value).toLocaleString("es-PE", {
        day: "2-digit",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      })
    : "Fecha por confirmar";

export default function TrainingsScreen() {
  const { primaryColor: storePrimaryColor } = usePreferenceStore();
  const primaryColor = storePrimaryColor || "#002aff";
  const [items, setItems] = useState<TrainingInvitation[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [tab, setTab] = useState<"upcoming" | "history">("upcoming");

  const [detailInvitation, setDetailInvitation] =
    useState<TrainingInvitation | null>(null);
  const [certificateInvitation, setCertificateInvitation] =
    useState<TrainingInvitation | null>(null);
  const [surveyTarget, setSurveyTarget] = useState<{
    tnpId: number;
    tnsId: number | null;
    title: string;
    instructorName: string | null;
  } | null>(null);

  const [materialsModal, setMaterialsModal] = useState<{
    title: string;
    recordingUrl: string | null;
    links: TrainingSessionLink[];
  } | null>(null);

  const load = useCallback(async (isRefresh = false) => {
    if (isRefresh) setRefreshing(true);
    else setLoading(true);
    try {
      setItems(await trainingService.getInvitations());
    } catch {
      showToast.error("No se pudieron cargar las capacitaciones.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const upcomingItems = useMemo(
    () =>
      items.filter((i) => eventEnd(i) >= Date.now() && i.TneStatus !== 3),
    [items],
  );
  const historyItems = useMemo(
    () =>
      items.filter((i) => eventEnd(i) < Date.now() || i.TneStatus === 3),
    [items],
  );

  const kpis = useMemo(
    () => ({
      total: items.length,
      confirmed: items.filter(
        (i) => i.TnpRegistrationStatus === TRAINING_STATUS.CONFIRMED,
      ).length,
      certificates: items.filter(
        (i) =>
          i.TnpCertificateFilID != null ||
          (i.TnpRegistrationStatus === TRAINING_STATUS.CONFIRMED &&
            (eventEnd(i) < Date.now() || i.TneStatus === 3)),
      ).length,
    }),
    [items],
  );

  const openSessionMaterials = async (
    invitation: TrainingInvitation,
    session?: TrainingSession,
  ) => {
    const tnsId = session?.TnsID ?? invitation.sessions[0]?.TnsID ?? null;
    const recordingUrl =
      session?.TnsRecordingUrl ?? invitation.sessions[0]?.TnsRecordingUrl ?? null;
    let links: TrainingSessionLink[] = [];
    if (tnsId) {
      try {
        links = await trainingService.getSessionLinks(tnsId);
      } catch {
        links = [];
      }
    }
    if (!recordingUrl && links.length === 0) {
      showToast.info("Esta capacitación aún no tiene materiales publicados.");
      return;
    }
    setMaterialsModal({
      title: session?.TnsTitle || invitation.TneName,
      recordingUrl,
      links,
    });
  };

  const visibleItems = tab === "upcoming" ? upcomingItems : historyItems;

  return (
    <SafeAreaView className="flex-1 bg-background" edges={["top"]}>
      {/* Header */}
      <View className="flex-row items-center gap-3 border-b border-border/50 px-4 py-3">
        <Pressable
          onPress={() => router.back()}
          className="rounded-lg bg-muted/50 p-2"
        >
          <ArrowLeft size={18} color="#9ca3af" />
        </Pressable>
        <Text className="text-lg font-bold text-foreground">
          Capacitaciones
        </Text>
      </View>

      <ScrollView
        contentContainerStyle={{ padding: 16, paddingBottom: 40 }}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => void load(true)}
          />
        }
      >
        {/* KPIs */}
        <View className="mb-4 flex-row gap-2.5">
          <View className="flex-1 items-center rounded-2xl border border-border/50 bg-card py-3">
            <Text className="text-xl font-extrabold text-blue-500">
              {kpis.total}
            </Text>
            <Text className="text-[11px] text-muted-foreground">
              Total Eventos
            </Text>
          </View>
          <View className="flex-1 items-center rounded-2xl border border-border/50 bg-card py-3">
            <Text className="text-xl font-extrabold text-emerald-500">
              {kpis.confirmed}
            </Text>
            <Text className="text-[11px] text-muted-foreground">
              Confirmadas
            </Text>
          </View>
          <View className="flex-1 items-center rounded-2xl border border-border/50 bg-card py-3">
            <Text className="text-xl font-extrabold text-amber-500">
              {kpis.certificates}
            </Text>
            <Text className="text-[11px] text-muted-foreground">
              Constancias
            </Text>
          </View>
        </View>

        {/* Tabs */}
        <View className="mb-4 flex-row rounded-xl bg-muted/50 p-1">
          <Pressable
            onPress={() => setTab("upcoming")}
            className={`flex-1 items-center rounded-lg py-2 ${
              tab === "upcoming" ? "bg-card shadow-sm" : ""
            }`}
          >
            <Text
              className={`text-xs font-bold ${
                tab === "upcoming"
                  ? "text-foreground"
                  : "text-muted-foreground"
              }`}
            >
              Próximas ({upcomingItems.length})
            </Text>
          </Pressable>
          <Pressable
            onPress={() => setTab("history")}
            className={`flex-1 items-center rounded-lg py-2 ${
              tab === "history" ? "bg-card shadow-sm" : ""
            }`}
          >
            <Text
              className={`text-xs font-bold ${
                tab === "history" ? "text-foreground" : "text-muted-foreground"
              }`}
            >
              Historial ({historyItems.length})
            </Text>
          </Pressable>
        </View>

        {loading ? (
          <View className="py-12 items-center">
            <ActivityIndicator color={primaryColor} />
          </View>
        ) : visibleItems.length === 0 ? (
          <View className="rounded-2xl border border-dashed border-border p-8 items-center">
            <Text className="text-sm text-muted-foreground">
              No tienes capacitaciones en esta sección.
            </Text>
          </View>
        ) : (
          <View className="gap-3">
            {visibleItems.map((item) => {
              const isConfirmed =
                item.TnpRegistrationStatus === TRAINING_STATUS.CONFIRMED;
              const isDeclined =
                item.TnpRegistrationStatus === TRAINING_STATUS.DECLINED;
              const isPending =
                item.TnpRegistrationStatus === TRAINING_STATUS.PENDING;
              const deadlinePassed = item.TneConfirmationDeadline
                ? new Date(item.TneConfirmationDeadline).getTime() < Date.now()
                : false;

              const statusLabel = isConfirmed
                ? "✓ Asistiré"
                : isDeclined
                  ? "No asistiré"
                  : isPending && deadlinePassed
                    ? "Vencido"
                    : "Pendiente";

              const statusStyle = isConfirmed
                ? "bg-emerald-500/20 text-emerald-400"
                : isDeclined
                  ? "bg-rose-500/20 text-rose-400"
                  : "bg-amber-500/20 text-amber-400";

              const firstSession = item.sessions[0] ?? null;

              return (
                <View
                  key={item.TnpID}
                  className="rounded-2xl border border-border/60 bg-card p-4 shadow-sm"
                >
                  {/* Top badges */}
                  <View className="mb-2 flex-row items-center justify-between">
                    <View className="flex-row items-center gap-1.5">
                      <View className="rounded-md bg-blue-600 px-2 py-0.5">
                        <Text className="text-[10px] font-bold uppercase text-white">
                          {item.TneEventTypeName || "CAPACITACIÓN"}
                        </Text>
                      </View>
                      {item.TneModalityName && (
                        <View className="rounded-md bg-muted px-2 py-0.5">
                          <Text className="text-[10px] font-semibold text-foreground">
                            {item.TneModalityName}
                          </Text>
                        </View>
                      )}
                    </View>
                    <View className={`rounded-full px-2.5 py-0.5 ${statusStyle}`}>
                      <Text className="text-[10px] font-bold">
                        {statusLabel}
                      </Text>
                    </View>
                  </View>

                  <Text className="text-base font-bold text-foreground">
                    {item.TneName}
                  </Text>
                  {item.TneDescription && (
                    <Text
                      numberOfLines={2}
                      className="mt-1 text-xs text-muted-foreground"
                    >
                      {item.TneDescription}
                    </Text>
                  )}

                  <View className="mt-2.5 gap-1">
                    <View className="flex-row items-center gap-1.5">
                      <CalendarDays size={13} color="#9ca3af" />
                      <Text className="text-xs text-muted-foreground">
                        {formatDate(item.TneStartDate)}
                      </Text>
                    </View>
                    {item.TneLocation && (
                      <View className="flex-row items-center gap-1.5">
                        <MapPin size={13} color="#9ca3af" />
                        <Text className="text-xs text-muted-foreground">
                          {item.TneLocation}
                        </Text>
                      </View>
                    )}
                  </View>

                  {/* Sesiones con encuesta por sesión */}
                  {item.sessions.length > 0 && (
                    <View className="mt-3 gap-1.5 rounded-xl bg-muted/30 p-2.5">
                      <Text className="text-[10px] font-bold uppercase text-muted-foreground">
                        Sesiones ({item.sessions.length})
                      </Text>
                      {item.sessions.map((s, idx) => (
                        <View
                          key={s.TnsID ?? idx}
                          className="flex-row items-center justify-between gap-2 border-t border-border/30 pt-1.5"
                        >
                          <View className="flex-1">
                            <Text
                              numberOfLines={1}
                              className="text-xs font-semibold text-foreground"
                            >
                              #{s.TnsNumber ?? idx + 1}{" "}
                              {s.TnsTitle || s.TnsTopicName || "Sesión"}
                            </Text>
                            <Text className="text-[10px] text-muted-foreground">
                              {formatDate(s.TnsStartDateTime)}
                            </Text>
                          </View>
                          {isConfirmed && s.TnsID && (
                            <Pressable
                              disabled={s.TnsHasSurvey}
                              onPress={() =>
                                setSurveyTarget({
                                  tnpId: item.TnpID,
                                  tnsId: s.TnsID,
                                  title:
                                    s.TnsTitle ||
                                    s.TnsTopicName ||
                                    item.TneName,
                                  instructorName:
                                    s.TsiInstructorName ||
                                    item.TsiInstructorName,
                                })
                              }
                              className={`flex-row items-center gap-1 rounded-lg px-2.5 py-1.5 ${
                                s.TnsHasSurvey
                                  ? "bg-emerald-500/15"
                                  : "bg-blue-600/20"
                              }`}
                            >
                              {s.TnsHasSurvey ? (
                                <CheckCircle2 size={12} color="#10b981" />
                              ) : (
                                <ClipboardList size={12} color="#60a5fa" />
                              )}
                              <Text
                                className={`text-[10px] font-bold ${
                                  s.TnsHasSurvey
                                    ? "text-emerald-400"
                                    : "text-blue-400"
                                }`}
                              >
                                {s.TnsHasSurvey ? "Encuesta ✓" : "Encuesta"}
                              </Text>
                            </Pressable>
                          )}
                        </View>
                      ))}
                    </View>
                  )}

                  {/* Footer buttons */}
                  <View className="mt-3 flex-row flex-wrap justify-end gap-2">
                    <Pressable
                      onPress={() =>
                        void openSessionMaterials(item, firstSession ?? undefined)
                      }
                      className="flex-row items-center gap-1 rounded-xl border border-amber-500/40 bg-amber-500/10 px-3 py-2"
                    >
                      <ExternalLink size={13} color="#f59e0b" />
                      <Text className="text-xs font-semibold text-amber-400">
                        Material
                      </Text>
                    </Pressable>

                    {isConfirmed && (
                      <Pressable
                        onPress={() => setCertificateInvitation(item)}
                        className="flex-row items-center gap-1 rounded-xl bg-amber-500 px-3 py-2"
                      >
                        <Award size={13} color="#ffffff" />
                        <Text className="text-xs font-bold text-white">
                          Certificado
                        </Text>
                      </Pressable>
                    )}

                    <Pressable
                      onPress={() => setDetailInvitation(item)}
                      className="rounded-xl bg-muted px-3 py-2"
                    >
                      <Text className="text-xs font-semibold text-foreground">
                        Ver Detalles y Flyer
                      </Text>
                    </Pressable>
                  </View>
                </View>
              );
            })}
          </View>
        )}
      </ScrollView>

      {/* Modales */}
      <TrainingInvitationModal
        invitation={detailInvitation}
        visible={!!detailInvitation}
        onClose={() => setDetailInvitation(null)}
        onUpdated={() => void load(true)}
      />

      {surveyTarget && (
        <SessionSurveyModal
          visible={!!surveyTarget}
          tnpId={surveyTarget.tnpId}
          tnsId={surveyTarget.tnsId}
          title={surveyTarget.title}
          instructorName={surveyTarget.instructorName}
          onClose={() => setSurveyTarget(null)}
          onSubmitted={() => void load(true)}
        />
      )}

      <TrainingCertificateModal
        invitation={certificateInvitation}
        visible={!!certificateInvitation}
        onClose={() => setCertificateInvitation(null)}
      />

      {/* Modal Materiales y Grabación */}
      <Modal
        visible={!!materialsModal}
        transparent
        animationType="fade"
        onRequestClose={() => setMaterialsModal(null)}
      >
        <View className="flex-1 items-center justify-center bg-black/75 px-4">
          <View className="w-full max-w-md rounded-2xl border border-border bg-card p-4">
            <Text className="text-base font-bold text-foreground">
              Materiales y Grabación
            </Text>
            <Text className="mt-0.5 text-xs text-muted-foreground">
              {materialsModal?.title}
            </Text>

            <View className="mt-4 gap-2">
              {materialsModal?.recordingUrl && (
                <Pressable
                  onPress={() =>
                    void Linking.openURL(materialsModal.recordingUrl!)
                  }
                  className="flex-row items-center justify-between rounded-xl border border-blue-500/40 bg-blue-500/10 px-3 py-3"
                >
                  <View className="flex-row items-center gap-2">
                    <Video size={16} color="#60a5fa" />
                    <Text className="text-xs font-bold text-blue-400">
                      Ver grabación de la sesión
                    </Text>
                  </View>
                  <ExternalLink size={14} color="#60a5fa" />
                </Pressable>
              )}

              {materialsModal?.links.map((link) => (
                <Pressable
                  key={link.TslID}
                  onPress={() => void Linking.openURL(link.TslUrl)}
                  className="flex-row items-center justify-between rounded-xl border border-border bg-muted/40 px-3 py-3"
                >
                  <Text className="flex-1 text-xs font-semibold text-foreground">
                    {link.TslTitle}
                  </Text>
                  <ExternalLink size={14} color="#9ca3af" />
                </Pressable>
              ))}
            </View>

            <Pressable
              onPress={() => setMaterialsModal(null)}
              className="mt-4 items-center rounded-xl bg-muted py-2.5"
            >
              <Text className="text-xs font-semibold text-foreground">
                Cerrar
              </Text>
            </Pressable>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}
