import { auth } from "@/lib/auth";

const MAX_AVATAR_SIZE = 5 * 1024 * 1024;
const allowedImageTypes = new Set([
  "image/gif",
  "image/jpeg",
  "image/png",
  "image/webp",
]);

function hasValidImageSignature(bytes, type) {
  if (type === "image/jpeg") {
    return bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
  }

  if (type === "image/png") {
    return (
      bytes[0] === 0x89 &&
      bytes[1] === 0x50 &&
      bytes[2] === 0x4e &&
      bytes[3] === 0x47 &&
      bytes[4] === 0x0d &&
      bytes[5] === 0x0a &&
      bytes[6] === 0x1a &&
      bytes[7] === 0x0a
    );
  }

  if (type === "image/gif") {
    const signature = new TextDecoder().decode(bytes.slice(0, 6));
    return signature === "GIF87a" || signature === "GIF89a";
  }

  if (type === "image/webp") {
    return (
      new TextDecoder().decode(bytes.slice(0, 4)) === "RIFF" &&
      new TextDecoder().decode(bytes.slice(8, 12)) === "WEBP"
    );
  }

  return false;
}

export async function POST(request) {
  const origin = request.headers.get("origin");
  if (origin && origin !== new URL(request.url).origin) {
    return Response.json({ error: "Invalid request origin." }, { status: 403 });
  }

  const session = await auth.api.getSession({ headers: request.headers });
  if (!session) {
    return Response.json({ error: "Sign in before uploading an avatar." }, {
      status: 401,
    });
  }

  const apiKey = process.env.IMGBB_API_KEY;
  if (!apiKey) {
    return Response.json(
      { error: "Avatar uploads are not configured on the server." },
      { status: 503 },
    );
  }

  const formData = await request.formData();
  const file = formData.get("avatar");

  if (typeof File === "undefined" || !(file instanceof File)) {
    return Response.json({ error: "Choose an image to upload." }, { status: 400 });
  }

  if (!allowedImageTypes.has(file.type)) {
    return Response.json(
      { error: "Choose a PNG, JPEG, GIF, or WebP image." },
      { status: 415 },
    );
  }

  if (file.size === 0 || file.size > MAX_AVATAR_SIZE) {
    return Response.json(
      { error: "Avatar images must be between 1 byte and 5 MB." },
      { status: 413 },
    );
  }

  const signature = new Uint8Array(
    await file.slice(0, 12).arrayBuffer(),
  );
  if (!hasValidImageSignature(signature, file.type)) {
    return Response.json(
      { error: "The selected file is not a valid supported image." },
      { status: 415 },
    );
  }

  const uploadForm = new FormData();
  uploadForm.append("image", file, file.name);
  const uploadUrl = new URL("https://api.imgbb.com/1/upload");
  uploadUrl.searchParams.set("key", apiKey);

  let uploadResponse;
  try {
    uploadResponse = await fetch(uploadUrl, {
      method: "POST",
      body: uploadForm,
    });
  } catch {
    return Response.json(
      { error: "Avatar upload service could not be reached. Try again." },
      { status: 502 },
    );
  }

  let uploadResult;
  try {
    uploadResult = await uploadResponse.json();
  } catch {
    return Response.json(
      { error: "Avatar upload service returned an invalid response." },
      { status: 502 },
    );
  }

  if (
    !uploadResponse.ok ||
    uploadResult?.success !== true ||
    typeof uploadResult.data?.url !== "string"
  ) {
    return Response.json(
      { error: "Avatar upload failed. Check your ImageBB configuration and retry." },
      { status: 502 },
    );
  }

  return Response.json({ url: uploadResult.data.url });
}
