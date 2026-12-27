const MAX_BYTES = 4 * 1024 * 1024;
const MAX_SIDE = 3000;
const QUALITIES = [0.92, 0.8, 0.65];

/**
 * The server takes files up to 4 MB. Phone photos are often larger, so they
 * are made smaller first. A PDF cannot be, so that one is refused.
 */
export const prepareTestFile = async (file: File): Promise<File> => {
  const isPicture = ["image/jpeg", "image/png"].includes(file.type);
  if (!isPicture && file.type !== "application/pdf") {
    throw new Error("Choose a JPG, PNG or PDF file.");
  }
  if (file.size <= MAX_BYTES) return file;
  if (!isPicture) throw new Error("This PDF is over 4 MB. Save it smaller, or as pictures.");

  const picture = await createImageBitmap(file).catch(() => {
    throw new Error("This picture could not be opened.");
  });
  const scale = Math.min(1, MAX_SIDE / Math.max(picture.width, picture.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(picture.width * scale);
  canvas.height = Math.round(picture.height * scale);
  const context = canvas.getContext("2d")!;
  // JPG has no see through parts, and black would look like part of an X-ray
  context.fillStyle = "#fff";
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.drawImage(picture, 0, 0, canvas.width, canvas.height);
  picture.close();

  for (const quality of QUALITIES) {
    const blob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob(resolve, "image/jpeg", quality),
    );
    if (blob && blob.size <= MAX_BYTES) {
      return new File([blob], "picture.jpg", { type: "image/jpeg" });
    }
  }
  throw new Error("This picture is too large. Choose one under 4 MB.");
};
