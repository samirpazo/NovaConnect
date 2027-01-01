export interface VacationSummary {
  AgrID: number;
  TotalEarned: number;
  TotalTaken: number;
  TotalPending: number;
  HasRightToVacation: boolean;
}

export interface VacationPeriod {
  VpeID: number;
  AgrID: number;
  VpeYear: number;
  VpePeriodName: string;
  VpeDaysEarned: number;
  VpeDaysTaken: number;
  VpeDaysPending: number;
  VpeDaysSold: number;
  VpeDaysAccumulatedIn: number;
  VpeDaysTransferredOut: number;
}

export interface VacationRecord {
  VacID: number;
  AgrID: number;
  VpeID: number | null;
  VacStartDate: string;
  VacEndDate: string;
  VacReturnDate?: string | null;
  VacDays: number;
  VacStatus: number;
  VacStatusName?: string | null;
  VacBallotNumber?: string | null;
  VacPaymentMode: number;
  VacPaymentModeName?: string | null;
  VacNotes?: string | null;
  VpePeriodName?: string | null;
}

export interface CreateVacationRequestPayload {
  VpeID?: number | null;
  VacStartDate: string;
  VacDays: number;
  VacPaymentMode: number;
  VacNotes?: string | null;
}
