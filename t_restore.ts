import { verifyBackup, previewRestore, runRestore } from "./src/lib/backup-engine.server";
const id = process.argv[2]!;
console.log("verify:", await verifyBackup(id).then(r => ({valid:r.valid, msg:r.message})));
const p = await previewRestore(id);
console.log("preview sample:", p.rows.filter(r=>r.inBackup>0).slice(0,5));
const r = await runRestore({ backupId: id, mode: "full", actorEmail: "verification-test" });
console.log("restore:", r.status, "pre:", r.summary["pre_restore_backup_id"]);
