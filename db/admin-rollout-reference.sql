
create policy gis_single_admin on public.parcels as restrictive for all to public using ((select auth.uid()) = '6b51d341-f6f9-4e10-bee6-2ca70fbc510a'::uuid) with check ((select auth.uid()) = '6b51d341-f6f9-4e10-bee6-2ca70fbc510a'::uuid);
create policy gis_single_admin on public.survey_projects as restrictive for all to public using ((select auth.uid()) = '6b51d341-f6f9-4e10-bee6-2ca70fbc510a'::uuid) with check ((select auth.uid()) = '6b51d341-f6f9-4e10-bee6-2ca70fbc510a'::uuid);
create policy gis_single_admin on public.survey_project_parcels as restrictive for all to public using ((select auth.uid()) = '6b51d341-f6f9-4e10-bee6-2ca70fbc510a'::uuid) with check ((select auth.uid()) = '6b51d341-f6f9-4e10-bee6-2ca70fbc510a'::uuid);
create policy gis_single_admin_storage on storage.objects as restrictive for all to public using (bucket_id not in ('parcel-documents','parcel-photos','parcel-source-files') or (select auth.uid()) = '6b51d341-f6f9-4e10-bee6-2ca70fbc510a'::uuid) with check (bucket_id not in ('parcel-documents','parcel-photos','parcel-source-files') or (select auth.uid()) = '6b51d341-f6f9-4e10-bee6-2ca70fbc510a'::uuid);
update storage.buckets set public=false where id='parcel-source-files';
create schema if not exists gis_private;
revoke all on schema gis_private from public, anon, authenticated;
create table public.gis_audit_log (
 id bigint generated always as identity primary key,
 table_name text not null, record_id text, operation text not null check(operation in ('INSERT','UPDATE','DELETE')),
 actor uuid, before_data jsonb, after_data jsonb, created_at timestamptz not null default now()
);
alter table public.gis_audit_log enable row level security;
revoke all on public.gis_audit_log from anon,authenticated;
grant select on public.gis_audit_log to authenticated;
create policy gis_audit_admin_read on public.gis_audit_log for select to authenticated using ((select auth.uid()) = '6b51d341-f6f9-4e10-bee6-2ca70fbc510a'::uuid);
create index gis_audit_record_idx on public.gis_audit_log(table_name,record_id,id desc);
create or replace function gis_private.audit_change() returns trigger language plpgsql security definer set search_path='' as $$
declare b jsonb; a jsonb;
begin
 if tg_op <> 'INSERT' then b=to_jsonb(old); end if;
 if tg_op <> 'DELETE' then a=to_jsonb(new); end if;
 if tg_op='UPDATE' and b=a then return new; end if;
 insert into public.gis_audit_log(table_name,record_id,operation,actor,before_data,after_data) values(tg_table_name,coalesce(a->>'id',b->>'id'),tg_op,auth.uid(),b,a);
 if tg_op='DELETE' then return old; end if; return new;
end $$;
revoke all on function gis_private.audit_change() from public,anon,authenticated;
create trigger gis_audit_change after insert or update or delete on public.parcels for each row execute function gis_private.audit_change();
create trigger gis_audit_change after insert or update or delete on public.survey_projects for each row execute function gis_private.audit_change();
create trigger gis_audit_change after insert or update or delete on public.survey_project_parcels for each row execute function gis_private.audit_change();
create trigger gis_audit_change after insert or update or delete on public.gis_workflow_events for each row execute function gis_private.audit_change();
alter table public.gis_workflow_events drop constraint gis_workflow_events_stage_check;
alter table public.gis_workflow_events add constraint gis_workflow_events_stage_check check(stage in ('gis','valuation_initial','survey','valuation_final','approval','closed','reopened','rejected'));
create or replace function public.gis_sync_workflow_status() returns trigger language plpgsql security invoker set search_path='' as $$ begin
 if new.stage='closed' then update public.survey_projects set status='เสร็จสิ้น' where id=new.project_id;
 elsif new.stage in ('reopened','rejected') then update public.survey_projects set status='รอดำเนินการ' where id=new.project_id;
 end if; return new; end $$;
create or replace function public.gis_restore_missing(snapshot jsonb) returns jsonb language plpgsql security invoker set search_path='' as $$
declare p int; s int; g int;
begin
 if not coalesce((select auth.uid()) = '6b51d341-f6f9-4e10-bee6-2ca70fbc510a'::uuid,false) then raise exception 'Access denied' using errcode='42501'; end if;
 if snapshot->>'format' is distinct from 'gis-backup-v1' or jsonb_typeof(snapshot->'survey_projects') is distinct from 'array' or jsonb_typeof(snapshot->'survey_project_parcels') is distinct from 'array' or jsonb_typeof(snapshot->'parcels') is distinct from 'array' then raise exception 'Invalid backup'; end if;
 insert into public.survey_projects select * from jsonb_populate_recordset(null::public.survey_projects,snapshot->'survey_projects') on conflict(id) do nothing; get diagnostics p=row_count;
 insert into public.survey_project_parcels select * from jsonb_populate_recordset(null::public.survey_project_parcels,snapshot->'survey_project_parcels') on conflict(id) do nothing; get diagnostics s=row_count;
 insert into public.parcels select * from jsonb_populate_recordset(null::public.parcels,snapshot->'parcels') on conflict(id) do nothing; get diagnostics g=row_count;
 return jsonb_build_object('projects',p,'project_parcels',s,'parcels',g);
end $$;
revoke all on function public.gis_restore_missing(jsonb) from public,anon;
grant execute on function public.gis_restore_missing(jsonb) to authenticated;

create or replace function public.gis_sync_workflow_status() returns trigger language plpgsql security invoker set search_path='' as $$ begin
 update public.survey_projects set status=case when new.stage='closed' then 'เสร็จสิ้น' when new.stage in ('reopened','rejected','gis') then 'รอดำเนินการ' else 'กำลังดำเนินการ' end where id=new.project_id;
 return new; end $$;