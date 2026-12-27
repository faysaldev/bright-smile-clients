"use client";

import PersonCell from "@/src/components/admin/PersonCell";
import { UserRoundPlus } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import Chip from "@/src/components/admin/Chip";
import ConfirmButton from "@/src/components/admin/ConfirmButton";
import Drawer from "@/src/components/admin/Drawer";
import ListState from "@/src/components/admin/ListState";
import PageHeader from "@/src/components/admin/PageHeader";
import Pager from "@/src/components/admin/Pager";
import { usePageNumber } from "@/src/hooks/usePageNumber";
import { AddStaffForm, ResetPasswordForm } from "@/src/components/admin/StaffForms";
import {
  type StaffMember,
  useGetStaffQuery,
  useUpdateStaffMutation,
} from "@/src/redux/features/staff/staffApi";
import { getErrorMessage } from "@/src/lib/errorMessage";
import { ROLE_LABELS } from "@/src/lib/staffAccess";

export default function StaffPage() {
  const { page, openPage } = usePageNumber();
  const { data, currentData, isError, refetch } = useGetStaffQuery(page);
  const staff = data?.items;
  const [updateStaff, { isLoading }] = useUpdateStaffMutation();
  const [isAdding, setIsAdding] = useState(false);
  const [resetting, setResetting] = useState<StaffMember | null>(null);

  const toggle = async ({ _id, name, isActive }: StaffMember) => {
    try {
      await updateStaff({ id: _id, isActive: !isActive }).unwrap();
      toast.success(`${name} ${isActive ? "can no longer log in" : "can log in again"}`);
    } catch (error) {
      toast.error(getErrorMessage(error, "The account did not change. Please try again."));
    }
  };

  return (
    <>
      <PageHeader title="Staff" subtitle="Logins for doctors and reception">
        <button
          type="button"
          onClick={() => setIsAdding(true)}
          className="site-button site-button-sm bg-accent text-white"
        >
          <UserRoundPlus size={18} aria-hidden="true" /> Add staff
        </button>
      </PageHeader>
      {!staff?.length ? (
        <ListState
          isError={isError}
          onRetry={refetch}
          empty={staff && "Nobody else can log in yet. Add a login for reception or a doctor."}
        />
      ) : (
        <div aria-busy={!currentData} className="admin-panel overflow-hidden">
          <table className="admin-table">
            <caption className="sr-only">Staff</caption>
            <thead>
              <tr>
                <th scope="col">Name</th>
                <th scope="col" className="w-28">Role</th>
                <th scope="col">What they can open</th>
                <th scope="col" className="w-32">Account</th>
                <th scope="col" className="w-72"><span className="sr-only">Change</span></th>
              </tr>
            </thead>
            <tbody>
              {staff.map((member) => (
                <tr key={member._id}>
                  <td>
                    <PersonCell name={member.name}>
                      <strong className="block font-semibold">{member.name}</strong>
                      <span className="text-sm text-mute">{member.email}</span>
                    </PersonCell>
                  </td>
                  <td>{ROLE_LABELS[member.role]}</td>
                  <td>
                    {member.role === "doctor"
                      ? `Queue and schedule of ${member.doctor?.name ?? "a deleted doctor"}`
                      : "All queues and bookings"}
                  </td>
                  <td>
                    <Chip tone={member.isActive ? "good" : "calm"}>
                      {member.isActive ? "Active" : "Switched off"}
                    </Chip>
                  </td>
                  <td>
                    <div className="flex flex-wrap items-center gap-2">
                      {member.isActive ? (
                        <>
                          <button
                            type="button"
                            aria-label={`Reset the password of ${member.name}`}
                            onClick={() => setResetting(member)}
                            className="site-button site-button-sm bg-pale"
                          >
                            Reset password
                          </button>
                          <ConfirmButton
                            label="Switch off"
                            confirmLabel="Switch off now"
                            disabled={isLoading}
                            onConfirm={() => toggle(member)}
                          />
                        </>
                      ) : (
                        <button
                          type="button"
                          disabled={isLoading}
                          aria-label={`Switch on the account of ${member.name}`}
                          onClick={() => toggle(member)}
                          className="site-button site-button-sm bg-pale"
                        >
                          Switch on
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <Pager list={data} label="staff" onOpen={openPage} />
      {isAdding && (
        <Drawer title="Add staff" onClose={() => setIsAdding(false)}>
          <AddStaffForm onClose={() => setIsAdding(false)} />
        </Drawer>
      )}
      {resetting && (
        <Drawer title="Reset password" onClose={() => setResetting(null)}>
          <ResetPasswordForm member={resetting} onClose={() => setResetting(null)} />
        </Drawer>
      )}
    </>
  );
}
