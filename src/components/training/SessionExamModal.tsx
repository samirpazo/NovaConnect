import { Text } from "@/components/ui/text";
import {
  extractApiError,
  trainingService,
} from "@/services/trainingService";
import {
  TrainingExamAttemptResult,
  TrainingExamQuestion,
} from "@/types/training";
import { CheckCircle2, ClipboardCheck, X, XCircle } from "lucide-react-native";
import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Modal,
  Pressable,
  ScrollView,
  View,
} from "react-native";
import { toast } from "sonner-native";

interface Props {
  visible: boolean;
  tnsId: number | null;
  tnpId: number | null;
  title: string;
  onClose: () => void;
  onSubmitted: () => void;
}

export function SessionExamModal({
  visible,
  tnsId,
  tnpId,
  title,
  onClose,
  onSubmitted,
}: Props) {
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [questions, setQuestions] = useState<TrainingExamQuestion[]>([]);
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [result, setResult] = useState<TrainingExamAttemptResult | null>(null);

  useEffect(() => {
    if (!visible || !tnsId) return;
    setLoading(true);
    setAnswers({});
    setResult(null);
    void trainingService
      .getSessionExamQuestions(tnsId)
      .then(setQuestions)
      .catch((err) =>
        toast.error(extractApiError(err, "No se pudo cargar la evaluación.")),
      )
      .finally(() => setLoading(false));
  }, [visible, tnsId]);

  const allAnswered =
    questions.length > 0 &&
    questions.every((q) => answers[q.TeqID] !== undefined);

  const handleSubmit = async () => {
    if (!tnsId || !tnpId || !allAnswered) return;
    setSubmitting(true);
    try {
      const attempt = await trainingService.submitSessionExam(
        tnsId,
        tnpId,
        answers,
      );
      setResult(attempt);
      onSubmitted();
    } catch (error) {
      toast.error(extractApiError(error, "No se pudo enviar la evaluación."));
    } finally {
      setSubmitting(false);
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
        <View className="max-h-[90%] w-full max-w-md overflow-hidden rounded-2xl border border-border/50 bg-card shadow-2xl">
          <View className="flex-row items-center justify-between border-b border-border/50 px-4 py-3.5">
            <View className="flex-1 flex-row items-center gap-2 pr-2">
              <ClipboardCheck size={18} color="#3b82f6" />
              <View className="flex-1">
                <Text className="text-sm font-bold text-foreground">
                  Evaluación de Eficacia
                </Text>
                <Text
                  numberOfLines={1}
                  className="text-[11px] text-muted-foreground"
                >
                  {title}
                </Text>
              </View>
            </View>
            <Pressable
              onPress={onClose}
              className="h-8 w-8 items-center justify-center rounded-full bg-muted/60"
            >
              <X size={16} color="#9ca3af" />
            </Pressable>
          </View>

          <ScrollView
            className="px-4 py-4"
            contentContainerClassName="gap-4 pb-2"
            showsVerticalScrollIndicator={false}
          >
            {loading ? (
              <View className="items-center py-10">
                <ActivityIndicator size="large" color="#3b82f6" />
                <Text className="mt-2 text-xs text-muted-foreground">
                  Cargando preguntas...
                </Text>
              </View>
            ) : result ? (
              <View className="items-center gap-3 rounded-xl border border-border/50 bg-muted/20 p-6">
                {result.TeaPassed ? (
                  <CheckCircle2 size={42} color="#10b981" />
                ) : (
                  <XCircle size={42} color="#ef4444" />
                )}
                <Text className="text-base font-bold text-foreground">
                  {result.TeaPassed
                    ? "¡Evaluación aprobada!"
                    : "Evaluación registrada"}
                </Text>
                <Text className="text-2xl font-extrabold text-foreground">
                  {result.TeaScore.toFixed(1)} / {result.TeaMaxScore}
                </Text>
                <Text className="text-center text-xs text-muted-foreground">
                  Tu calificación ha sido registrada automáticamente en tu
                  asistencia y kárdex de capacitación.
                </Text>
              </View>
            ) : questions.length === 0 ? (
              <Text className="py-8 text-center text-xs text-muted-foreground">
                No hay preguntas configuradas para esta sesión.
              </Text>
            ) : (
              questions.map((q, idx) => (
                <View
                  key={q.TeqID}
                  className="gap-2 rounded-xl border border-border/50 bg-muted/20 p-3.5"
                >
                  <Text className="text-xs font-semibold text-foreground">
                    {idx + 1}. {q.TeqQuestion}
                  </Text>
                  <View className="gap-1.5">
                    {q.options.map((opt, optIdx) => {
                      const selected = answers[q.TeqID] === optIdx;
                      return (
                        <Pressable
                          key={optIdx}
                          onPress={() =>
                            setAnswers((prev) => ({
                              ...prev,
                              [q.TeqID]: optIdx,
                            }))
                          }
                          className={`flex-row items-center gap-2 rounded-lg border px-3 py-2.5 ${
                            selected
                              ? "border-primary bg-primary/15"
                              : "border-border/50 bg-card"
                          }`}
                        >
                          <View
                            className={`h-4 w-4 items-center justify-center rounded-full border ${
                              selected
                                ? "border-primary bg-primary"
                                : "border-muted-foreground/50"
                            }`}
                          >
                            {selected && (
                              <View className="h-1.5 w-1.5 rounded-full bg-white" />
                            )}
                          </View>
                          <Text className="flex-1 text-xs text-foreground">
                            {String.fromCharCode(65 + optIdx)}) {opt}
                          </Text>
                        </Pressable>
                      );
                    })}
                  </View>
                </View>
              ))
            )}
          </ScrollView>

          <View className="flex-row gap-2.5 border-t border-border/50 px-4 py-3.5">
            {result ? (
              <Pressable
                onPress={onClose}
                className="flex-1 items-center justify-center rounded-xl bg-primary py-3"
              >
                <Text className="text-xs font-bold text-white">Finalizar</Text>
              </Pressable>
            ) : (
              <>
                <Pressable
                  onPress={onClose}
                  disabled={submitting}
                  className="flex-1 items-center justify-center rounded-xl bg-muted py-3"
                >
                  <Text className="text-xs font-semibold text-foreground">
                    Cancelar
                  </Text>
                </Pressable>
                <Pressable
                  onPress={() => void handleSubmit()}
                  disabled={submitting || !allAnswered}
                  className={`flex-[1.5] items-center justify-center rounded-xl py-3 ${
                    allAnswered ? "bg-primary" : "bg-primary/40"
                  }`}
                >
                  <Text className="text-xs font-bold text-white">
                    {submitting ? "Enviando..." : "Enviar evaluación"}
                  </Text>
                </Pressable>
              </>
            )}
          </View>
        </View>
      </View>
    </Modal>
  );
}
