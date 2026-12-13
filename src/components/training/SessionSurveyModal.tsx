import { Text } from "@/components/ui/text";
import { showToast } from "@/lib/toast";
import { extractApiError, trainingService } from "@/services/trainingService";
import { Check, ClipboardList, Send, X } from "lucide-react-native";
import React, { useState } from "react";
import {
  Modal,
  Pressable,
  ScrollView,
  TextInput,
  View,
} from "react-native";

interface Props {
  visible: boolean;
  tnpId: number;
  tnsId: number | null;
  title: string;
  instructorName?: string | null;
  onClose: () => void;
  onSubmitted: () => void;
}

const QUESTIONS = [
  {
    key: "TnvObjectivesMet" as const,
    section: "I. INICIO",
    text: "1. ¿El expositor dio a conocer los objetivos y los temas que se desarrollarán en el curso?",
  },
  {
    key: "TnvExamplesWereUseful" as const,
    section: "II. DESARROLLO",
    text: "2. ¿El expositor facilitó la aplicación de la capacitación mediante el desarrollo de ejercicios prácticos o casos reales?",
  },
  {
    key: "TnvTopicsWereCovered" as const,
    section: "II. DESARROLLO",
    text: "3. ¿Se cumplieron los objetivos del curso?",
  },
  {
    key: "TnvUsefulForWork" as const,
    section: "III. PROVECHO",
    text: "4. ¿Considera que el curso impartido le ha permitido desarrollar o fortalecer competencias y conocimientos que faciliten sus labores?",
  },
  {
    key: "TnvTimeWasSufficient" as const,
    section: "IV. TIEMPO",
    text: "5. ¿El tiempo asignado a los temas desarrollados fue suficiente?",
  },
];

export function SessionSurveyModal({
  visible,
  tnpId,
  tnsId,
  title,
  instructorName,
  onClose,
  onSubmitted,
}: Props) {
  const [answers, setAnswers] = useState({
    TnvObjectivesMet: true,
    TnvExamplesWereUseful: true,
    TnvTopicsWereCovered: true,
    TnvUsefulForWork: true,
    TnvTimeWasSufficient: true,
  });
  const [comments, setComments] = useState("");
  const [busy, setBusy] = useState(false);

  const handleSubmit = async () => {
    setBusy(true);
    try {
      await trainingService.submitSurvey({
        TnpID: tnpId,
        TnsID: tnsId,
        ...answers,
        TnvComments: comments.trim() || null,
      });
      showToast.success("¡Encuesta enviada! Gracias por tu evaluación.");
      setComments("");
      onSubmitted();
      onClose();
    } catch (error) {
      showToast.error(
        extractApiError(error, "No se pudo enviar la encuesta."),
      );
    } finally {
      setBusy(false);
    }
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
    >
      <View className="flex-1 items-center justify-center bg-black/75 px-4 py-6">
        <View className="max-h-[92%] w-full max-w-md overflow-hidden rounded-2xl border border-border bg-card shadow-2xl">
          <View className="flex-row items-center justify-between border-b border-border/50 px-4 py-3">
            <View className="flex-row items-center gap-2.5">
              <View className="rounded-lg bg-blue-600 p-2">
                <ClipboardList size={18} color="#ffffff" />
              </View>
              <View>
                <Text className="text-base font-bold text-foreground">
                  Encuesta de Satisfacción
                </Text>
                <Text className="text-[11px] text-muted-foreground">
                  Evaluación de sesión · Nova Connect
                </Text>
              </View>
            </View>
            <Pressable onPress={onClose} className="p-1.5">
              <X size={18} color="#9ca3af" />
            </Pressable>
          </View>

          <ScrollView className="px-4 py-3" showsVerticalScrollIndicator={false}>
            <View className="mb-3 rounded-xl bg-muted/40 p-3">
              <Text className="text-xs font-bold text-foreground">{title}</Text>
              {instructorName && (
                <Text className="mt-0.5 text-[11px] text-muted-foreground">
                  Expositor: {instructorName}
                </Text>
              )}
            </View>

            <Text className="mb-3 text-xs text-muted-foreground">
              Por favor responde con sinceridad marcando SÍ o NO a cada criterio:
            </Text>

            <View className="gap-3">
              {QUESTIONS.map((q) => {
                const val = answers[q.key];
                return (
                  <View
                    key={q.key}
                    className="rounded-xl border border-border/60 bg-muted/20 p-3"
                  >
                    <Text className="text-[10px] font-bold uppercase text-blue-400">
                      {q.section}
                    </Text>
                    <Text className="mt-1 text-xs leading-5 text-foreground">
                      {q.text}
                    </Text>
                    <View className="mt-2.5 flex-row gap-2">
                      <Pressable
                        onPress={() =>
                          setAnswers((prev) => ({ ...prev, [q.key]: true }))
                        }
                        className={`flex-1 flex-row items-center justify-center gap-1.5 rounded-lg border py-2 ${
                          val
                            ? "border-emerald-500 bg-emerald-600/25"
                            : "border-border bg-background/40"
                        }`}
                      >
                        {val && <Check size={14} color="#10b981" />}
                        <Text
                          className={`text-xs font-bold ${
                            val ? "text-emerald-400" : "text-muted-foreground"
                          }`}
                        >
                          SÍ
                        </Text>
                      </Pressable>
                      <Pressable
                        onPress={() =>
                          setAnswers((prev) => ({ ...prev, [q.key]: false }))
                        }
                        className={`flex-1 flex-row items-center justify-center gap-1.5 rounded-lg border py-2 ${
                          !val
                            ? "border-rose-500 bg-rose-600/25"
                            : "border-border bg-background/40"
                        }`}
                      >
                        {!val && <Check size={14} color="#f43f5e" />}
                        <Text
                          className={`text-xs font-bold ${
                            !val ? "text-rose-400" : "text-muted-foreground"
                          }`}
                        >
                          NO
                        </Text>
                      </Pressable>
                    </View>
                  </View>
                );
              })}
            </View>

            <Text className="mb-1.5 mt-4 text-xs font-semibold text-foreground">
              Sugerencias o aspectos de mejora (opcional):
            </Text>
            <TextInput
              multiline
              numberOfLines={3}
              value={comments}
              onChangeText={setComments}
              placeholder="Escribe tus comentarios para el capacitador o la empresa..."
              placeholderTextColor="#71717a"
              className="mb-4 min-h-[72px] rounded-xl border border-border bg-muted/30 px-3 py-2 text-xs text-foreground"
              textAlignVertical="top"
            />
          </ScrollView>

          <View className="flex-row gap-2.5 border-t border-border/50 px-4 py-3">
            <Pressable
              disabled={busy}
              onPress={onClose}
              className="flex-1 items-center justify-center rounded-xl bg-muted py-3"
            >
              <Text className="text-xs font-semibold text-foreground">
                Cancelar
              </Text>
            </Pressable>
            <Pressable
              disabled={busy}
              onPress={handleSubmit}
              className="flex-[1.5] flex-row items-center justify-center gap-1.5 rounded-xl bg-emerald-600 py-3"
            >
              <Send size={15} color="#ffffff" />
              <Text className="text-xs font-bold text-white">
                Enviar Encuesta
              </Text>
            </Pressable>
          </View>
        </View>
      </View>
    </Modal>
  );
}
