import { api } from "@/lib/axios";
import {
  CreateVacationRequestPayload,
  VacationPeriod,
  VacationRecord,
  VacationSummary,
} from "@/types/vacation";

export const vacationService = {
  async getMySummary(): Promise<VacationSummary | null> {
    const { data } = await api.get("/MpwVacationPeriod/MySummary");
    return (data?.Data as VacationSummary | null) ?? null;
  },

  async getMyPeriods(): Promise<VacationPeriod[]> {
    const { data } = await api.get("/MpwVacationPeriod/MyPeriods");
    return Array.isArray(data?.Data) ? (data.Data as VacationPeriod[]) : [];
  },

  async getMyVacations(): Promise<VacationRecord[]> {
    const { data } = await api.get("/MpwVacation/Mine");
    return Array.isArray(data?.Data) ? (data.Data as VacationRecord[]) : [];
  },

  async requestVacation(
    payload: CreateVacationRequestPayload,
  ): Promise<VacationRecord> {
    const { data } = await api.post("/MpwVacation/RequestMine", payload);
    if (data?.Succeeded === false) {
      throw new Error(data?.Message || "No se pudo registrar la solicitud.");
    }
    return data.Data as VacationRecord;
  },
};
