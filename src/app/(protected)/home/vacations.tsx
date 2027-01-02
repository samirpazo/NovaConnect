import * as React from "react";
import {
  ActivityIndicator,
  Modal,
  Pressable,
  RefreshControl,
  ScrollView,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Stack } from "expo-router";
import {
  Calendar,
  CalendarPlus,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Palmtree,
  X,
} from "lucide-react-native";
import { DateTime } from "luxon";

import { Text } from "@/components/ui/text";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { usePreferenceStore } from "@/stores/usePreferenceStore";
import { showToast } from "@/lib/toast";
import { vacationService } from "@/services/vacationService";
import {
  VacationPeriod,
  VacationRecord,
  VacationSummary,
} from "@/types/vacation";

function formatIsoDate(iso?: string | null): string {
  if (!iso) return "—";
  const d = iso.slice(0, 10).split("-");
  if (d.length !== 3) return iso;
  return `${d[2]}/${d[1]}/${d[0]}`;
}

function statusPill(status: number): { bg: string; fg: string; label: string } {
  switch (status) {
    case 2:
      return { bg: "#10b98118", fg: "#10b981", label: "Aprobado" };
    case 3:
      return { bg: "#ef444418", fg: "#ef4444", label: "Rechazado" };
    case 4:
      return { bg: "#3b82f618", fg: "#3b82f6", label: "Gozado" };
    case 5:
      return { bg: "#71717a18", fg: "#71717a", label: "Anulado" };
    default:
      return { bg: "#f59e0b18", fg: "#f59e0b", label: "Pendiente" };
  }
}

export default function VacationsScreen() {
  const primaryColor = usePreferenceStore((s) => s.primaryColor) || "#002aff";
  const [summary, setSummary] = React.useState<VacationSummary | null>(null);
  const [periods, setPeriods] = React.useState<VacationPeriod[]>([]);
  const [vacations, setVacations] = React.useState<VacationRecord[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [refreshing, setRefreshing] = React.useState(false);

  const [modalOpen, setModalOpen] = React.useState(false);
  const [startDate, setStartDate] = React.useState(() =>
    DateTime.now().toISODate()!,
  );
  const [pickerOpen, setPickerOpen] = React.useState(false);
  const [pickerMonth, setPickerMonth] = React.useState(() =>
    DateTime.now().setLocale("es").startOf("month"),
  );
  const [days, setDays] = React.useState("7");
  const [paymentMode, setPaymentMode] = React.useState<1 | 2>(1);
  const [notes, setNotes] = React.useState("");
  const [submitting, setSubmitting] = React.useState(false);

  const parsedDays = parseInt(days, 10) || 0;
  const startDt = DateTime.fromISO(startDate);
  const endDt =
    startDt.isValid && parsedDays > 0
      ? startDt.plus({ days: parsedDays - 1 })
      : null;
  const returnDt = endDt ? endDt.plus({ days: 1 }) : null;

  const pickerDays = React.useMemo(() => {
    const start = pickerMonth.startOf("month").startOf("week");
    const end = pickerMonth.endOf("month").endOf("week");
    const list: DateTime[] = [];
    let d = start;
    while (d <= end) {
      list.push(d);
      d = d.plus({ days: 1 });
    }
    return list;
  }, [pickerMonth]);

  const loadAll = React.useCallback(async (isRefresh = false) => {
    if (isRefresh) setRefreshing(true);
    else setLoading(true);
    try {
      const [s, p, v] = await Promise.all([
        vacationService.getMySummary(),
        vacationService.getMyPeriods(),
        vacationService.getMyVacations(),
      ]);
      setSummary(s);
      setPeriods(p);
      setVacations(v);
    } catch {
      showToast.error("Error", "No se pudo cargar tu información de vacaciones.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  React.useEffect(() => {
    void loadAll(false);
  }, [loadAll]);

  const handleRequest = async () => {
    const parsedDays = parseInt(days, 10) || 0;
    if (!/^\d{4}-\d{2}-\d{2}$/.test(startDate.trim())) {
      showToast.error("Fecha inválida", "Usa el formato AAAA-MM-DD.");
      return;
    }
    if (parsedDays <= 0) {
      showToast.error("Días inválidos", "Ingresa una cantidad mayor a 0.");
      return;
    }

    setSubmitting(true);
    try {
      await vacationService.requestVacation({
        VacStartDate: startDate.trim(),
        VacDays: parsedDays,
        VacPaymentMode: paymentMode,
        VacNotes: notes.trim() || null,
      });
      showToast.success(
        "Solicitud enviada",
        "Tu solicitud quedó pendiente de aprobación.",
      );
      setModalOpen(false);
      setNotes("");
      await loadAll(true);
    } catch (err) {
      const msg =
        (err as { response?: { data?: { Message?: string } } })?.response?.data
          ?.Message ||
        (err instanceof Error ? err.message : "No se pudo enviar la solicitud.");
      showToast.error("No se pudo registrar", msg);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <Stack.Screen options={{ title: "Mis Vacaciones" }} />
      <SafeAreaView className="flex-1 bg-background" edges={["bottom"]}>
        {loading ? (
          <View className="flex-1 items-center justify-center gap-3">
            <ActivityIndicator size="large" color={primaryColor} />
            <Text className="text-xs text-muted-foreground">
              Cargando vacaciones...
            </Text>
          </View>
        ) : (
          <ScrollView
            contentContainerStyle={{ padding: 20, paddingBottom: 60 }}
            refreshControl={
              <RefreshControl
                refreshing={refreshing}
                onRefresh={() => void loadAll(true)}
                tintColor={primaryColor}
                colors={[primaryColor]}
              />
            }
          >
            <View className="w-full max-w-lg self-center gap-4">
              {/* Tarjeta resumen */}
              <View className="rounded-2xl border border-border/50 bg-card p-4 gap-4 shadow-sm">
                <View className="flex-row items-center justify-between">
                  <View className="flex-row items-center gap-3">
                    <View
                      className="h-11 w-11 items-center justify-center rounded-2xl"
                      style={{ backgroundColor: `${primaryColor}18` }}
                    >
                      <Palmtree size={22} color={primaryColor} />
                    </View>
                    <View>
                      <Text className="text-base font-poppins-bold text-foreground">
                        Mis Vacaciones
                      </Text>
                      <Text className="text-xs text-muted-foreground">
                        Saldo consolidado de periodos
                      </Text>
                    </View>
                  </View>

                  {(summary?.TotalPending ?? 0) > 0 && (
                    <Pressable
                      onPress={() => setModalOpen(true)}
                      className="flex-row items-center gap-1.5 rounded-xl px-3 py-2 active:opacity-80"
                      style={{ backgroundColor: primaryColor }}
                    >
                      <CalendarPlus size={14} color="#ffffff" />
                      <Text className="text-xs font-poppins-semibold text-white">
                        Solicitar
                      </Text>
                    </Pressable>
                  )}
                </View>

                <View className="flex-row gap-2">
                  <View className="flex-1 rounded-xl bg-secondary/50 p-2.5 items-center">
                    <Text className="text-[10px] text-muted-foreground">
                      Ganados
                    </Text>
                    <Text className="text-lg font-poppins-bold text-foreground">
                      {summary?.TotalEarned ?? 0}
                    </Text>
                  </View>
                  <View className="flex-1 rounded-xl bg-secondary/50 p-2.5 items-center">
                    <Text className="text-[10px] text-muted-foreground">
                      Tomados
                    </Text>
                    <Text className="text-lg font-poppins-bold text-foreground">
                      {periods.reduce((acc, p) => acc + (p.VpeDaysTaken ?? 0), 0)}
                    </Text>
                  </View>
                  <View className="flex-1 rounded-xl bg-secondary/50 p-2.5 items-center">
                    <Text className="text-[10px] text-muted-foreground">
                      Vendidos
                    </Text>
                    <Text className="text-lg font-poppins-bold text-amber-500">
                      {periods.reduce((acc, p) => acc + (p.VpeDaysSold ?? 0), 0)}
                    </Text>
                  </View>
                  <View
                    className="flex-1 rounded-xl p-2.5 items-center"
                    style={{ backgroundColor: "#10b98118" }}
                  >
                    <Text className="text-[10px] text-emerald-600">
                      Libres
                    </Text>
                    <Text className="text-lg font-poppins-bold text-emerald-600">
                      {summary?.TotalPending ?? 0}
                    </Text>
                  </View>
                </View>
              </View>

              {/* Periodos */}
              <View className="gap-2">
                <Text className="text-sm font-poppins-semibold text-foreground px-1">
                  Bolsas por Periodo ({periods.length})
                </Text>
                {periods.length === 0 ? (
                  <View className="rounded-2xl border border-border/40 bg-card p-5 items-center">
                    <Text className="text-xs text-muted-foreground text-center">
                      Aún no cuentas con periodos de vacaciones generados.
                    </Text>
                  </View>
                ) : (
                  periods.map((p) => (
                    <View
                      key={p.VpeID}
                      className="rounded-2xl border border-border/40 bg-card p-3.5 flex-row items-center justify-between"
                    >
                      <View className="gap-0.5">
                        <Text className="text-sm font-poppins-semibold text-foreground">
                          Periodo {p.VpePeriodName}
                        </Text>
                        <Text className="text-xs text-muted-foreground">
                          Ganados: {p.VpeDaysEarned}d · Tomados: {p.VpeDaysTaken}d
                          {p.VpeDaysSold > 0 ? ` · Vendidos: ${p.VpeDaysSold}d` : ""}
                        </Text>
                      </View>
                      <View
                        className="rounded-full px-3 py-1"
                        style={{
                          backgroundColor:
                            p.VpeDaysPending > 0 ? "#10b98118" : "#71717a18",
                        }}
                      >
                        <Text
                          className="text-xs font-poppins-bold"
                          style={{
                            color: p.VpeDaysPending > 0 ? "#10b981" : "#71717a",
                          }}
                        >
                          {p.VpeDaysPending}d libres
                        </Text>
                      </View>
                    </View>
                  ))
                )}
              </View>

              {/* Solicitudes */}
              <View className="gap-2">
                <Text className="text-sm font-poppins-semibold text-foreground px-1">
                  Historial de Solicitudes ({vacations.length})
                </Text>
                {vacations.length === 0 ? (
                  <View className="rounded-2xl border border-border/40 bg-card p-5 items-center">
                    <Text className="text-xs text-muted-foreground text-center">
                      Todavía no has registrado solicitudes de vacaciones.
                    </Text>
                  </View>
                ) : (
                  vacations.map((v) => {
                    const pill = statusPill(v.VacStatus);
                    return (
                      <View
                        key={v.VacID}
                        className="rounded-2xl border border-border/40 bg-card p-3.5 gap-2"
                      >
                        <View className="flex-row items-center justify-between">
                          <Text className="text-xs font-poppins-bold text-foreground">
                            {v.VacBallotNumber || `Solicitud #${v.VacID}`}
                          </Text>
                          <View
                            className="rounded-full px-2.5 py-0.5"
                            style={{ backgroundColor: pill.bg }}
                          >
                            <Text
                              className="text-[11px] font-poppins-semibold"
                              style={{ color: pill.fg }}
                            >
                              {v.VacStatusName || pill.label}
                            </Text>
                          </View>
                        </View>
                        <View className="flex-row items-center gap-2">
                          <Calendar size={13} color="#71717a" />
                          <Text className="text-xs text-muted-foreground">
                            {formatIsoDate(v.VacStartDate)} al{" "}
                            {formatIsoDate(v.VacEndDate)} ({v.VacDays} días)
                          </Text>
                        </View>
                        {v.VacReturnDate ? (
                          <View className="flex-row items-center gap-2">
                            <Clock size={13} color="#10b981" />
                            <Text className="text-xs text-emerald-600">
                              Retorno: {formatIsoDate(v.VacReturnDate)}
                            </Text>
                          </View>
                        ) : null}
                      </View>
                    );
                  })
                )}
              </View>
            </View>
          </ScrollView>
        )}

        {/* Modal Solicitar Vacaciones */}
        <Modal
          visible={modalOpen}
          animationType="slide"
          transparent
          onRequestClose={() => setModalOpen(false)}
        >
          <View className="flex-1 justify-end bg-black/60 p-0 sm:p-4 sm:justify-center">
            <View className="w-full max-w-lg self-center rounded-t-3xl sm:rounded-3xl bg-card border border-border/50 p-5 gap-4">
              <View className="flex-row items-center justify-between">
                <Text className="text-base font-poppins-bold text-foreground">
                  Solicitar Vacaciones
                </Text>
                <Pressable
                  onPress={() => {
                    setPickerOpen(false);
                    setModalOpen(false);
                  }}
                  className="h-8 w-8 items-center justify-center rounded-full bg-secondary"
                >
                  <X size={16} color="#71717a" />
                </Pressable>
              </View>

              <View className="gap-1.5">
                <Text className="text-xs font-poppins-medium text-muted-foreground">
                  Fecha de inicio
                </Text>
                <Pressable
                  onPress={() => setPickerOpen((o) => !o)}
                  className="flex-row items-center justify-between rounded-xl border border-border/70 bg-background px-3.5 py-2.5"
                >
                  <View className="flex-row items-center gap-2">
                    <Calendar size={16} color={primaryColor} />
                    <Text className="text-sm font-poppins-semibold text-foreground">
                      {startDt.isValid
                        ? startDt.toFormat("dd/MM/yyyy")
                        : "Seleccionar fecha"}
                    </Text>
                  </View>
                  <Text className="text-[11px] font-poppins-medium text-muted-foreground">
                    {pickerOpen ? "Ocultar" : "Cambiar"}
                  </Text>
                </Pressable>

                {pickerOpen && (
                  <View className="rounded-2xl border border-border/60 bg-background p-3 gap-2">
                    <View className="flex-row items-center justify-between px-1">
                      <Pressable
                        onPress={() =>
                          setPickerMonth((m) => m.minus({ months: 1 }))
                        }
                        className="h-7 w-7 items-center justify-center rounded-lg bg-secondary"
                      >
                        <ChevronLeft size={15} color="#a1a1aa" />
                      </Pressable>
                      <Text className="text-xs font-poppins-semibold text-foreground capitalize">
                        {pickerMonth.toFormat("MMMM yyyy")}
                      </Text>
                      <Pressable
                        onPress={() =>
                          setPickerMonth((m) => m.plus({ months: 1 }))
                        }
                        className="h-7 w-7 items-center justify-center rounded-lg bg-secondary"
                      >
                        <ChevronRight size={15} color="#a1a1aa" />
                      </Pressable>
                    </View>

                    <View className="flex-row">
                      {["L", "M", "M", "J", "V", "S", "D"].map((w, idx) => (
                        <Text
                          key={`${w}-${idx}`}
                          className="flex-1 text-center text-[10px] font-poppins-semibold text-muted-foreground py-1"
                        >
                          {w}
                        </Text>
                      ))}
                    </View>

                    <View className="flex-row flex-wrap">
                      {pickerDays.map((d) => {
                        const iso = d.toISODate()!;
                        const inMonth = d.month === pickerMonth.month;
                        const isStart = iso === startDate;
                        const inRange =
                          startDt.isValid &&
                          endDt !== null &&
                          d >= startDt.startOf("day") &&
                          d <= endDt.startOf("day");

                        return (
                          <Pressable
                            key={iso}
                            onPress={() => {
                              setStartDate(iso);
                              setPickerOpen(false);
                            }}
                            style={{
                              width: "14.2857%",
                              backgroundColor: isStart
                                ? primaryColor
                                : inRange
                                  ? `${primaryColor}28`
                                  : "transparent",
                            }}
                            className="h-8 items-center justify-center rounded-lg"
                          >
                            <Text
                              className={`text-xs ${
                                isStart
                                  ? "font-poppins-bold text-white"
                                  : inMonth
                                    ? "text-foreground"
                                    : "text-muted-foreground/40"
                              }`}
                            >
                              {d.day}
                            </Text>
                          </Pressable>
                        );
                      })}
                    </View>
                  </View>
                )}

                {endDt && returnDt && (
                  <Text className="text-[11px] text-emerald-500">
                    Descanso: {startDt.toFormat("dd/MM/yyyy")} al{" "}
                    {endDt.toFormat("dd/MM/yyyy")} · Retorno:{" "}
                    {returnDt.toFormat("dd/MM/yyyy")}
                  </Text>
                )}
              </View>

              <View className="gap-1">
                <Text className="text-xs font-poppins-medium text-muted-foreground">
                  Cantidad de días (disponibles: {summary?.TotalPending ?? 0})
                </Text>
                <Input
                  value={days}
                  onChangeText={(t) => setDays(t.replace(/[^0-9]/g, ""))}
                  keyboardType="numeric"
                  placeholder="7"
                />
              </View>

              <View className="gap-1.5">
                <Text className="text-xs font-poppins-medium text-muted-foreground">
                  Modalidad de pago
                </Text>
                <View className="flex-row gap-2">
                  {[
                    { id: 1 as const, label: "Pago Habitual" },
                    { id: 2 as const, label: "Pago Anticipado" },
                  ].map((opt) => (
                    <Pressable
                      key={opt.id}
                      onPress={() => setPaymentMode(opt.id)}
                      className="flex-1 rounded-xl border p-2.5 items-center"
                      style={{
                        borderColor:
                          paymentMode === opt.id ? primaryColor : "#3f3f46",
                        backgroundColor:
                          paymentMode === opt.id
                            ? `${primaryColor}15`
                            : "transparent",
                      }}
                    >
                      <Text className="text-xs font-poppins-semibold text-foreground">
                        {opt.label}
                      </Text>
                    </Pressable>
                  ))}
                </View>
              </View>

              <View className="gap-1">
                <Text className="text-xs font-poppins-medium text-muted-foreground">
                  Observaciones (opcional)
                </Text>
                <Input
                  value={notes}
                  onChangeText={setNotes}
                  placeholder="Motivo o comentario"
                />
              </View>

              <Button
                disabled={submitting}
                onPress={() => void handleRequest()}
              >
                <View className="flex-row items-center gap-2">
                  <CheckCircle2 size={16} color="#ffffff" />
                  <Text className="text-white font-poppins-semibold">
                    {submitting ? "Enviando..." : "Enviar solicitud"}
                  </Text>
                </View>
              </Button>
            </View>
          </View>
        </Modal>
      </SafeAreaView>
    </>
  );
}
