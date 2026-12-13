import { Text } from "@/components/ui/text";
import { TrainingInvitation } from "@/types/training";
import { Award, Share2, X } from "lucide-react-native";
import React from "react";
import { Modal, Pressable, ScrollView, Share, View } from "react-native";

interface Props {
  invitation: TrainingInvitation | null;
  visible: boolean;
  onClose: () => void;
}

export function TrainingCertificateModal({
  invitation,
  visible,
  onClose,
}: Props) {
  if (!invitation) return null;

  const verificationCode = `NOVA-CERT-${invitation.TneID}-${invitation.TnpID}`;
  const formattedDate = invitation.TneEndDate
    ? new Date(invitation.TneEndDate).toLocaleDateString("es-PE", {
        day: "2-digit",
        month: "long",
        year: "numeric",
      })
    : new Date().toLocaleDateString("es-PE", {
        day: "2-digit",
        month: "long",
        year: "numeric",
      });

  const handleShare = async () => {
    try {
      await Share.share({
        title: `Certificado - ${invitation.TneName}`,
        message: `Certificado Oficial de Capacitación\nColaborador: ${invitation.TnpPersonName || "—"}\nCurso: ${invitation.TneName}\nFecha: ${formattedDate}\nCódigo de verificación: ${verificationCode}`,
      });
    } catch {
      // User cancelled share
    }
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <View className="flex-1 items-center justify-center bg-black/80 px-4 py-6">
        <View className="max-h-[90%] w-full max-w-md overflow-hidden rounded-2xl border border-border bg-card shadow-2xl">
          <View className="flex-row items-center justify-between border-b border-border/50 px-4 py-3">
            <View className="flex-row items-center gap-2">
              <Award size={18} color="#f59e0b" />
              <Text className="text-sm font-bold text-foreground">
                Certificado Oficial de Capacitación
              </Text>
            </View>
            <Pressable onPress={onClose} className="p-1.5">
              <X size={18} color="#9ca3af" />
            </Pressable>
          </View>

          <ScrollView className="p-4">
            <View className="rounded-xl border-2 border-amber-500 bg-white p-5">
              <Text className="text-center text-[10px] font-bold uppercase tracking-widest text-zinc-500">
                Sistema Integrado de Gestión · Talento Humano
              </Text>
              <Text className="mt-2 text-center text-2xl font-extrabold tracking-widest text-amber-600">
                CERTIFICADO
              </Text>
              <Text className="text-center text-[11px] font-bold uppercase tracking-wider text-zinc-800">
                DE PARTICIPACIÓN Y APROBACIÓN
              </Text>

              <Text className="mt-4 text-center text-xs italic text-zinc-600">
                Se otorga el presente reconocimiento y constancia a:
              </Text>
              <Text className="mt-1.5 text-center text-lg font-extrabold uppercase text-zinc-900">
                {invitation.TnpPersonName || "Colaborador"}
              </Text>

              <View className="mt-2 rounded-lg bg-zinc-100 px-3 py-2">
                <Text className="text-center text-[11px] text-zinc-700">
                  DNI: {invitation.TnpDocumentNumber || "—"} · Cargo:{" "}
                  {invitation.TnpPositionName || "—"} · Área:{" "}
                  {invitation.TnpAreaName || "—"}
                </Text>
              </View>

              <Text className="mt-4 text-center text-xs text-zinc-600">
                Por haber completado y aprobado satisfactoriamente el evento de
                capacitación:
              </Text>
              <Text className="mt-1.5 text-center text-base font-bold text-blue-900">
                &ldquo;{invitation.TneName}&rdquo;
              </Text>

              <Text className="mt-3 text-center text-[11px] text-zinc-600">
                Modalidad: {invitation.TneModalityName || "Presencial"} ·
                Duración: {invitation.TneTotalHours || 1} Horas Académicas ·
                Fecha: {formattedDate}
              </Text>

              <View className="mt-6 flex-row justify-between gap-4 border-t border-zinc-200 pt-4">
                <View className="flex-1 items-center">
                  <Text
                    numberOfLines={1}
                    className="text-[11px] font-bold text-zinc-900"
                  >
                    {invitation.TsiInstructorName || "Instructor Especialista"}
                  </Text>
                  <Text className="text-[10px] text-zinc-500">
                    Capacitador / Facilitador
                  </Text>
                </View>
                <View className="flex-1 items-center">
                  <Text className="text-[11px] font-bold text-zinc-900">
                    Jefatura SST / RRHH
                  </Text>
                  <Text className="text-[10px] text-zinc-500">NovaCore</Text>
                </View>
              </View>

              <Text className="mt-4 text-center text-[10px] text-zinc-400">
                Código de Verificación: {verificationCode}
              </Text>
            </View>
          </ScrollView>

          <View className="flex-row gap-2.5 border-t border-border/50 px-4 py-3">
            <Pressable
              onPress={onClose}
              className="flex-1 items-center justify-center rounded-xl bg-muted py-3"
            >
              <Text className="text-xs font-semibold text-foreground">
                Cerrar
              </Text>
            </Pressable>
            <Pressable
              onPress={handleShare}
              className="flex-[1.5] flex-row items-center justify-center gap-1.5 rounded-xl bg-amber-500 py-3"
            >
              <Share2 size={15} color="#ffffff" />
              <Text className="text-xs font-bold text-white">
                Compartir Reconocimiento
              </Text>
            </Pressable>
          </View>
        </View>
      </View>
    </Modal>
  );
}
