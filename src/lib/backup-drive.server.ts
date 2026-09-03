// Server-only Google Drive uploader for UNITED 42 backups.
// Active only once the Google Drive connector is linked to the project
// (which provides GOOGLE_DRIVE_API_KEY alongside LOVABLE_API_KEY).

const GATEWAY = "https://connector-gateway.lovable.dev/google_drive";

function creds() {
  const lovableKey = process.env["LOVABLE_API_KEY"];
  const driveKey = process.env["GOOGLE_DRIVE_API_KEY"];
  if (!lovableKey || !driveKey) return null;
  return { lovableKey, driveKey };
}

export function isDriveConfigured(): boolean {
  return creds() !== null;
}

function headers(c: { lovableKey: string; driveKey: string }, extra?: Record<string, string>) {
  return {
    Authorization: `Bearer ${c.lovableKey}`,
    "X-Connection-Api-Key": c.driveKey,
    ...(extra ?? {}),
  };
}

async function ensureFolder(
  c: { lovableKey: string; driveKey: string },
  name: string,
  parentId?: string,
): Promise<string> {
  const q = [
    `name='${name.replace(/'/g, "\\'")}'`,
    "mimeType='application/vnd.google-apps.folder'",
    "trashed=false",
    parentId ? `'${parentId}' in parents` : null,
  ]
    .filter(Boolean)
    .join(" and ");

  const search = await fetch(
    `${GATEWAY}/drive/v3/files?q=${encodeURIComponent(q)}&fields=files(id,name)`,
    { headers: headers(c) },
  );
  if (!search.ok) {
    const body = await search.text();
    throw new Error(`Drive folder lookup failed [${search.status}]: ${body}`);
  }
  const found = (await search.json())?.files?.[0]?.id as string | undefined;
  if (found) return found;

  const create = await fetch(`${GATEWAY}/drive/v3/files?fields=id`, {
    method: "POST",
    headers: headers(c, { "Content-Type": "application/json" }),
    body: JSON.stringify({
      name,
      mimeType: "application/vnd.google-apps.folder",
      ...(parentId ? { parents: [parentId] } : {}),
    }),
  });
  if (!create.ok) {
    const body = await create.text();
    throw new Error(`Drive folder create failed [${create.status}]: ${body}`);
  }
  return (await create.json()).id as string;
}

export async function uploadBackupToDrive(
  fileName: string,
  archive: Uint8Array,
): Promise<{ fileId: string; folderId: string }> {
  const c = creds();
  if (!c) throw new Error("Google Drive connector is not linked to this project.");

  const rootId = await ensureFolder(c, "United42-Backups");
  const dayId = await ensureFolder(
    c,
    new Date().toISOString().slice(0, 10),
    rootId,
  );

  const boundary = `u42-${crypto.randomUUID()}`;
  const meta = JSON.stringify({ name: fileName, parents: [dayId] });
  const head = new TextEncoder().encode(
    `--${boundary}\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n${meta}\r\n--${boundary}\r\nContent-Type: application/zip\r\n\r\n`,
  );
  const tail = new TextEncoder().encode(`\r\n--${boundary}--\r\n`);
  const body = new Uint8Array(head.length + archive.length + tail.length);
  body.set(head, 0);
  body.set(archive, head.length);
  body.set(tail, head.length + archive.length);

  const res = await fetch(
    "https://connector-gateway.lovable.dev/google_drive/upload/drive/v3/files?uploadType=multipart&fields=id",
    {
      method: "POST",
      headers: headers(c, {
        "Content-Type": `multipart/related; boundary=${boundary}`,
      }),
      body,
    },
  );
  if (!res.ok) {
    const text = await res.text();
    throw new Error(`Drive upload failed [${res.status}]: ${text}`);
  }
  const fileId = (await res.json()).id as string;
  return { fileId, folderId: dayId };
}
