# GIS administration rollout

- Database migrations already applied to GIS_SRTA: gis_admin_access_audit_restore and gis_sync_all_workflow_stages. SQL here is a reference, not a migration to rerun.
- Single-admin access enforced by RLS on project, parcel, workflow, audit and the three application Storage buckets. Source-file bucket is private. Existing projects use signed links.
- Workflow event is the authoritative stage. Admin may choose any stage with a note. Closed syncs to completed; reopening/rejection syncs to pending. Existing history prevents deleting a project with workflow events.
- Work center: pending approval/rejection/reopen are in-app notices, refreshed every minute while visible. No email/push or cross-user routing yet.
- ZIP backup: all three application buckets plus five database tables, checksum per file. Recommended to pause editing while exporting. Keep ZIP securely offline. Browser limit 500 MB.
- Restore: checks file hashes, restores only missing files and missing project/parcel rows. Existing conflicting files are not overwritten; database row inserts are atomic. File uploads are separate, so a failed restore can leave uploaded files and may be retried. Audit and workflow history remain in the archive and are not replayed. No automated scheduled backup.
- SQL smoke test uses rollback, not production test data. Browser sign-in, real ZIP download/restore and workflow interactions still require an authenticated Super Admin browser session.
- Static files bundled in the website/repository are not secured by database RLS; scope here is database and Storage.
