import { beforeEach, describe, expect, it } from "vitest";
import {
  DEMO_ACCOUNT_STORAGE_KEY,
  demoAccounts,
  selectDemoAccount,
} from "@/lib/demoAccounts";
import {
  getWorkerAccess,
  getWorkerBills,
  WORKER_BILLING_STORAGE_KEY,
  type WorkerBillingRecord,
} from "@/lib/workerBilling";

beforeEach(() => {
  localStorage.clear();
});

describe("ready-to-use demo accounts", () => {
  it("opens each role at its main screen without using setup routes", () => {
    expect(demoAccounts.map((account) => account.destination)).toEqual([
      "/worker/dashboard",
      "/worker/dashboard",
      "/client/dashboard",
      "/admin",
    ]);
    expect(demoAccounts.some((account) => account.destination.endsWith("/setup"))).toBe(false);
  });

  it("saves the selected client role and account for direct entry", () => {
    const account = selectDemoAccount("client-hiring");

    expect(account?.destination).toBe("/client/dashboard");
    expect(localStorage.getItem("userRole")).toBe("client");
    expect(localStorage.getItem(DEMO_ACCOUNT_STORAGE_KEY)).toBe("client-hiring");
  });

  it("seeds an active worker assignment in the current month", () => {
    const now = new Date(2026, 3, 11);
    selectDemoAccount("worker-active", now);
    const stored = localStorage.getItem(WORKER_BILLING_STORAGE_KEY);
    const record = stored ? JSON.parse(stored) as WorkerBillingRecord : undefined;

    expect(record?.assignedMonths).toEqual(["2026-04"]);
    expect(record?.paidMonths).toEqual([]);
    expect(getWorkerBills(record ?? { assignedMonths: [], paidMonths: [] }, now)).toEqual([]);
  });

  it("seeds an overdue worker bill so paid-service restrictions can be tested", () => {
    const now = new Date(2026, 3, 11);
    selectDemoAccount("worker-overdue", now);
    const stored = localStorage.getItem(WORKER_BILLING_STORAGE_KEY);
    const record = stored ? JSON.parse(stored) as WorkerBillingRecord : { assignedMonths: [], paidMonths: [] };
    const bills = getWorkerBills(record, now);
    const access = getWorkerAccess(record, now);

    expect(bills[0]?.month).toBe("2026-02");
    expect(bills[0]?.overdue).toBe(true);
    expect(access.canBeListed).toBe(false);
    expect(access.canApplyForJobs).toBe(false);
    expect(access.canReceiveInvitations).toBe(true);
    expect(access.canAcceptInvitations).toBe(true);
  });
});