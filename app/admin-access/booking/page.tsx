"use client";

import PersonCell from "@/src/components/admin/PersonCell";
import { CalendarPlus } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import AddBookingForm from "@/src/components/admin/AddBookingForm";
import BookingChip from "@/src/components/admin/BookingChip";
import BookingDetails from "@/src/components/admin/BookingDetails";
import ConfirmButton from "@/src/components/admin/ConfirmButton";
import Drawer from "@/src/components/admin/Drawer";
import Filters from "@/src/components/admin/Filters";
import ListState from "@/src/components/admin/ListState";
import PageHeader from "@/src/components/admin/PageHeader";
import {
  useDeleteAppointmentMutation,
  useGetAllAppointmentsQuery,
  useUpdateAppointmentStatusMutation,
} from "@/src/redux/features/appointments/appointmentsApi";
import { selectCurrentUser } from "@/src/redux/features/auth/authSlice";
import { useAppSelector } from "@/src/redux/hooks";
import type { Booking, BookingStatus } from "@/src/lib/adminTypes";
import { formatAppointmentWeekday } from "@/src/lib/appointmentDate";
import { getErrorMessage } from "@/src/lib/errorMessage";
import { copyTrackingLink } from "@/src/lib/trackingLink";

const FILTERS = ["All", "Pending", "Confirmed", "Completed", "Cancelled"] as const;
const ROWS = 50;

export default function BookingsPage() {
  const isAdmin = useAppSelector(selectCurrentUser)?.role === "admin";
  const [filter, setFilter] = useState<(typeof FILTERS)[number]>("All");
  const [search, setSearch] = useState("");
  const [rows, setRows] = useState(ROWS);
  const [isAdding, setIsAdding] = useState(false);
  const [openId, setOpenId] = useState<string | null>(null);

  const { data: bookings, isError, refetch } = useGetAllAppointmentsQuery(
    {},
    { refetchOnMountOrArgChange: true, pollingInterval: 60000 },
  );
  const [updateStatus, { isLoading: isUpdating }] = useUpdateAppointmentStatusMutation();
  const [deleteBooking, { isLoading: isDeleting }] = useDeleteAppointmentMutation();
  const isBusy = isUpdating || isDeleting;

  const pending = bookings?.filter(({ status }) => status === "Pending").length ?? 0;
  const text = search.trim().toLowerCase();
  const shown = bookings?.filter(
    ({ status, patientInfo }) =>
      (filter === "All" || status === filter) &&
      [patientInfo.name, patientInfo.email, patientInfo.phone].some((value) =>
        value?.toLowerCase().includes(text),
      ),
  );
  const open = bookings?.find(({ _id }) => _id === openId);

  const change = async ({ _id, patientInfo }: Booking, status: BookingStatus) => {
    try {
      await updateStatus({ id: _id, status }).unwrap();
      toast.success(`The booking of ${patientInfo.name} is ${status.toLowerCase()}`);
    } catch (error) {
      toast.error(getErrorMessage(error, "The booking did not change. Please try again."));
    }
  };

  const remove = async ({ _id, patientInfo }: Booking) => {
    try {
      await deleteBooking({ id: _id }).unwrap();
      toast.success(`The booking of ${patientInfo.name} is deleted`);
    } catch (error) {
      toast.error(getErrorMessage(error, "The booking was not deleted. Please try again."));
    }
  };

  return (
    <>
      <PageHeader
        title="Bookings"
        subtitle={
          bookings &&
          (pending === 0
            ? "None are waiting for you to confirm"
            : `${pending} ${pending === 1 ? "is" : "are"} waiting for you to confirm`)
        }
      >
        <button
          type="button"
          onClick={() => setIsAdding(true)}
          className="site-button site-button-sm bg-accent text-white"
        >
          <CalendarPlus size={18} aria-hidden="true" /> Add booking
        </button>
      </PageHeader>
      <Filters
        label="Status"
        options={FILTERS}
        value={filter}
        onChange={setFilter}
        search={search}
        onSearch={setSearch}
        searchLabel="Search by patient"
      />
      {!shown?.length ? (
        <ListState
          isError={isError}
          onRetry={refetch}
          empty={
            shown &&
            (bookings?.length ? "No booking matches this search." : "There are no bookings yet.")
          }
        />
      ) : (
        <div className="admin-panel overflow-hidden">
          <table className="admin-table">
            <caption className="sr-only">Bookings</caption>
            <thead>
              <tr>
                <th scope="col">Patient</th>
                <th scope="col">Treatment</th>
                <th scope="col" className="w-36">When</th>
                <th scope="col" className="w-32">Status</th>
                <th scope="col" className="w-60">Action</th>
              </tr>
            </thead>
            <tbody>
              {shown.slice(0, rows).map((booking) => {
                const { _id, patientInfo, status, trackingToken } = booking;
                return (
                  <tr key={_id}>
                    <td>
                      <PersonCell name={patientInfo.name}>
                        <button
                          type="button"
                          onClick={() => setOpenId(_id)}
                          className="block max-w-full text-left font-semibold underline-offset-4 hover:underline"
                        >
                          {patientInfo.name}
                        </button>
                        <span className="text-sm text-mute">{patientInfo.email || patientInfo.phone}</span>
                      </PersonCell>
                    </td>
                    <td>
                      <span className="block">{booking.serviceId?.title ?? "Deleted treatment"}</span>
                      <span className="text-sm text-mute">{booking.doctorId?.name ?? "Deleted doctor"}</span>
                    </td>
                    <td>
                      <span className="block">{formatAppointmentWeekday(booking.date)}</span>
                      <span className="text-sm text-mute">
                        {booking.isWalkIn ? "Walk in" : booking.timeSlot}
                      </span>
                    </td>
                    <td><BookingChip status={status} /></td>
                    <td>
                      <div className="flex flex-wrap items-center gap-2">
                        {status === "Pending" && (
                          <>
                            <button
                              type="button"
                              disabled={isBusy}
                              onClick={() => change(booking, "Confirmed")}
                              className="site-button site-button-sm bg-accent text-white"
                            >
                              Confirm
                            </button>
                            <ConfirmButton
                              label="Cancel"
                              confirmLabel="Cancel booking"
                              disabled={isBusy}
                              onConfirm={() => change(booking, "Cancelled")}
                              className="site-button site-button-sm bg-pale"
                            />
                          </>
                        )}
                        {status === "Confirmed" && (
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => change(booking, "Completed")}
                            className="site-button site-button-sm bg-pale"
                          >
                            Complete
                          </button>
                        )}
                        {status === "Confirmed" && trackingToken && (
                          <button
                            type="button"
                            aria-label={`Copy the queue link for ${patientInfo.name}`}
                            onClick={() => copyTrackingLink(trackingToken)}
                            className="text-button"
                          >
                            Copy link
                          </button>
                        )}
                        {isAdmin && ["Completed", "Cancelled"].includes(status) && (
                          <ConfirmButton
                            label="Delete"
                            confirmLabel="Delete booking"
                            disabled={isBusy}
                            onConfirm={() => remove(booking)}
                          />
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
      {!!shown && shown.length > rows && (
        <button
          type="button"
          onClick={() => setRows(rows + ROWS)}
          className="site-button site-button-sm mt-4 bg-white"
        >
          Show more bookings
        </button>
      )}

      {isAdding && (
        <Drawer title="Add a booking" onClose={() => setIsAdding(false)}>
          <AddBookingForm onClose={() => setIsAdding(false)} />
        </Drawer>
      )}
      {open && (
        <Drawer title={open.patientInfo.name} onClose={() => setOpenId(null)}>
          <BookingDetails booking={open} />
          {open.status === "Confirmed" && (
            <ConfirmButton
              label="Cancel this booking"
              confirmLabel="Cancel booking"
              disabled={isBusy}
              onConfirm={() => {
                setOpenId(null);
                change(open, "Cancelled");
              }}
              className="text-button self-start text-wine"
            />
          )}
        </Drawer>
      )}
    </>
  );
}
