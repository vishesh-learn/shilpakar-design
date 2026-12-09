import {
  JobApplicationOrInvitationStatus,
  type ApplicationStatusId,
} from "@/lib/jobStatus";

export interface Applicant {
  id: number;
  name: string;
  skill: string;
  rating: number;
  reviews: number;
  jobs: number;
  experienceYears: number;
  location: string;
  appliedAt: string;
  bidAmount: number;
  bidDuration: string;
  availability: string;
  note: string;
}

export interface ClientConnectionJob {
  title: string;
  description: string;
  amount: string;
  location: string;
  fullAddress: string;
  schedule: string;
}

export const clientConnectionJobs: Record<string, ClientConnectionJob> = {
  "1": {
    title: "House Cleaning",
    description: "Full deep cleaning of a 2BHK apartment, including the kitchen and bathrooms. Cleaning supplies will be provided.",
    amount: "₹600",
    location: "Andheri West, Mumbai",
    fullAddress: "Flat 402, Sunshine Apartments, Andheri West, Mumbai 400058",
    schedule: "Today, 10:30 AM · Estimated completion 2:00 PM",
  },
  "2": {
    title: "Plumbing Repair",
    description: "Fix the leaking kitchen tap and replace the inlet pipe under the sink. Please bring basic tools.",
    amount: "₹450",
    location: "Bandra East, Mumbai",
    fullAddress: "Shop 12, Linking Road, Bandra East, Mumbai 400051",
    schedule: "Today, 1:00 PM · Estimated completion 3:30 PM",
  },
  "3": {
    title: "Wall Painting",
    description: "Repaint the living room and bedroom walls with two coats of emulsion paint. Prepare the walls before painting.",
    amount: "₹1,500",
    location: "Andheri West, Mumbai",
    fullAddress: "Flat 402, Sunshine Apartments, Andheri West, Mumbai 400058",
    schedule: "Flexible start · Posted today at 11:30 AM",
  },
  "4": {
    title: "Furniture Repair",
    description: "Repair a broken wardrobe hinge and fix the loose legs of a dining table. Carpentry experience required.",
    amount: "₹1,000",
    location: "Powai, Mumbai",
    fullAddress: "Villa 7, Hiranandani Gardens, Powai, Mumbai 400076",
    schedule: "Tomorrow, 10:00 AM · Estimated completion flexible",
  },
};

const applicants: Applicant[] = [
  {
    id: 1,
    name: "Deepak Singh",
    skill: "Painter",
    rating: 4.8,
    reviews: 42,
    jobs: 56,
    experienceYears: 8,
    location: "Powai",
    appliedAt: "Today, 12:10 PM",
    bidAmount: 1400,
    bidDuration: "2 days",
    availability: "Can start tomorrow",
    note: "I have 8 years of painting experience. Can start tomorrow.",
  },
  {
    id: 2,
    name: "Manoj Patil",
    skill: "Painter",
    rating: 4.0,
    reviews: 19,
    jobs: 28,
    experienceYears: 5,
    location: "Dadar",
    appliedAt: "Today, 12:45 PM",
    bidAmount: 1500,
    bidDuration: "3 days",
    availability: "Available this week",
    note: "Available this week. Will bring my own brushes and tools.",
  },
  {
    id: 3,
    name: "Vikas Sharma",
    skill: "Helper",
    rating: 3.8,
    reviews: 11,
    jobs: 15,
    experienceYears: 3,
    location: "Thane",
    appliedAt: "Today, 1:20 PM",
    bidAmount: 1200,
    bidDuration: "2 days",
    availability: "Can start tomorrow",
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