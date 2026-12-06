import {
  JobApplicationOrInvitationStatus,
  type ApplicationStatusId,
} from "@/lib/jobStatus";

export interface Applicant {
  id: number;
  name: string;
  skill: string;
  rating: number;
  jobs: number;
  location: string;
  appliedAt: string;
  note: string;
}

export interface ClientConnectionJob {
  title: string;
  amount: string;
  location: string;
}

export const clientConnectionJobs: Record<string, ClientConnectionJob> = {
  "1": { title: "House Cleaning", amount: "₹600", location: "Andheri West, Mumbai" },
  "2": { title: "Plumbing Repair", amount: "₹450", location: "Bandra East, Mumbai" },
  "3": { title: "Wall Painting", amount: "₹1,500", location: "Andheri West, Mumbai" },
  "4": { title: "Furniture Repair", amount: "₹1,000", location: "Powai, Mumbai" },
};

const applicants: Applicant[] = [
  {
    id: 1,
    name: "Deepak Singh",
    skill: "Painter",
    rating: 4.8,
    jobs: 56,
    location: "Powai",
    appliedAt: "Today, 12:10 PM",
    note: "I have 8 years of painting experience. Can start tomorrow.",
  },
  {
    id: 2,
    name: "Manoj Patil",
    skill: "Painter",
    rating: 4.0,
    jobs: 28,
    location: "Dadar",
    appliedAt: "Today, 12:45 PM",
    note: "Available this week. Will bring my own brushes and tools.",
  },
  {
    id: 3,
    name: "Vikas Sharma",
    skill: "Helper",
    rating: 3.8,
    jobs: 15,
    location: "Thane",
    appliedAt: "Today, 1:20 PM",
    note: "Can assist with wall prep and painting.",
  },
];

const storageKey = (jobId: string) => `client-job-application-decisions-${jobId}`;

export const getApplicantsForJob = (_jobId: string): Applicant[] => applicants;

export const getApplicant = (jobId: string, applicantId: number): Applicant | undefined =>
  getApplicantsForJob(jobId).find((applicant) => applicant.id === applicantId);

export const loadApplicationDecisions = (jobId: string): Record<number, ApplicationStatusId> => {
  if (typeof window === "undefined") return {};

  try {
    const stored = window.sessionStorage.getItem(storageKey(jobId));
    if (!stored) return {};

    const parsed: unknown = JSON.parse(stored);
    if (typeof parsed !== "object" || parsed === null || Array.isArray(parsed)) return {};

    const validStatuses = new Set(
      Object.values(JobApplicationOrInvitationStatus).map((status) => status.id),
    );
    return Object.fromEntries(
      Object.entries(parsed).flatMap(([id, status]) =>
        typeof status === "string" && validStatuses.has(status as ApplicationStatusId)
          ? [[Number(id), status as ApplicationStatusId]]
          : [],
      ),
    );
  } catch {
    return {};
  }
};

export const saveApplicationDecision = (
  jobId: string,
  applicantId: number,
  status: ApplicationStatusId,
) => {
  if (typeof window === "undefined") return;

  try {
    const decisions = loadApplicationDecisions(jobId);
    window.sessionStorage.setItem(
      storageKey(jobId),
      JSON.stringify({ ...decisions, [applicantId]: status }),
    );
  } catch {
    // The decision remains visible for the current screen even if browser storage is unavailable.
  }
};

export const getApplicationDecision = (
  jobId: string,
  applicantId: number,
): ApplicationStatusId =>
  loadApplicationDecisions(jobId)[applicantId] ?? JobApplicationOrInvitationStatus.pending.id;