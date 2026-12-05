import React from "react";
import { useNavigate } from "react-router-dom";
import { ArrowRight, Building2, IndianRupee, Phone, ShieldCheck, Wrench, type LucideIcon } from "lucide-react";
import AppButton from "@/components/AppButton";
import LanguageSwitcher from "@/components/LanguageSwitcher";
import logoWhite from "@/assets/logo-white.png";
import {
  clearDemoAccountSelection,
  demoAccounts,
  selectDemoAccount,
  type DemoAccountId,
} from "@/lib/demoAccounts";

const accountIcons: Record<DemoAccountId, LucideIcon> = {
  "worker-active": Wrench,
  "worker-overdue": IndianRupee,
  "client-hiring": Building2,
  "admin-operations": ShieldCheck,
};

const AccountChooser: React.FC = () => {
  const navigate = useNavigate();

  const openAccount = (id: DemoAccountId) => {
    if (selectDemoAccount(id)) navigate("/splash");
  };

  const continueWithPhone = () => {
    clearDemoAccountSelection();
    navigate("/splash");
  };

  return (
    <div className="mobile-container min-h-screen bg-background px-5 pt-12 pb-5 md:pt-5 flex flex-col">
      <header className="flex items-start justify-between gap-3 pb-5">
        <div className="flex items-center gap-3 min-w-0">
          <img src={logoWhite} alt="Shilpakar" className="w-12 h-12 shrink-0 rounded-xl bg-primary p-1" />
          <div className="min-w-0">
            <p className="text-xs font-bold uppercase text-primary">SHILPAKAR</p>
            <h1 className="text-xl font-bold text-foreground">Choose an account</h1>
            <p className="text-xs text-muted-foreground">Test profiles</p>
          </div>
        </div>
        <LanguageSwitcher />
      </header>

      <main className="flex-1 space-y-3">
        {demoAccounts.map((account) => {
          const Icon = accountIcons[account.id];
          return (
            <AppButton
              key={account.id}
              variant="outline"
              size="md"
              onClick={() => openAccount(account.id)}
              className="min-h-[76px] !justify-start !rounded-xl !border-border !bg-card !px-4 !py-3 !text-foreground hover:!bg-accent"
            >
              <span className="flex w-full items-center gap-3 text-left">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-accent text-accent-foreground">
                  <Icon size={19} aria-hidden="true" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-semibold text-foreground">
                    {account.displayName}
                  </span>
                  <span className="block truncate text-xs font-normal text-muted-foreground">
                    {account.scenario}
                  </span>
                </span>
                <ArrowRight size={17} className="shrink-0 text-muted-foreground" aria-hidden="true" />
              </span>
            </AppButton>
          );
        })}
      </main>

      <div className="pt-4">
        <AppButton variant="ghost" size="md" onClick={continueWithPhone}>
          <Phone size={17} aria-hidden="true" />
          Continue with phone
        </AppButton>
      </div>
    </div>
  );
};

export default AccountChooser;