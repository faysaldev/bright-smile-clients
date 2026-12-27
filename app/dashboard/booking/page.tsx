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
import Pager from "@/src/components/admin/Pager";
import {
  useDeleteAppointmentMutation,
  useGetBookingsQuery,
  useUpdateAppointmentStatusMutation,
} from "@/src/redux/features/appointments/appointmentsApi";
import { selectCurrentUser } from "@/src/redux/features/auth/authSlice";
import { useAppSelector } from "@/src/redux/hooks";
import { useDelayed } from "@/src/hooks/useDelayed";
import { usePageNumber } from "@/src/hooks/usePageNumber";
import type { Booking, BookingStatus } from "@/src/lib/adminTypes";
import { formatAppointmentWeekday } from "@/src/lib/appointmentDate";
import { getErrorMessage } from "@/src/lib/errorMessage";
import { copyTrackingLink } from "@/src/lib/trackingLink";

const FILTERS = ["All", "Pending", "Confirmed", "Completed", "Cancelled"] as const;

export default function BookingsPage() {
  const isAdmin = useAppSelector(selectCurrentUser)?.role === "admin";
  const [filter, setFilter] = useState<(typeof FILTERS)[number]>("All");
  const [search, setSearch] = useState("");
  const [isAdding, setIsAdding] = useState(false);
  const [opened, setOpened] = useState<Booking | null>(null);
  const { page, openPage, startAgain } = usePageNumber();
  const text = useDelayed(search.trim());

  const { data, currentData, isError, refetch } = useGetBookingsQuery(
    {
      page,
      ...(filter !== "All" && { status: filter }),
      ...(text && { search: text }),
    },
    { refetchOnMountOrArgChange: true, pollingInterval: 60000 },
  );
  const [updateStatus, { isLoading: isUpdating }] = useUpdateAppointmentStatusMutation();
  const [deleteBooking, { isLoading: isDeleting }] = useDeleteAppointmentMutation();
  const isBusy = isUpdating || isDeleting;

  const bookings = data?.items;
  const pending = data?.pending ?? 0;
  // It can move to another page while someone is reading it
  const open = opened && (bookings?.find(({ _id }) => _id === opened._id) ?? opened);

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
        onChange={(value) => {
          setFilter(value);
          startAgain();
        }}
        search={search}
        onSearch={(value) => {
          setSearch(value);
          startAgain();
        }}
        searchLabel="Search by patient"
      />
      {!bookings?.length ? (
        <ListState
          isError={isError}
          onRetry={refetch}
          empty={
            bookings &&
            (text || filter !== "All" ? "No booking matches this search." : "There are no bookings yet.")
          }
        />
      ) : (
        <div aria-busy={!currentData} className="admin-panel overflow-hidden">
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
              {bookings.map((booking) => {
                const { _id, patientInfo, status, trackingToken } = booking;
                return (
                  <tr key={_id}>
                    <td>
                      <PersonCell name={patientInfo.name}>
                        <button
                          type="button"
                          onClick={() => setOpened(booking)}
                          className="tap-name block max-w-full text-left font-semibold underline-offset-4 hover:underline"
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
      <Pager list={data} label="bookings" onOpen={openPage} />

      {isAdding && (
        <Drawer title="Add a booking" onClose={() => setIsAdding(false)}>
          <AddBookingForm onClose={() => setIsAdding(false)} />
        </Drawer>
      )}
      {open && (
        <Drawer title={open.patientInfo.name} onClose={() => setOpened(null)}>
          <BookingDetails booking={open} />
          {open.status === "Confirmed" && (
            <ConfirmButton
              label="Cancel this booking"
              confirmLabel="Cancel booking"
              disabled={isBusy}
              onConfirm={() => {
                setOpened(null);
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
