export const TRAINING_STATUS = {
  PENDING: 1,
  CONFIRMED: 2,
  DECLINED: 3,
  CANCELLED: 4,
} as const;

export type TrainingStatus =
  (typeof TRAINING_STATUS)[keyof typeof TRAINING_STATUS];

export const DECLINE_REASON_OPTIONS = [
  "Cruce de horario / turno laboral",
  "Descanso médico / Permiso de salud",
  "Trabajo en campo / Comisión asignada",
  "Motivos personales justificados",
  "Otro motivo",
] as const;

export interface TrainingSession {
  TnsID: number | null;
  TnsNumber: number | null;
  TnsTitle: string | null;
  TnsTopicName: string | null;
  TnsStartDateTime: string | null;
  TnsEndDateTime: string | null;
  TnsRecordingUrl: string | null;
  TsiInstructorName: string | null;
  instructors: string[];
  TnsHasSurvey: boolean;
  TnsHasExam: boolean;
  TnsExamScore: number | null;
  TnsExamPassed: boolean | null;
}

export interface TrainingExamQuestion {
  TeqID: number;
  TnsID: number;
  TeqQuestion: string;
  options: string[];
  TeqPoints: number;
  TeqOrder: number;
}

export interface TrainingExamAttemptResult {
  TeaID: number;
  TeaScore: number;
  TeaMaxScore: number;
  TeaPassed: boolean;
}

export interface CertificateSigners {
  Signer1: { Name: string; Title: string; FilID: number | null };
  Signer2: { Name: string; Title: string; FilID: number | null };
}

export interface TrainingSessionLink {
  TslID: number;
  TnsID: number;
  TslTitle: string;
  TslUrl: string;
  TslType: number;
}

export interface TrainingInvitation {
  TnpID: number;
  TneID: number;
  TneName: string;
  TneDescription: string | null;
  TneEventTypeName: string | null;
  TneModalityName: string | null;
  TneStatus: number;
  TnpRegistrationStatus: number;
  TnpConfirmedAt: string | null;
  TnpDeclineReason: string | null;
  TnpDeclineComment: string | null;
  TneStartDate: string | null;
  TneEndDate: string | null;
  TneConfirmationDeadline: string | null;
  TneFlyerFilID: number | null;
  TsiInstructorName: string | null;
  TneLocation: string | null;
  TneVirtualLink: string | null;
  TnpHasSurvey: boolean;
  TnpCertificateFilID: number | null;
  TnpCertificateIssuedAt: string | null;
  TnpVerificationCode: string | null;
  TnpPersonName: string | null;
  TnpDocumentNumber: string | null;
  TnpAreaName: string | null;
  TnpPositionName: string | null;
  TneTotalHours: number;
  sessions: TrainingSession[];
}

export interface TrainingAttendance {
  TnaID: number;
  TnsID: number;
  TnpID: number;
  TnaAttended: boolean;
  TnaCheckInAt: string | null;
  TnaNotes: string | null;
  TneName: string;
  TnsStartDateTime: string | null;
  TnsEndDateTime: string | null;
  TnpPersonName: string | null;
  TneFlyerFilID: number | null;
  TsiInstructorName: string | null;
  TneLocation: string | null;
}

export interface TrainingEventFile {
  TefID: number;
  TneID: number;
  FilID: number;
  TefIsFlyer: boolean;
  TefFileName: string | null;
}

export interface TrainingSurveyAnswers {
  TnpID: number;
  TnsID: number | null;
  TnvObjectivesMet: boolean;
  TnvExamplesWereUseful: boolean;
  TnvTopicsWereCovered: boolean;
  TnvUsefulForWork: boolean;
  TnvTimeWasSufficient: boolean;
  TnvComments: string | null;
}

export interface TrainingFilePreview {
  uri: string;
  mimeType: string;
  isImage: boolean;
}

export type TrainingSegment = "invitations" | "upcoming" | "history";
