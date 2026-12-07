import React, { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { toast } from "sonner";
import { Briefcase, Check, MapPin, Star, X } from "lucide-react";
import AppButton from "@/components/AppButton";
import AppCard from "@/components/AppCard";
import BottomNav from "@/components/BottomNav";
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
        toast.success(`${applicant.name} accepted for this job`, {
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
      <div className="mobile-container bg-background min-h-screen pb-28">
        <ScreenHeader title="Application" />
        <div className="px-5 py-8 space-y-4">
          <p className="text-center text-muted-foreground">This application could not be found.</p>
          <AppButton onClick={() => navigate(`/client/workers?invite=${jobId}&tab=applications`)}>
            Back to applications
          </AppButton>
        </div>
        <BottomNav type="client" />
      </div>
    );
  }

  const status = Object.values(JobApplicationOrInvitationStatus).find((item) => item.id === decision)
    ?? JobApplicationOrInvitationStatus.pending;
  const isPending = decision === JobApplicationOrInvitationStatus.pending.id;

  return (
    <div className="mobile-container bg-background min-h-screen pb-28">
      <ScreenHeader title="Application" />

      <div className="bg-primary text-primary-foreground px-5 py-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-primary-foreground/15 flex items-center justify-center shrink-0">
            <Briefcase size={19} />
          </div>
          <div className="flex-1 min-w-0">
            <h2 className="font-bold truncate">{job?.title ?? "Job"}</h2>
            <p className="text-sm text-primary-foreground/75 truncate">{job?.location ?? ""}</p>
          </div>
          {job && <span className="font-bold shrink-0">{job.amount}</span>}
        </div>
      </div>

      <div className="px-5 py-4 space-y-4 animate-fade-in">
        <AppCard className="space-y-4">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-full bg-accent flex items-center justify-center shrink-0">
              <span className="text-primary font-bold text-xl">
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

          <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-muted-foreground">
            <span className="flex items-center gap-1"><Star size={14} className="text-warning" fill="currentColor" /> {applicant.rating}</span>
            <span>{applicant.jobs} jobs</span>
            <span className="flex items-center gap-1"><MapPin size={14} /> {applicant.location}</span>
            <span>Applied {applicant.appliedAt}</span>
          </div>

          <div className="border-t border-border pt-4">
            <p className="text-xs font-semibold uppercase text-muted-foreground">Message</p>
            <p className="mt-1 text-sm leading-relaxed text-foreground">{applicant.note}</p>
          </div>
        </AppCard>

        {isPending ? (
          <div className="flex gap-3">
            <AppButton
              variant="outline"
              loading={saving}
              onClick={() => handleDecision(JobApplicationOrInvitationStatus.declined.id)}
            >
              <X size={17} /> {saving ? "Declining" : "Decline"}
            </AppButton>
            <AppButton
              variant="success"
              loading={saving}
              onClick={() => handleDecision(JobApplicationOrInvitationStatus.accepted.id)}
            >
              <Check size={17} /> {saving ? "Approving" : "Approve"}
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

      <BottomNav type="client" />
    </div>
  );
};

export default ClientApplicationDetails;