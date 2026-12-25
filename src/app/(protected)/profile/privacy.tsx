import { Text } from "@/components/ui/text";
import { AlertHelper } from "@/lib/alert";
import { offlineAuthService } from "@/services/offlineAuthService";
import { useAuthStore } from "@/stores/useAuthStore";
import { usePreferenceStore } from "@/stores/usePreferenceStore";
import { Stack } from "expo-router";
import {
  ExternalLink,
  FileCheck2,
  Mail,
  ShieldCheck,
  Trash2,
  UserX,
} from "lucide-react-native";
import * as React from "react";
import { Linking, Pressable, ScrollView, View } from "react-native";

const PRIVACY_URL =
  process.env.EXPO_PUBLIC_PRIVACY_URL || "https://novacoreperu.com/privacidad";
const ARCO_EMAIL =
  process.env.EXPO_PUBLIC_ARCO_EMAIL || "privacidad@novacoreperu.com";

export default function PrivacyScreen() {
  const { user, logout } = useAuthStore();
  const { primaryColor: storePrimaryColor } = usePreferenceStore();
  const primaryColor =
    storePrimaryColor?.toLowerCase() === "#ff0000" ||
    storePrimaryColor?.toLowerCase() === "ff0000"
      ? "#002aff"
      : storePrimaryColor || "#002aff";

  const openArcoMail = (rightLabel: string, extraNote: string) => {
    const doc = user?.PrsDocumentNumber || "No indicado";
    const subject = encodeURIComponent(
      `Solicitud ${rightLabel} — Nova Connect (Doc: ${doc})`,
    );
    const body = encodeURIComponent(
      `Estimado equipo de privacidad:\n\n` +
        `Solicito ejercer el derecho de: ${rightLabel}.\n` +
        `Titular: ${user?.FullName || user?.PrsName || "Colaborador"}\n` +
        `Documento de identidad: ${doc}\n` +
        `Correo registrado: ${user?.UsrEmail || "No registrado"}\n\n` +
        `${extraNote}\n`,
    );
    void Linking.openURL(`mailto:${ARCO_EMAIL}?subject=${subject}&body=${body}`);
  };

  const handleRequestAccountDeletion = () => {
    AlertHelper.alert(
      "Solicitar eliminación de cuenta",
      "Esta acción prepara una solicitud formal de baja de tu cuenta de acceso a Nova Connect. " +
        "Los registros laborales, boletas y documentos sujetos a retención legal obligatoria permanecen bajo custodia de tu empleador conforme a la Ley N.° 29733.",
      [
        { text: "Cancelar", style: "cancel" },
        {
          text: "Enviar solicitud",
          style: "destructive",
          onPress: () =>
            openArcoMail(
              "Eliminación de cuenta de acceso (Cancelación ARCO)",
              "Solicito la baja/revocación de mi cuenta de acceso en Nova Connect. Comprendo que los registros laborales y tributarios sujetos a obligación legal de conservación serán custodiados por mi empleador.",
            ),
        },
      ],
    );
  };

  const handleClearLocalData = () => {
    AlertHelper.alert(
      "Borrar datos locales del dispositivo",
      "Se eliminarán los PDFs descargados sin conexión, tu foto en caché y la sesión offline de este dispositivo, y se cerrará tu sesión actual.",
      [
        { text: "Cancelar", style: "cancel" },
        {
          text: "Borrar y salir",
          style: "destructive",
          onPress: async () => {
            await offlineAuthService.clear().catch(() => {});
            await logout();
          },
        },
      ],
    );
  };

  return (
    <>
      <Stack.Screen options={{ title: "Privacidad y datos" }} />
      <ScrollView
        className="flex-1 bg-background"
        contentContainerStyle={{ padding: 20, paddingBottom: 40 }}
        showsVerticalScrollIndicator={false}
      >
        <View className="mb-5 gap-1">
          <Text className="text-xl font-poppins-bold text-foreground">
            Privacidad y Derechos ARCO
          </Text>
          <Text className="text-xs font-poppins text-muted-foreground leading-5">
            Conforme a la Ley N.° 29733 y su Reglamento (D.S. N.° 016-2024-JUS),
            puedes consultar la política de privacidad, solicitar acceso,
            rectificación, cancelación u oposición, o pedir la baja de tu cuenta
            de acceso en Nova Connect.
          </Text>
        </View>

        <View className="gap-3">
          <Pressable
            onPress={() => void Linking.openURL(PRIVACY_URL)}
            accessibilityRole="button"
            className="flex-row items-center gap-3.5 rounded-2xl border border-border/40 bg-card p-4 shadow-sm active:opacity-80"
          >
            <View
              className="h-11 w-11 items-center justify-center rounded-xl"
              style={{ backgroundColor: `${primaryColor}1f` }}
            >
              <ShieldCheck size={20} color={primaryColor} />
            </View>
            <View className="flex-1">
              <Text className="text-sm font-poppins-bold text-foreground">
                Política de Privacidad
              </Text>
              <Text className="text-xs font-poppins text-muted-foreground">
                Ver finalidades, conservación y encargado de tratamiento
              </Text>
            </View>
            <ExternalLink size={16} color="#9ca3af" />
          </Pressable>

          <Pressable
            onPress={() =>
              openArcoMail(
                "Acceso / Rectificación / Oposición (ARCO)",
                "Detalle de mi solicitud (acceso, rectificación o oposición):",
              )
            }
            accessibilityRole="button"
            className="flex-row items-center gap-3.5 rounded-2xl border border-border/40 bg-card p-4 shadow-sm active:opacity-80"
          >
            <View
              className="h-11 w-11 items-center justify-center rounded-xl"
              style={{ backgroundColor: `${primaryColor}1f` }}
            >
              <Mail size={20} color={primaryColor} />
            </View>
            <View className="flex-1">
              <Text className="text-sm font-poppins-bold text-foreground">
                Ejercer Derechos ARCO
              </Text>
              <Text className="text-xs font-poppins text-muted-foreground">
                Canal oficial: {ARCO_EMAIL}
              </Text>
            </View>
            <ExternalLink size={16} color="#9ca3af" />
          </Pressable>

          <Pressable
            onPress={handleClearLocalData}
            accessibilityRole="button"
            className="flex-row items-center gap-3.5 rounded-2xl border border-border/40 bg-card p-4 shadow-sm active:opacity-80"
          >
            <View className="h-11 w-11 items-center justify-center rounded-xl bg-amber-500/15">
              <Trash2 size={20} color="#d97706" />
            </View>
            <View className="flex-1">
              <Text className="text-sm font-poppins-bold text-foreground">
                Borrar caché y boletas locales
              </Text>
              <Text className="text-xs font-poppins text-muted-foreground">
                Elimina PDFs descargados y sesión offline de este teléfono
              </Text>
            </View>
          </Pressable>

          <Pressable
            onPress={handleRequestAccountDeletion}
            accessibilityRole="button"
            className="flex-row items-center gap-3.5 rounded-2xl border border-destructive/30 bg-card p-4 shadow-sm active:opacity-80"
          >
            <View className="h-11 w-11 items-center justify-center rounded-xl bg-destructive/15">
              <UserX size={20} color="#dc2626" />
            </View>
            <View className="flex-1">
              <Text className="text-sm font-poppins-bold text-destructive">
                Solicitar eliminación de cuenta
              </Text>
              <Text className="text-xs font-poppins text-muted-foreground">
                Baja de acceso móvil sin eliminar registros con retención legal
              </Text>
            </View>
          </Pressable>
        </View>

        <View className="mt-6 flex-row items-start gap-2.5 rounded-2xl border border-border/40 bg-secondary/40 p-4">
          <FileCheck2 size={16} color="#64748b" />
          <Text className="flex-1 text-xs font-poppins text-muted-foreground leading-5">
            Nota legal: Tu empleador es el titular del banco de datos laborales
            y NOVACORE DIGITAL S.A.C.S. actúa como encargado de tratamiento.
            Las solicitudes de trabajadores se derivan y coordinan con el
            empleador responsable respetando los plazos legales (Acceso: 20 días
            hábiles; Rectificación/Cancelación/Oposición: 10 días hábiles).
          </Text>
        </View>
      </ScrollView>
    </>
  );
}
