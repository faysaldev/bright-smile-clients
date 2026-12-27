"use client";

import { MailOpen } from "lucide-react";
import { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { toast } from "sonner";
import Chip from "@/src/components/admin/Chip";
import ConfirmButton from "@/src/components/admin/ConfirmButton";
import FormError from "@/src/components/admin/FormError";
import ListState from "@/src/components/admin/ListState";
import PageHeader from "@/src/components/admin/PageHeader";
import {
  useDeleteInquiryMutation,
  useReplyToInquiryMutation,
  useUpdateInquiryStatusMutation,
  useViewInquiriesQuery,
} from "@/src/redux/features/contact/contactApi";
import type { Message } from "@/src/lib/adminTypes";
import { formatPastDay, formatTime } from "@/src/lib/appointmentDate";
import { getErrorMessage } from "@/src/lib/errorMessage";
import { getText } from "@/src/lib/formText";
import { cn } from "@/src/lib/utils";

const formatMoment = (moment: string) => {
  const day = formatPastDay(moment);
  return day === "Today" ? formatTime(moment) : day.split(", ").at(-1);
};

function Messages() {
  const router = useRouter();
  const openId = useSearchParams().get("message");
  const { data: messages, isError, refetch } = useViewInquiriesQuery(undefined, {
    refetchOnMountOrArgChange: true,
  });
  const unread = messages?.filter(({ status }) => status === "unread").length ?? 0;
  const open = messages?.find(({ _id }) => _id === openId);

  const show = (id?: string) =>
    router.replace(`/admin-access/contact${id ? `?message=${id}` : ""}`, { scroll: false });

  return (
    <>
      <PageHeader
        title="Messages"
        subtitle={messages && (unread ? `${unread} you have not read` : "You have read them all")}
      />
      {!messages?.length ? (
        <ListState
          isError={isError}
          onRetry={refetch}
          empty={messages && "Messages from the contact page arrive here. There are none yet."}
        />
      ) : (
        <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,4fr)_minmax(0,7fr)]">
          <ul className={cn("admin-panel overflow-hidden lg:max-h-[calc(100dvh-9rem)] lg:overflow-y-auto", open && "max-lg:hidden")}>
            {messages.map(({ _id, name, subject, status, createdAt }) => (
              <li key={_id} className="border-line not-first:border-t">
                <button
                  type="button"
                  aria-current={_id === openId || undefined}
                  onClick={() => show(_id)}
                  className={cn(
                    "flex w-full items-start justify-between gap-4 px-5 py-4 text-left -outline-offset-3! transition-colors duration-300",
                    _id === openId ? "bg-pale inset-ring-2 inset-ring-accent" : "hover:bg-sand",
                  )}
                >
                  <span className="min-w-0">
                    <span className={cn("block truncate", status === "unread" && "font-semibold")}>
                      {name}
                      {status === "unread" && <span className="sr-only">, not read</span>}
                    </span>
                    <span className="block truncate text-sm text-mute">{subject}</span>
                  </span>
                  <span className="flex shrink-0 flex-col items-end gap-1.5 text-sm text-mute">
                    {formatMoment(createdAt)}
                    {status === "unread" && <span aria-hidden="true" className="size-2.5 rounded-full bg-accent" />}
                  </span>
                </button>
              </li>
            ))}
          </ul>
          {open ? (
            <OpenMessage key={open._id} message={open} onClose={() => show()} />
          ) : (
            <p className="admin-panel flex min-h-100 flex-col gap-4 items-center justify-center p-8 text-center text-mute max-lg:hidden">
              <MailOpen size={52} strokeWidth={1.4} aria-hidden="true" className="text-accent" />
              Choose a message to read it.
            </p>
          )}
        </div>
      )}
    </>
  );
}

function OpenMessage({ message, onClose }: { message: Message; onClose: () => void }) {
  const { _id, name, email, phone, subject, status } = message;
  const [updateStatus, { isLoading: isUpdating }] = useUpdateInquiryStatusMutation();
  const [sendReply, { isLoading: isSending }] = useReplyToInquiryMutation();
  const [deleteMessage, { isLoading: isDeleting }] = useDeleteInquiryMutation();
  const [isReplying, setIsReplying] = useState(false);
  const [error, setError] = useState("");
  const isDone = status === "replied";
  const isBusy = isUpdating || isSending || isDeleting;

  // Opening a message is reading it
  useEffect(() => {
    if (status === "unread") updateStatus({ id: _id, status: "read" });
  }, [_id, status, updateStatus]);

  const setStatus = async (next: Message["status"]) => {
    try {
      await updateStatus({ id: _id, status: next }).unwrap();
    } catch (failure) {
      toast.error(getErrorMessage(failure, "The message did not change. Please try again."));
    }
  };

  const handleReply = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const reply = getText(new FormData(event.currentTarget), "reply");
    setError("");
    try {
      await sendReply({ id: _id, reply }).unwrap();
      toast.success(`Your reply to ${name} is sent`);
      setIsReplying(false);
    } catch (failure) {
      setError(getErrorMessage(failure, "The reply was not sent. Please try again."));
    }
  };

  const remove = async () => {
    try {
      await deleteMessage(_id).unwrap();
      toast.success("The message is deleted");
      onClose();
    } catch (failure) {
      toast.error(getErrorMessage(failure, "The message was not deleted. Please try again."));
    }
  };

  return (
    <article
      className="admin-panel flex min-h-100 flex-col gap-6 p-[clamp(1.25rem,3vw,2.5rem)]"
    >
      <button type="button" onClick={onClose} className="site-button site-button-sm self-start bg-pale lg:hidden">
        All messages
      </button>
      <header>
        <div className="flex flex-wrap items-start justify-between gap-3">
          <h2 className="min-w-0 text-2xl font-semibold tracking-tight wrap-break-word">{subject}</h2>
          {isDone && <Chip tone="calm">Done</Chip>}
        </div>
        <p className="mt-2 text-[15px] wrap-break-word text-mute">
          {[name, email, phone].filter(Boolean).join(", ")}
        </p>
      </header>
      <p className="max-w-160 flex-1 text-lg leading-relaxed wrap-break-word whitespace-pre-wrap">
        {message.message}
      </p>
      {isReplying ? (
        <form onSubmit={handleReply} className="flex flex-col gap-4">
          <label className="field-label">
            Your reply to {email}
            <textarea name="reply" rows={6} required autoFocus className="field" />
          </label>
          <FormError message={error} />
          <div className="flex flex-wrap gap-2">
            <button type="submit" disabled={isBusy} className="site-button site-button-sm bg-accent text-white">
              {isSending ? "Sending" : "Send reply"}
            </button>
            <button type="button" onClick={() => setIsReplying(false)} className="site-button site-button-sm bg-pale">
              Cancel
            </button>
          </div>
        </form>
      ) : (
        <div className="flex flex-wrap items-center gap-2">
          <button type="button" onClick={() => setIsReplying(true)} className="site-button site-button-sm bg-accent text-white">
            Reply by email
          </button>
          <button
            type="button"
            disabled={isBusy}
            onClick={() => setStatus(isDone ? "read" : "replied")}
            className="site-button site-button-sm bg-pale"
          >
            {isDone ? "Open again" : "Mark as done"}
          </button>
          <ConfirmButton label="Delete" confirmLabel="Delete message" disabled={isBusy} onConfirm={remove} />
        </div>
      )}
    </article>
  );
}

export default function MessagesPage() {
  return (
    <Suspense>
      <Messages />
    </Suspense>
  );
}
