import {
  getMonthKey,
  WORKER_BILLING_STORAGE_KEY,
  type WorkerBillingRecord,
} from "@/lib/workerBilling";

export const DEMO_ACCOUNT_STORAGE_KEY = "shilpakar-demo-account";

export const demoAccounts = [
  {
    id: "worker-active",
    role: "worker",
    displayName: "Ramesh Kumar",
    scenario: "Active jobs and invitations",
    destination: "/worker/dashboard",
  },
  {
    id: "worker-overdue",
    role: "worker",
    displayName: "Ramesh Kumar",
    scenario: "Monthly bill overdue",
    destination: "/worker/dashboard",
  },
  {
    id: "client-hiring",
    role: "client",
    displayName: "Anil Sharma",
    scenario: "Jobs, applicants, and ratings",
    destination: "/client/dashboard",
  },
  {
    id: "admin-operations",
    role: "admin",
    displayName: "Platform admin",
    scenario: "Workers, clients, and reports",
    destination: "/admin",
  },
] as const;

export type DemoAccountId = (typeof demoAccounts)[number]["id"];

export const getDemoAccount = (id: string | null) =>
  demoAccounts.find((account) => account.id === id);

export const clearDemoAccountSelection = () => {
  try {
    localStorage.removeItem(DEMO_ACCOUNT_STORAGE_KEY);
  } catch {
    // The app can continue to phone onboarding when browser storage is unavailable.
  }
};

export const selectDemoAccount = (id: string, now = new Date()) => {
  const account = getDemoAccount(id);
  if (!account) return undefined;

  try {
    localStorage.setItem("userRole", account.role);
    localStorage.setItem(DEMO_ACCOUNT_STORAGE_KEY, account.id);

    if (account.role === "worker") {
      const assignedMonth = account.id === "worker-overdue"
        ? new Date(now.getFullYear(), now.getMonth() - 2, 1)
        : new Date(now.getFullYear(), now.getMonth(), 1);
      const billingRecord: WorkerBillingRecord = {
        assignedMonths: [getMonthKey(assignedMonth)],
        paidMonths: [],
      };
      localStorage.setItem(WORKER_BILLING_STORAGE_KEY, JSON.stringify(billingRecord));
    }
  } catch {
    // Demo navigation still works if browser storage is unavailable.
  }

  return account;
};