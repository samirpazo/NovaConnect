import { Text } from "@/components/ui/text";
import { trainingService } from "@/services/trainingService";
import { CertificateSigners, TrainingInvitation } from "@/types/training";
import { Award, Share2, ShieldCheck, X } from "lucide-react-native";
import React, { useEffect, useState } from "react";
import { Modal, Pressable, ScrollView, Share, View } from "react-native";
import QRCode from "react-native-qrcode-svg";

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
  const [signers, setSigners] = useState<CertificateSigners | null>(null);

  useEffect(() => {
    if (!visible) return;
    void trainingService
      .getCertificateSigners()
      .then(setSigners)
      .catch(() => {});
  }, [visible]);

  if (!invitation) return null;

  const instructorLabel =
    invitation.TsiInstructorName ||
    Array.from(
      new Set(
        invitation.sessions.flatMap((s) =>
          s.instructors.length > 0
            ? s.instructors
            : s.TsiInstructorName
              ? [s.TsiInstructorName]
              : [],
        ),
      ),
    ).join(", ");

  const verificationCode =
    invitation.TnpVerificationCode ||
    `NOVA-CERT-${invitation.TneID}-${invitation.TnpID}`;
  const verifyUrl = `https://novacoreperu.com/verify/certificate?code=${encodeURIComponent(verificationCode)}`;
  const formattedDate = invitation.TneEndDate
    ? new Date(invitation.TneEndDate).toLocaleDateString("es-PE", {
        day: "2-digit",
        month: "long",
        year: "numeric",
      })
    : "";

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
      <View className="flex-1 items-center justify-center bg-black/85 px-4 py-6">
        <View className="max-h-[92%] w-full max-w-md overflow-hidden rounded-3xl border border-border/80 bg-card shadow-2xl">
          {/* Header */}
          <View className="flex-row items-center justify-between border-b border-border/50 px-5 py-3.5">
            <View className="flex-row items-center gap-2.5">
              <View className="rounded-xl bg-amber-500/15 p-2">
                <Award size={18} color="#f59e0b" />
              </View>
              <View>
                <Text className="text-sm font-bold text-foreground">
                  Certificado Oficial
                </Text>
                <Text className="text-[11px] text-muted-foreground">
                  Reconocimiento verificado · NovaCore
                </Text>
              </View>
            </View>
            <Pressable
              onPress={onClose}
              className="rounded-full bg-muted/70 p-1.5"
            >
              <X size={18} color="#9ca3af" />
            </Pressable>
          </View>

          <ScrollView className="p-4" showsVerticalScrollIndicator={false}>
            {/* Outer gold frame */}
            <View className="rounded-2xl border-2 border-amber-500 bg-white p-2 shadow-lg">
              {/* Inner navy hairline frame */}
              <View className="rounded-xl border border-blue-950/20 px-5 py-6">
                {/* Company Crest */}
                <View className="items-center">
                  <View className="flex-row items-center gap-1.5 rounded-full border border-blue-950/15 bg-blue-950/5 px-3 py-1">
                    <ShieldCheck size={12} color="#1e3a8a" />
                    <Text className="text-[9px] font-bold uppercase tracking-widest text-blue-950">
                      NOVACORE · TALENTO HUMANO Y SST
                    </Text>
                  </View>
                </View>

                {/* Title */}
                <Text className="mt-4 text-center text-2xl font-extrabold tracking-[4px] text-blue-950">
                  CERTIFICADO
                </Text>
                <Text className="mt-0.5 text-center text-[10px] font-bold uppercase tracking-[2px] text-amber-600">
                  DE PARTICIPACIÓN Y APROBACIÓN
                </Text>
                <View className="mx-auto mt-3 h-0.5 w-20 rounded-full bg-amber-500" />

                {/* Recipient */}
                <Text className="mt-5 text-center text-xs italic text-zinc-500">
                  Se otorga el presente reconocimiento y constancia a:
                </Text>
                <Text className="mt-1.5 text-center text-lg font-extrabold uppercase tracking-wide text-zinc-900">
                  {invitation.TnpPersonName}
                </Text>

                <View className="mt-3 rounded-xl border border-zinc-200 bg-zinc-50 px-3 py-2">
                  <Text className="text-center text-[11px] font-medium text-zinc-700">
                    DNI: {invitation.TnpDocumentNumber}
                    {invitation.TnpPositionName
                      ? ` · Cargo: ${invitation.TnpPositionName}`
                      : ""}
                  </Text>
                  {invitation.TnpAreaName && (
                    <Text className="mt-0.5 text-center text-[10px] text-zinc-500">
                      Área: {invitation.TnpAreaName}
                    </Text>
                  )}
                </View>

                {/* Event */}
                <Text className="mt-5 text-center text-xs text-zinc-600">
                  Por haber completado y aprobado satisfactoriamente el evento
                  de capacitación:
                </Text>
                <Text className="mt-1.5 text-center text-base font-extrabold text-blue-900">
                  &ldquo;{invitation.TneName}&rdquo;
                </Text>

                <View className="mt-3 flex-row flex-wrap items-center justify-center gap-2">
                  {invitation.TneModalityName && (
                    <View className="rounded-md bg-blue-50 px-2 py-1">
                      <Text className="text-[10px] font-semibold text-blue-900">
                        {invitation.TneModalityName}
                      </Text>
                    </View>
                  )}
                  {invitation.TneTotalHours > 0 && (
                    <View className="rounded-md bg-amber-50 px-2 py-1">
                      <Text className="text-[10px] font-semibold text-amber-800">
                        {invitation.TneTotalHours} Horas Académicas
                      </Text>
                    </View>
                  )}
                  {!!formattedDate && (
                    <View className="rounded-md bg-zinc-100 px-2 py-1">
                      <Text className="text-[10px] font-medium text-zinc-700">
                        {formattedDate}
                      </Text>
                    </View>
                  )}
                </View>

                {/* Medallion + Signatures */}
                <View className="mt-6 items-center">
                  <View className="h-12 w-12 items-center justify-center rounded-full border-2 border-amber-500 bg-amber-50">
                    <Award size={20} color="#d97706" />
                  </View>
                  <Text className="mt-1 text-[8px] font-extrabold uppercase tracking-widest text-amber-700">
                    VERIFICADO
                  </Text>
                </View>

                <View className="mt-4 flex-row justify-between gap-4 border-t border-zinc-200 pt-3">
                  <View className="flex-1 items-center">
                    <Text
                      numberOfLines={1}
                      className="text-[11px] font-bold text-zinc-900"
                    >
                      {signers?.Signer1.Name || instructorLabel || "Jefatura RR.HH."}
                    </Text>
                    <Text className="text-[10px] text-zinc-500">
                      {signers?.Signer1.Title || "Recursos Humanos"}
                    </Text>
                  </View>
                  <View className="flex-1 items-center">
                    <Text
                      numberOfLines={1}
                      className="text-[11px] font-bold text-zinc-900"
                    >
                      {signers?.Signer2.Name || "Responsable SST"}
                    </Text>
                    <Text className="text-[10px] text-zinc-500">
                      {signers?.Signer2.Title || "Seguridad y Salud"}
                    </Text>
                  </View>
                </View>

                <View className="mt-4 items-center gap-2">
                  <View className="rounded-lg border border-zinc-200 bg-white p-2">
                    <QRCode value={verifyUrl} size={68} />
                  </View>
                  <Text className="text-center text-[10px] font-medium tracking-wider text-zinc-500">
                    Código verificable: {verificationCode}
                  </Text>
                </View>
              </View>
            </View>
          </ScrollView>

          {/* Footer CTA */}
          <View className="flex-row gap-2.5 border-t border-border/50 px-4 py-3.5">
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
              className="flex-[1.6] flex-row items-center justify-center gap-1.5 rounded-xl bg-amber-500 py-3 shadow-sm"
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
