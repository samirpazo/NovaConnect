import { Text } from "@/components/ui/text";
import { router } from "expo-router";
import {
  ChevronRight,
  GraduationCap,
  Palmtree,
  Utensils,
} from "lucide-react-native";
import * as React from "react";
import { Pressable, ScrollView, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

interface MoreOption {
  key: string;
  title: string;
  description: string;
  badge: string;
  icon: React.ComponentType<{ size?: number; color?: string }>;
  iconBgClass: string;
  iconColor: string;
  badgeClass: string;
  badgeTextClass: string;
  onPress: () => void;
}

export default function MoreScreen() {
  const options: MoreOption[] = [
    {
      key: "trainings",
      title: "Capacitaciones",
      description:
        "Eventos formativos asignados, encuestas de satisfacción, materiales y constancias.",
      badge: "Formación",
      icon: GraduationCap,
      iconBgClass: "bg-blue-500/10",
      iconColor: "#3b82f6",
      badgeClass: "bg-muted",
      badgeTextClass: "text-muted-foreground",
      onPress: () => router.push("/(protected)/home/trainings"),
    },
    {
      key: "vacations",
      title: "Vacaciones",
      description:
        "Consulta tu saldo disponible por periodo, historial de descansos y solicita vacaciones.",
      badge: "RR. HH.",
      icon: Palmtree,
      iconBgClass: "bg-amber-500/10",
      iconColor: "#f59e0b",
      badgeClass: "bg-muted",
      badgeTextClass: "text-muted-foreground",
      onPress: () => router.push("/(protected)/home/vacations" as never),
    },
    {
      key: "dining",
      title: "Comedor",
      description:
        "Consulta el menú diario asignado y califica la atención del servicio de comedor.",
      badge: "Servicios",
      icon: Utensils,
      iconBgClass: "bg-emerald-500/10",
      iconColor: "#10b981",
      badgeClass: "bg-muted",
      badgeTextClass: "text-muted-foreground",
      onPress: () => router.push("/(protected)/dining"),
    },
  ];

  return (
    <SafeAreaView className="flex-1 bg-background" edges={["top"]}>
      <ScrollView
        contentContainerStyle={{ paddingBottom: 40 }}
        showsVerticalScrollIndicator={false}
      >
        <View className="w-full max-w-lg self-center gap-4 px-4 pt-4">
          <View className="gap-1 px-1">
            <Text className="text-xl font-poppins-bold text-foreground">
              Servicios y Opciones
            </Text>
            <Text className="text-xs text-muted-foreground">
              Selecciona el módulo al que deseas ingresar.
            </Text>
          </View>

          <View className="gap-3">
            {options.map((item) => {
              const Icon = item.icon;
              return (
                <Pressable
                  key={item.key}
                  onPress={item.onPress}
                  accessibilityRole="button"
                  accessibilityLabel={item.title}
                  className="flex-row items-center gap-4 rounded-2xl border border-border/50 bg-card p-4 shadow-sm active:opacity-80"
                >
                  <View
                    className={`h-12 w-12 items-center justify-center rounded-2xl ${item.iconBgClass}`}
                  >
                    <Icon size={24} color={item.iconColor} />
                  </View>

                  <View className="flex-1 gap-1">
                    <View className="flex-row items-center gap-2">
                      <Text className="text-base font-poppins-semibold text-foreground">
                        {item.title}
                      </Text>
                      <View
                        className={`rounded-full px-2 py-0.5 ${item.badgeClass}`}
                      >
                        <Text
                          className={`text-[10px] font-bold uppercase ${item.badgeTextClass}`}
                        >
                          {item.badge}
                        </Text>
                      </View>
                    </View>
                    <Text className="text-xs leading-relaxed text-muted-foreground">
                      {item.description}
                    </Text>
                  </View>

                  <View className="h-8 w-8 items-center justify-center rounded-full bg-muted/60">
                    <ChevronRight size={18} color="#9ca3af" />
                  </View>
                </Pressable>
              );
            })}
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
