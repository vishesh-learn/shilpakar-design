import React, { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { toast } from "sonner";
import { Briefcase, CalendarDays, Check, Clock3, MapPin, Star, X } from "lucide-react";
import AppButton from "@/components/AppButton";
import AppCard from "@/components/AppCard";
import ScreenHeader from "@/components/ScreenHeader";
import { useSimulatedAction } from "@/hooks/useSimulatedLoading";
import {
  clientConnectionJobs,
  getApplicant,
  getApplicationDecision,
  saveApplicationDecision,
} from "@/lib/clientJobConnections";
import {
  JobApplicationOrInvitationStatus,
  type ApplicationStatusId,
} from "@/lib/jobStatus";

const ClientApplicationDetails: React.FC = () => {
  const navigate = useNavigate();
  const { id, applicationId } = useParams();
  const jobId = id ?? "3";
  const applicantId = Number(applicationId);
  const applicant = Number.isFinite(applicantId) ? getApplicant(jobId, applicantId) : undefined;
  const job = clientConnectionJobs[jobId];
  const jobBudget = Number(job?.amount.replace(/[^\d]/g, "") ?? 0);
  const bidDifference = applicant ? applicant.bidAmount - jobBudget : 0;
  const formatRupees = (amount: number) => `₹${amount.toLocaleString("en-IN")}`;
  const [decision, setDecision] = useState<ApplicationStatusId>(
    applicant ? getApplicationDecision(jobId, applicant.id) : JobApplicationOrInvitationStatus.pending.id,
  );
  const [saving, runDecision] = useSimulatedAction(900);

  const handleDecision = (nextDecision: ApplicationStatusId) => {
    if (!applicant || saving || decision !== JobApplicationOrInvitationStatus.pending.id) return;

    runDecision(() => {
      saveApplicationDecision(jobId, applicant.id, nextDecision);
      setDecision(nextDecision);
      if (nextDecision === JobApplicationOrInvitationStatus.accepted.id) {
        toast.success(`${applicant.name} assigned to this job`, {
          description: "They'll be notified and can start as scheduled.",
        });
      } else {
        toast(`${applicant.name}'s application declined`);
      }
      navigate(`/client/workers?invite=${jobId}&tab=applications`);
    });
  };

  if (!applicant) {
    return (
      <div className="mobile-container bg-background min-h-screen">
        <ScreenHeader title="Application" />
        <div className="px-5 py-8 space-y-4">
          <p className="text-center text-muted-foreground">This application could not be found.</p>
          <AppButton onClick={() => navigate(`/client/workers?invite=${jobId}&tab=applications`)}>
            Back to applications
          </AppButton>
        </div>
      </div>
    );
  }

  const status = Object.values(JobApplicationOrInvitationStatus).find((item) => item.id === decision)
    ?? JobApplicationOrInvitationStatus.pending;
  const isPending = decision === JobApplicationOrInvitationStatus.pending.id;

  return (
    <div className="mobile-container bg-background min-h-screen">
      <ScreenHeader title="Application" />

      <div className="px-5 py-4 pb-8 space-y-4 animate-fade-in">
        {job && (
          <AppCard className="space-y-4">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-start gap-3 min-w-0">
                <div className="w-10 h-10 rounded-lg bg-accent text-primary flex items-center justify-center shrink-0">
                  <Briefcase size={19} />
                </div>
                <div className="min-w-0">
                  <h2 className="font-bold text-foreground text-lg">{job.title}</h2>
                  <p className="text-sm text-muted-foreground">Client budget</p>
                </div>
              </div>
              <span className="font-bold text-primary text-lg shrink-0">{job.amount}</span>
            </div>
            <p className="text-sm leading-relaxed text-foreground">{job.description}</p>
            <div className="border-t border-border pt-3 space-y-3">
              <div className="flex items-start gap-2 text-sm">
                <MapPin size={17} className="text-primary shrink-0 mt-0.5" />
                <div>
                  <p className="font-medium text-foreground">{job.location}</p>
                  <p className="text-xs text-muted-foreground">{job.fullAddress}</p>
                </div>
              </div>
              <div className="flex items-start gap-2 text-sm text-foreground">
                <CalendarDays size={17} className="text-primary shrink-0 mt-0.5" />
                <span>{job.schedule}</span>
              </div>
            </div>
          </AppCard>
        )}

        <AppCard className="space-y-4">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-full bg-accent flex items-center justify-center shrink-0">
              <span className="text-primary font-bold text-lg">
                {applicant.name.split(" ").map((part) => part[0]).join("")}
              </span>
            </div>
            <div className="min-w-0 flex-1">
              <h3 className="font-bold text-foreground text-lg">{applicant.name}</h3>
              <span className="inline-block mt-1 bg-accent text-accent-foreground text-xs font-medium px-2 py-0.5 rounded-full">
                {applicant.skill}
              </span>
            </div>
          </div>

          <div className="grid grid-cols-3 divide-x divide-border border-y border-border py-3 text-center">
            <div className="px-1">
              <p className="flex items-center justify-center gap-1 font-bold text-foreground">
                <Star size={14} className="text-warning" fill="currentColor" /> {applicant.rating}
              </p>
              <p className="mt-1 text-xs text-muted-foreground">{applicant.reviews} reviews</p>
            </div>
            <div className="px-1">
              <p className="font-bold text-foreground">{applicant.jobs}</p>
              <p className="mt-1 text-xs text-muted-foreground">Jobs done</p>
            </div>
            <div className="px-1">
              <p className="font-bold text-foreground">{applicant.experienceYears} yrs</p>
              <p className="mt-1 text-xs text-muted-foreground">Experience</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-muted-foreground">
            <span className="flex items-center gap-1"><MapPin size={14} /> {applicant.location}</span>
            <span>Applied {applicant.appliedAt}</span>
          </div>
        </AppCard>

        <AppCard className="space-y-4">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-sm font-semibold text-muted-foreground">Worker's bid</p>
              <p className="mt-1 text-2xl font-bold text-foreground">{formatRupees(applicant.bidAmount)}</p>
            </div>
            <span className="rounded-full bg-accent px-3 py-1 text-xs font-semibold text-accent-foreground">
              {bidDifference < 0
                ? `${formatRupees(Math.abs(bidDifference))} under budget`
                : bidDifference > 0
                  ? `${formatRupees(bidDifference)} over budget`
                  : "Within budget"}
            </span>
          </div>
          <div className="grid grid-cols-2 gap-3 border-t border-border pt-3">
            <div className="flex items-start gap-2 text-sm">
              <Clock3 size={16} className="text-primary shrink-0 mt-0.5" />
              <div>
                <p className="text-xs text-muted-foreground">Estimated time</p>
                <p className="font-medium text-foreground">{applicant.bidDuration}</p>
              </div>
            </div>
            <div className="flex items-start gap-2 text-sm">
              <CalendarDays size={16} className="text-primary shrink-0 mt-0.5" />
              <div>
                <p className="text-xs text-muted-foreground">Availability</p>
                <p className="font-medium text-foreground">{applicant.availability}</p>
              </div>
            </div>
          </div>
          <div className="border-t border-border pt-3">
            <p className="text-xs font-semibold uppercase text-muted-foreground">Worker's message</p>
            <p className="mt-1 text-sm leading-relaxed text-foreground">{applicant.note}</p>
          </div>
        </AppCard>

        {isPending ? (
          <div className="flex gap-3">
            <AppButton
              variant="outline"
              size="md"
              className="whitespace-nowrap text-sm"
              loading={saving}
              onClick={() => handleDecision(JobApplicationOrInvitationStatus.declined.id)}
            >
              <X size={17} /> {saving ? "Declining" : "Decline"}
            </AppButton>
            <AppButton
              variant="success"
              size="md"
              className="whitespace-nowrap text-sm"
              loading={saving}
              onClick={() => handleDecision(JobApplicationOrInvitationStatus.accepted.id)}
            >
              <Check size={17} /> {saving ? "Assigning" : "Assign worker"}
            </AppButton>
          </div>
        ) : (
          <div className="space-y-3">
            <div className="flex items-center justify-center gap-2 rounded-xl bg-muted py-3 font-semibold text-foreground" role="status">
              {decision === JobApplicationOrInvitationStatus.accepted.id ? <Check size={18} /> : <X size={18} />}
              {status.label}
            </div>
            <AppButton variant="outline" onClick={() => navigate(`/client/workers?invite=${jobId}&tab=applications`)}>
              Back to applications
            </AppButton>
          </div>
        )}
      </div>
    </div>
  );
};

export default ClientApplicationDetails;