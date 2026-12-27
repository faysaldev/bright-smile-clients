"use client";

import { useEffect, useRef, useState } from "react";
import ReactQuill from "react-quill-new";
import FormError from "@/src/components/admin/FormError";
import { usePictureUpload } from "@/src/components/admin/PictureField";
import { cn } from "@/src/lib/utils";

const MODULES = { toolbar: false };

const TOOLS = [
  { label: "Heading", format: "header", value: 2 },
  { label: "Bold", format: "bold", value: true },
  { label: "List", format: "list", value: "bullet" },
] as const;

const toolClass = (isOn: boolean) =>
  cn("site-button site-button-sm", isOn ? "bg-foreground text-white" : "bg-white");

/** The text of an article, drawn as it looks on the website. */
export default function ArticleText({
  value,
  onChange,
}: {
  value: string;
  onChange: (html: string) => void;
}) {
  const quill = useRef<ReactQuill>(null);
  const [formats, setFormats] = useState<Record<string, unknown>>({});
  const [link, setLink] = useState<string | null>(null);
  const [linkError, setLinkError] = useState("");
  const { upload, isUploading, error } = usePictureUpload();

  useEffect(() => {
    const { root } = quill.current!.getEditor();
    root.classList.add("article");
    root.setAttribute("role", "textbox");
    root.setAttribute("aria-multiline", "true");
    root.setAttribute("aria-label", "Article text");
  }, []);

  const readFormats = () => {
    const editor = quill.current?.getEditor();
    // Without a selection the last known formats stay
    if (editor?.getSelection()) setFormats(editor.getFormat());
  };

  const toggle = (format: string, next: unknown) => {
    const editor = quill.current!.getEditor();
    editor.focus();
    editor.format(format, editor.getFormat()[format] === next ? false : next, "user");
    readFormats();
  };

  const startLink = () => {
    const editor = quill.current!.getEditor();
    const selection = editor.getSelection(true);
    setLinkError(
      selection.length || editor.getFormat().link ? "" : "Select the words for the link first.",
    );
    setLink(String(editor.getFormat().link ?? ""));
  };

  const saveLink = (address: string) => {
    const editor = quill.current!.getEditor();
    editor.focus();
    if (address && !/^(https?:|mailto:|tel:|\/)/i.test(address)) address = `https://${address}`;
    editor.format("link", address || false, "user");
    setLink(null);
    readFormats();
  };

  const addPicture = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const input = event.target;
    const editor = quill.current!.getEditor();
    // After the selected words, or at the end
    const selection = editor.getSelection();
    const position = selection
      ? selection.index + selection.length
      : editor.getLength() - 1;
    const url = input.files?.[0] && (await upload(input.files[0]));
    input.value = "";
    if (url) editor.insertEmbed(position, "image", url, "user");
  };

  return (
    <div className="editor">
      <div className="sticky top-3 z-10 my-6 flex flex-col gap-2 rounded-2xl border border-line bg-pale p-2 shadow-xs">
        <div role="toolbar" aria-label="Text style" className="flex flex-wrap gap-1.5">
          {TOOLS.map(({ label, format, value: on }) => (
            <button
              key={label}
              type="button"
              aria-pressed={formats[format] === on}
              // Keeps the selection in the text
              onMouseDown={(event) => event.preventDefault()}
              onClick={() => toggle(format, on)}
              className={toolClass(formats[format] === on)}
            >
              {label}
            </button>
          ))}
          <button
            type="button"
            aria-pressed={!!formats.link}
            aria-expanded={link !== null}
            onMouseDown={(event) => event.preventDefault()}
            onClick={startLink}
            className={toolClass(!!formats.link)}
          >
            Link
          </button>
          <label className="site-button site-button-sm cursor-pointer bg-white has-focus-visible:outline-3">
            {isUploading ? "Saving picture" : "Picture"}
            <input type="file" accept="image/*" disabled={isUploading} onChange={addPicture} className="sr-only" />
          </label>
        </div>
        {link !== null &&
          (linkError ? (
            <p role="alert" className="px-2 py-1.5 text-sm">{linkError}</p>
          ) : (
            <form
              onSubmit={(event) => {
                event.preventDefault();
                saveLink(link.trim());
              }}
              className="flex flex-wrap gap-1.5"
            >
              <input
                type="text"
                inputMode="url"
                autoFocus
                aria-label="Web address"
                placeholder="www.example.com"
                value={link}
                onChange={(event) => setLink(event.target.value)}
                className="field min-h-11 flex-1 basis-60 py-2"
              />
              <button type="submit" className="site-button site-button-sm bg-foreground text-white">
                Save link
              </button>
              {!!formats.link && (
                <button type="button" onClick={() => saveLink("")} className="site-button site-button-sm bg-white">
                  Remove link
                </button>
              )}
            </form>
          ))}
      </div>
      <FormError message={error} />
      <ReactQuill
        ref={quill}
        theme="default"
        modules={MODULES}
        defaultValue={value}
        placeholder="Write the article here"
        onChange={(html) => {
          onChange(html);
          readFormats();
        }}
        onChangeSelection={() => {
          readFormats();
          if (linkError) setLink(null);
        }}
        className="max-w-170"
      />
    </div>
  );
}
