"use client";

import { useState } from "react";
import Image from "next/image";
import FormError from "@/src/components/admin/FormError";
import { useUploadFileMutation } from "@/src/redux/features/assets/assetsApi";
import { getErrorMessage } from "@/src/lib/errorMessage";
import { cn } from "@/src/lib/utils";

/** Uploads one picture and hands back its address. */
export const usePictureUpload = () => {
  const [uploadFile, { isLoading }] = useUploadFileMutation();
  const [error, setError] = useState("");

  const upload = async (file: File) => {
    const form = new FormData();
    form.append("file", file);
    setError("");
    try {
      const url = (await uploadFile(form).unwrap()).data?.url;
      if (url) return url;
      setError("The picture could not be saved. Please try again.");
    } catch (failure) {
      setError(getErrorMessage(failure, "The picture could not be saved. Please try again."));
    }
    return null;
  };
  return { upload, isUploading: isLoading, error };
};

export default function PictureField({
  label,
  value,
  onChange,
  className = "aspect-video",
}: {
  label: string;
  value: string;
  onChange: (url: string) => void;
  /** The shape of the picture */
  className?: string;
}) {
  const { upload, isUploading, error } = usePictureUpload();

  const handleChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const input = event.target;
    const url = input.files?.[0] && (await upload(input.files[0]));
    input.value = "";
    if (url) onChange(url);
  };

  return (
    <div className="flex flex-col gap-2">
      <label className="group flex cursor-pointer flex-col gap-2 text-sm font-semibold">
        {label}
        <span
          className={cn(
            "relative flex items-center justify-center overflow-hidden rounded-xl bg-pale font-normal text-mute",
            "group-has-focus-visible:outline-3 group-has-focus-visible:outline-offset-3 group-has-focus-visible:outline-foreground",
            className,
          )}
        >
          {value && <Image src={value} alt="" fill sizes="480px" className="object-cover" />}
          <span className="site-button site-button-sm relative bg-white text-foreground">
            {isUploading ? "Saving picture" : value ? "Change picture" : "Choose picture"}
          </span>
        </span>
        <input type="file" accept="image/*" disabled={isUploading} onChange={handleChange} className="sr-only" />
      </label>
      <FormError message={error} />
    </div>
  );
}
