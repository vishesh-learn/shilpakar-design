import React, { useMemo, useState } from "react";
import { useLocation, useNavigate, useParams, useSearchParams } from "react-router-dom";
import ScreenHeader from "@/components/ScreenHeader";
import AppCard from "@/components/AppCard";
import AppButton from "@/components/AppButton";
import BottomNav from "@/components/BottomNav";
import { SkeletonList } from "@/components/Skeleton";
import { useSimulatedLoading } from "@/hooks/useSimulatedLoading";
import { Star, MapPin, Plus, Check, Briefcase, Loader2, Search, AlertCircle, ChevronRight, Clock } from "lucide-react";
import { toast } from "sonner";
import { getApplicantsForJob, clientConnectionJobs, loadApplicationDecisions } from "@/lib/clientJobConnections";
import { JobApplicationOrInvitationStatus } from "@/lib/jobStatus";
import {
  canShowWorkerInClientDirectory,
  getWorkerAccess,
  isExactWorkerContactSearch,
  loadWorkerBillingRecord,
} from "@/lib/workerBilling";

const workers = [
  { id: 1, name: "Ramesh Kumar", skill: "Electrician", rating: 4.5, jobs: 47, location: "Andheri", email: "ramesh.kumar@example.com", phone: "+91 98765 43210" },
  { id: 2, name: "Sunil Yadav", skill: "Plumber", rating: 4.2, jobs: 32, location: "Bandra", email: "sunil.yadav@example.com", phone: "+91 98765 43211" },
  { id: 3, name: "Deepak Singh", skill: "Carpenter", rating: 4.8, jobs: 56, location: "Powai", email: "deepak.singh@example.com", phone: "+91 98765 43212" },
  { id: 4, name: "Manoj Patil", skill: "Mason", rating: 4.0, jobs: 28, location: "Dadar", email: "manoj.patil@example.com", phone: "+91 98765 43213" },
  { id: 5, name: "Vikas Sharma", skill: "Helper", rating: 3.8, jobs: 15, location: "Thane", email: "vikas.sharma@example.com", phone: "+91 98765 43214" },
];

const WorkerList: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { id: routeJobId } = useParams();
  const [searchParams] = useSearchParams();
  const inviteJobId = searchParams.get("invite") ?? (location.pathname.startsWith("/client/active-job/") ? routeJobId ?? null : null);
  const inviteJob = inviteJobId ? clientConnectionJobs[inviteJobId] : undefined;
  const inviteMode = Boolean(inviteJobId && inviteJob);
  const showApplications = searchParams.get("tab") === "applications" || location.pathname.endsWith("/applications");
  const [query, setQuery] = useState("");
  const [invited, setInvited] = useState<number[]>([]);
  const [invitingId, setInvitingId] = useState<number | null>(null);
  const loading = useSimulatedLoading();
  const overdueWorkerAccess = getWorkerAccess(loadWorkerBillingRecord());
  const visibleWorkers = useMemo(
    () => workers.filter((worker) => {
      const access = worker.id === 1
        ? overdueWorkerAccess
        : { ...overdueWorkerAccess, canBeListed: true };
      return canShowWorkerInClientDirectory(access, {
        query,
        name: worker.name,
        email: worker.email,
        phone: worker.phone,
        inviteMode,
      });
    }),
    [inviteMode, overdueWorkerAccess, query],
  );
  const applicants = inviteJobId ? getApplicantsForJob(inviteJobId) : [];
  const decisions = inviteJobId ? loadApplicationDecisions(inviteJobId) : {};
  const pendingApplications = applicants.filter(
    (applicant) => (decisions[applicant.id] ?? JobApplicationOrInvitationStatus.pending.id) === JobApplicationOrInvitationStatus.pending.id,
  ).length;

  const openConnectionsTab = (tab: "invite" | "applications") => {
    if (!inviteJobId) return;
    navigate(`/client/workers?invite=${inviteJobId}&tab=${tab}`);
  };

  const handleInvite = (e: React.MouseEvent, workerId: number, workerName: string) => {
    e.stopPropagation();
    if (invited.includes(workerId) || invitingId !== null) return;
    setInvitingId(workerId);
    window.setTimeout(() => {
      setInvitingId(null);
      setInvited((prev) => [...prev, workerId]);
      toast.success(`Invite sent to ${workerName}`, {
        description: inviteJob ? `For "${inviteJob.title}"` : undefined,
      });
    }, 700);
  };

  return (
    <div className="mobile-container bg-background min-h-screen pb-24">
      <ScreenHeader title={inviteMode ? "Job Connections" : "Workers Nearby"} showBack={inviteMode} />

      {inviteJob && (
        <div className="sticky top-[65px] z-20 w-full bg-primary text-primary-foreground border-b border-primary/40 shadow-md">
          <div className="flex items-center gap-3 px-5 py-3">
            <div className="w-9 h-9 rounded-lg bg-primary-foreground/15 flex items-center justify-center shrink-0">
              <Briefcase className="text-primary-foreground" size={18} />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-[10px] font-bold uppercase tracking-wider text-primary-foreground/70">Inviting for</p>
              <h3 className="font-bold leading-tight truncate">{inviteJob.title}</h3>
              <p className="text-[11px] text-primary-foreground/70 truncate">{inviteJob.location}</p>
            </div>
            <p className="font-bold leading-tight shrink-0">{inviteJob.amount}</p>
          </div>
        </div>
      )}

      {inviteMode && (
        <div className="px-5 pt-4">
          <div className="grid grid-cols-2 rounded-xl bg-muted p-1" role="tablist" aria-label="Job connections">
            <AppButton
              type="button"
              role="tab"
              aria-selected={showApplications}
              variant="ghost"
              size="sm"
              fullWidth={false}
              onClick={() => openConnectionsTab("applications")}
              className={`min-h-11 flex-1 rounded-lg px-3 text-sm ${showApplications ? "bg-card text-primary shadow-sm" : "text-muted-foreground"}`}
            >
              Applications <span>{pendingApplications}</span>
            </AppButton>
            <AppButton
              type="button"
              role="tab"
              aria-selected={!showApplications}
              variant="ghost"
              size="sm"
              fullWidth={false}
              onClick={() => openConnectionsTab("invite")}
              className={`min-h-11 flex-1 rounded-lg px-3 text-sm ${!showApplications ? "bg-card text-primary shadow-sm" : "text-muted-foreground"}`}
            >
              Invite <span>{workers.length}</span>
            </AppButton>
          </div>
        </div>
      )}

      {!inviteJob && (
        <div className="px-5 pt-4 space-y-3">
          <label className="flex items-center gap-3 rounded-xl border border-border bg-card px-4 py-3 focus-within:border-primary">
            <Search className="text-muted-foreground shrink-0" size={18} />
            <input
              aria-label="Search workers by name, phone, or email"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search workers by name, phone, or email"
              className="w-full bg-transparent text-foreground placeholder:text-muted-foreground outline-none text-sm"
            />
          </label>
          {!overdueWorkerAccess.canBeListed && (
            <div className="flex items-start gap-2 text-sm text-muted-foreground" role="status">
              <AlertCircle size={17} className="text-warning shrink-0 mt-0.5" />
              <p>One worker has paused public listing. Search using their exact phone number or email to find them.</p>
            </div>
          )}
        </div>
      )}

      <div className="px-5 py-4 space-y-3 animate-fade-in">
        {loading ? <SkeletonList count={inviteMode && showApplications ? 3 : 5} /> : inviteMode && showApplications ? (
          applicants.length === 0 ? (
            <p className="py-8 text-center text-sm text-muted-foreground">No applications for this job yet.</p>
          ) : applicants.map((applicant) => {
            const decision = decisions[applicant.id] ?? JobApplicationOrInvitationStatus.pending.id;
            const isPending = decision === JobApplicationOrInvitationStatus.pending.id;
            return (
              <button
                key={applicant.id}
                type="button"
                onClick={() => navigate(`/client/active-job/${inviteJobId}/applications/${applicant.id}`)}
                aria-label={`Review ${applicant.name}'s application`}
                className="w-full text-left"
              >
                <AppCard className="flex items-center gap-4 transition-colors hover:border-primary/40">
                  <div className="w-14 h-14 rounded-full bg-accent flex items-center justify-center flex-shrink-0">
                    <span className="text-primary font-bold text-lg">{applicant.name.split(" ").map((part) => part[0]).join("")}</span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="font-bold text-foreground">{applicant.name}</h3>
                      {!isPending && <span className="text-xs font-semibold text-muted-foreground">{JobApplicationOrInvitationStatus[decision].label}</span>}
                    </div>
                    <div className="flex flex-wrap gap-1.5 mt-1">
                      <span className="bg-accent text-accent-foreground text-xs font-medium px-2 py-0.5 rounded-full">{applicant.skill}</span>
                    </div>
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 mt-2 text-sm text-muted-foreground">
                      <span className="flex items-center gap-1"><Star size={12} className="text-warning" fill="currentColor" /> {applicant.rating}</span>
                      <span>{applicant.jobs} jobs</span>
                      <span className="flex items-center gap-1"><MapPin size={12} /> {applicant.location}</span>
                      <span className="flex items-center gap-1"><Clock size={12} /> {applicant.appliedAt}</span>
                    </div>
                  </div>
                  <ChevronRight className="text-muted-foreground shrink-0" size={18} />
                </AppCard>
              </button>
            );
          })
        ) : visibleWorkers.length === 0 ? (
          <p className="py-8 text-center text-sm text-muted-foreground">No workers match this search.</p>
        ) : visibleWorkers.map((w) => {
          const isInvited = invited.includes(w.id);
          return (
            <AppCard key={w.id} onClick={() => navigate(`/client/worker/${w.id}`, {
              state: {
                foundByContact: isExactWorkerContactSearch(query, w.email, w.phone),
                inviteMode,
              },
            })}>
              <div className="flex items-center gap-4">
                <div className="w-14 h-14 rounded-full bg-accent flex items-center justify-center flex-shrink-0">
                  <span className="text-primary font-bold text-lg">{w.name.split(" ").map(n => n[0]).join("")}</span>
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="font-bold text-foreground">{w.name}</h3>
                  <span className="bg-accent text-accent-foreground text-xs font-medium px-2 py-0.5 rounded-full">{w.skill}</span>
                  <div className="flex items-center gap-3 mt-1 text-sm text-muted-foreground">
                    <span className="flex items-center gap-1"><Star size={12} className="text-warning" fill="currentColor" /> {w.rating}</span>
                    <span>{w.jobs} jobs</span>
                    <span className="flex items-center gap-1"><MapPin size={12} /> {w.location}</span>
                  </div>
                </div>
                {inviteMode && (
                  <button
                    onClick={(e) => handleInvite(e, w.id, w.name)}
                    disabled={isInvited || invitingId === w.id}
                    aria-busy={invitingId === w.id || undefined}
                    aria-label={isInvited ? `Invited ${w.name}` : `Invite ${w.name}`}
                    className={`w-11 h-11 rounded-full flex items-center justify-center shrink-0 transition-all duration-200 ${
                      isInvited
                        ? "bg-success text-success-foreground"
                        : "bg-primary text-primary-foreground hover:opacity-90 active:scale-90"
                    }`}
                  >
                    {isInvited ? (
                      <Check size={20} />
                    ) : invitingId === w.id ? (
                      <Loader2 size={20} className="animate-spin" aria-hidden="true" />
                    ) : (
                      <Plus size={20} />
                    )}
                  </button>
                )}
              </div>
            </AppCard>
          );
        })}
      </div>
      {!inviteMode && <BottomNav type="client" />}
    </div>
  );
};

export default WorkerList;
