import { Text } from "@/components/ui/text";
import { showToast } from "@/lib/toast";
import { extractApiError, trainingService } from "@/services/trainingService";
import {
  DECLINE_REASON_OPTIONS,
  TRAINING_STATUS,
  TrainingInvitation,
} from "@/types/training";
import { CalendarDays, Check, Clock, MapPin, X } from "lucide-react-native";
import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Image,
  Modal,
  Pressable,
  ScrollView,
  TextInput,
  View,
} from "react-native";

interface Props {
  invitation: TrainingInvitation | null;
  visible: boolean;
  onClose: () => void;
  onUpdated: () => void;
}

const formatDateTime = (iso: string | null) =>
  iso
    ? new Date(iso).toLocaleString("es-PE", {
        weekday: "short",
        day: "2-digit",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      })
    : "Por confirmar";

export function TrainingInvitationModal({
  invitation,
  visible,
  onClose,
  onUpdated,
}: Props) {
  const [flyerUri, setFlyerUri] = useState<string | null>(null);
  const [loadingFlyer, setLoadingFlyer] = useState(false);
  const [mode, setMode] = useState<"flyer" | "decline">("flyer");
  const [selectedReason, setSelectedReason] = useState<string>(
    DECLINE_REASON_OPTIONS[0],
  );
  const [comment, setComment] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    setMode("flyer");
    setSelectedReason(DECLINE_REASON_OPTIONS[0]);
    setComment("");
    if (!visible || !invitation?.TneFlyerFilID) {
      setFlyerUri(null);
      return;
    }
    let active = true;
    setLoadingFlyer(true);
    void trainingService
      .getFilePreview(invitation.TneFlyerFilID)
      .then((res) => {
        if (active && res.isImage) setFlyerUri(res.uri);
      })
      .catch(() => {
        if (active) setFlyerUri(null);
      })
      .finally(() => {
        if (active) setLoadingFlyer(false);
      });
    return () => {
      active = false;
    };
  }, [visible, invitation?.TneFlyerFilID]);

  if (!invitation) return null;

  const isPending =
    invitation.TnpRegistrationStatus === TRAINING_STATUS.PENDING;
  const deadlinePassed = invitation.TneConfirmationDeadline
    ? new Date(invitation.TneConfirmationDeadline).getTime() < Date.now()
    : false;
  const canRespond = isPending && !deadlinePassed;

  const handleConfirm = async () => {
    setBusy(true);
    try {
      await trainingService.confirmInvitation(invitation.TnpID);
      showToast.success(
        "¡Asistencia confirmada! Tu participación ha sido registrada.",
      );
      onUpdated();
      onClose();
    } catch (error) {
      showToast.error(
        extractApiError(error, "No se pudo confirmar la asistencia."),
      );
    } finally {
      setBusy(false);
    }
  };

  const handleDecline = async () => {
    setBusy(true);
    try {
      await trainingService.declineInvitation(
        invitation.TnpID,
        selectedReason,
        comment,
      );
      showToast.success("Respuesta registrada correctamente.");
      onUpdated();
      onClose();
    } catch (error) {
      showToast.error(
        extractApiError(error, "No se pudo enviar la justificación."),
      );
    } finally {
      setBusy(false);
    }
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <View className="flex-1 items-center justify-center bg-black/75 px-4 py-6">
        <View className="max-h-[90%] w-full max-w-md overflow-hidden rounded-2xl border border-border bg-card shadow-2xl">
          {mode === "flyer" ? (
            <>
              <View className="flex-row items-center justify-between border-b border-border/50 px-4 py-3">
                <View className="flex-row items-center gap-2">
                  <View className="rounded-md bg-blue-600 px-2.5 py-1">
                    <Text className="text-[11px] font-bold uppercase text-white">
                      {invitation.TneEventTypeName || "CAPACITACIÓN"}
                    </Text>
                  </View>
                  {invitation.TneModalityName && (
                    <View className="rounded-md bg-muted px-2.5 py-1">
                      <Text className="text-[11px] font-semibold text-foreground">
                        {invitation.TneModalityName}
                      </Text>
                    </View>
                  )}
                </View>
                <Pressable
                  onPress={onClose}
                  className="rounded-full bg-muted/60 p-1.5"
                >
                  <X size={18} color="#9ca3af" />
                </Pressable>
              </View>

              <ScrollView
                className="px-4 py-3"
                showsVerticalScrollIndicator={false}
              >
                {invitation.TneConfirmationDeadline && (
                  <View
                    className={`mb-3 flex-row items-center gap-2 rounded-xl border px-3 py-2.5 ${
                      deadlinePassed
                        ? "border-rose-500/40 bg-rose-500/15"
                        : "border-blue-500/40 bg-blue-500/15"
                    }`}
                  >
                    <Clock
                      size={16}
                      color={deadlinePassed ? "#f43f5e" : "#3b82f6"}
                    />
                    <View className="flex-1">
                      <Text
                        className={`text-[10px] font-bold uppercase ${
                          deadlinePassed ? "text-rose-400" : "text-blue-400"
                        }`}
                      >
                        {deadlinePassed
                          ? "PLAZO DE CONFIRMACIÓN CULMINADO:"
                          : "CONFIRMAR ASISTENCIA ANTES DE:"}
                      </Text>
                      <Text className="text-xs font-bold text-foreground">
                        {formatDateTime(invitation.TneConfirmationDeadline)}
                      </Text>
                    </View>
                  </View>
                )}

                {loadingFlyer ? (
                  <View className="my-4 h-56 items-center justify-center rounded-xl bg-muted/30">
                    <ActivityIndicator />
                  </View>
                ) : flyerUri ? (
                  <Image
                    source={{ uri: flyerUri }}
                    className="mb-3 h-72 w-full rounded-xl bg-muted/20"
                    resizeMode="contain"
                  />
                ) : null}

                <Text className="text-lg font-bold text-foreground">
                  {invitation.TneName}
                </Text>
                {invitation.TneDescription && (
                  <Text className="mt-1.5 text-xs leading-5 text-muted-foreground">
                    {invitation.TneDescription}
                  </Text>
                )}

                <View className="mt-3 gap-2 rounded-xl bg-muted/30 p-3">
                  <View className="flex-row items-center gap-2">
                    <CalendarDays size={15} color="#3b82f6" />
                    <Text className="flex-1 text-xs text-foreground">
                      {formatDateTime(invitation.TneStartDate)}
                    </Text>
                  </View>
                  {invitation.TneLocation && (
                    <View className="flex-row items-center gap-2">
                      <MapPin size={15} color="#10b981" />
                      <Text className="flex-1 text-xs text-foreground">
                        {invitation.TneLocation}
                      </Text>
                    </View>
                  )}
                </View>
              </ScrollView>

              <View className="border-t border-border/50 px-4 py-3">
                {canRespond ? (
                  <View className="flex-row gap-2.5">
                    <Pressable
                      disabled={busy}
                      onPress={() => setMode("decline")}
                      className="flex-1 items-center justify-center rounded-xl bg-muted py-3"
                    >
                      <Text className="text-xs font-semibold text-foreground">
                        No podré asistir
                      </Text>
                    </Pressable>
                    <Pressable
                      disabled={busy}
                      onPress={handleConfirm}
                      className="flex-[1.4] flex-row items-center justify-center gap-1.5 rounded-xl bg-emerald-600 py-3"
                    >
                      <Check size={16} color="#ffffff" />
                      <Text className="text-xs font-bold text-white">
                        Sí, asistiré
                      </Text>
                    </Pressable>
                  </View>
                ) : (
                  <Pressable
                    onPress={onClose}
                    className="items-center justify-center rounded-xl bg-muted py-3"
                  >
                    <Text className="text-xs font-semibold text-foreground">
                      Cerrar
                    </Text>
                  </Pressable>
                )}
              </View>
            </>
          ) : (
            <>
              <View className="flex-row items-center justify-between border-b border-border/50 px-4 py-3">
                <View className="flex-1 pr-2">
                  <Text className="text-base font-bold text-foreground">
                    Justificar inasistencia
                  </Text>
                  <Text
                    numberOfLines={1}
                    className="text-xs text-muted-foreground"
                  >
                    {invitation.TneName}
                  </Text>
                </View>
                <Pressable
                  onPress={onClose}
                  className="rounded-full bg-muted/60 p-1.5"
                >
                  <X size={18} color="#9ca3af" />
                </Pressable>
              </View>

              <ScrollView className="px-4 py-3">
                <Text className="mb-2.5 text-xs font-semibold text-foreground">
                  Indica el motivo por el cual no podrás participar:
                </Text>
                <View className="gap-2">
                  {DECLINE_REASON_OPTIONS.map((option) => {
                    const active = selectedReason === option;
                    return (
                      <Pressable
                        key={option}
                        onPress={() => setSelectedReason(option)}
                        className={`flex-row items-center gap-2.5 rounded-xl border px-3 py-3 ${
                          active
                            ? "border-blue-500 bg-blue-600/20"
                            : "border-border bg-muted/30"
                        }`}
                      >
                        <View
                          className={`h-4 w-4 items-center justify-center rounded-full border ${
                            active
                              ? "border-blue-400 bg-blue-500"
                              : "border-muted-foreground"
                          }`}
                        >
                          {active && <Check size={10} color="#ffffff" />}
                        </View>
                        <Text
                          className={`flex-1 text-xs ${
                            active
                              ? "font-bold text-foreground"
                              : "text-muted-foreground"
                          }`}
                        >
                          {option}
                        </Text>
                      </Pressable>
                    );
                  })}
                </View>

                <Text className="mb-1.5 mt-4 text-xs font-semibold text-foreground">
                  Detalles adicionales (opcional):
                </Text>
                <TextInput
                  multiline
                  numberOfLines={3}
                  value={comment}
                  onChangeText={setComment}
                  placeholder="Escribe brevemente el porqué de la inasistencia..."
                  placeholderTextColor="#71717a"
                  className="min-h-[72px] rounded-xl border border-border bg-muted/30 px-3 py-2 text-xs text-foreground"
                  textAlignVertical="top"
                />
              </ScrollView>

              <View className="flex-row gap-2.5 border-t border-border/50 px-4 py-3">
                <Pressable
                  disabled={busy}
                  onPress={() => setMode("flyer")}
                  className="flex-1 items-center justify-center rounded-xl bg-muted py-3"
                >
                  <Text className="text-xs font-semibold text-foreground">
                    Regresar
                  </Text>
                </Pressable>
                <Pressable
                  disabled={busy}
                  onPress={handleDecline}
                  className="flex-[1.3] items-center justify-center rounded-xl bg-rose-600 py-3"
                >
                  <Text className="text-xs font-bold text-white">
                    Enviar respuesta
                  </Text>
                </Pressable>
              </View>
            </>
          )}
        </View>
      </View>
    </Modal>
  );
}
