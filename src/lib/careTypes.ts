export const FOODS = ["Before food", "After food", "Any time"] as const;
export const NEXT_VISITS = ["3 days", "1 week", "1 month", "If needed"] as const;

export type Food = (typeof FOODS)[number];
export type NextVisit = (typeof NEXT_VISITS)[number];

/** What a prescription says about a medicine. */
export interface MedicineLabel {
  /** Brand name */
  name: string;
  /** Not on prescriptions from before the clinic had generic names */
  generic?: string;
  /** Empty for a few, such as some mouthwashes */
  strength: string;
  form: string;
  manufacturer?: string;
}

/** The same columns as the file the clinic imports. */
export interface Medicine extends Required<MedicineLabel> {
  _id: string;
  category: string;
  priority: string;
  use: string;
  caution: string;
  type: string;
  source: string;
  /** Set when a doctor added it for themselves */
  doctorId: string | null;
  /** The name of that doctor, for admins */
  addedBy?: string;
  /** The patient's allergy that speaks against it, when writing for a patient */
  allergy?: string | null;
}

export interface MedicalTest {
  _id: string;
  name: string;
  group: string;
  priority: string;
  category: string;
  purpose: string;
}

/** How to take one medicine. */
export interface Dose {
  medicineId: string;
  amount: string;
  /** Morning, noon and night */
  times: boolean[];
  food: Food;
  /** null until the doctor chooses */
  days: number | null;
}

export interface DraftMedicine extends Dose, MedicineLabel {
  /** The allergy the doctor was warned about and accepted. */
  acceptedAllergy?: string;
}

export interface PrescriptionDraft {
  teeth: number[];
  problem: string;
  medicines: DraftMedicine[];
  testIds: string[];
  advice: string;
  nextVisit: NextVisit;
  reason: string;
}

export interface Health {
  dateOfBirth: string;
  allergies: string[];
  conditions: string;
  dailyMedicines: string;
  isPregnant: boolean;
}

export interface Patient extends Health {
  _id: string;
  name: string;
  phone: string;
  /** False until someone asks, which is not the same as "no allergies". */
  allergiesChecked: boolean;
}

export interface PatientRow extends Patient {
  lastVisit: string | null;
}

export interface Visit {
  _id: string;
  date: string;
  service: string;
  doctorName: string;
  canWrite: boolean;
  prescription: {
    _id: string;
    problem: string;
    medicines: string[];
    tests: string[];
  } | null;
}

export interface TestFile {
  _id: string;
  appointmentId: string;
  name: string;
  format: "jpg" | "png" | "pdf";
  /** Shown on the patient's own prescription page */
  isShared: boolean;
  createdAt: string;
  /** Stops working after two hours */
  url: string;
}

export interface PatientRecord extends Patient {
  files: TestFile[];
  visits: Visit[];
}

export interface PrescriptionStart {
  appointmentId: string;
  serial: number | null;
  date: string;
  service: string;
  notes: string;
  patient: Patient;
  prescriptionId: string | null;
}

/** Everything on the printed page, for staff and for the patient. */
export interface PaperPrescription {
  patient: { name: string; dateOfBirth: string; allergies: string[] };
  doctor: { name: string; specialty: string; registrationNumber: string };
  teeth: number[];
  problem: string;
  medicines: (Dose & MedicineLabel & { days: number })[];
  /** Older prescriptions also say where, and how to prepare */
  tests: { testId: string; name: string; place?: string; preparation?: string }[];
  advice: string;
  nextVisit: NextVisit;
  signedAt: string;
}

/** What a patient sees after opening the private link. */
export interface OpenedPrescription extends PaperPrescription {
  doctorId: string;
  isCorrected: boolean;
  files: Pick<TestFile, "_id" | "name" | "format" | "url">[];
}

export interface Prescription extends PaperPrescription {
  _id: string;
  patientId: string;
  doctorId: string;
  appointmentId: string;
  service: string;
  medicines: (DraftMedicine & { days: number })[];
  /** How to give it to the patient. Null for a copy that was replaced. */
  share: {
    url: string;
    lockedUntil: string | null;
    phone: string;
    email: string;
    isOnQueuePage: boolean;
  } | null;
  serial: number | null;
  visitDate: string | null;
  isCurrent: boolean;
  corrects: string | null;
  correctionReason: string;
  replacedBy: string | null;
  canCorrect: boolean;
}

export interface DoseSet {
  _id: string;
  name: string;
  medicines: Dose[];
}
