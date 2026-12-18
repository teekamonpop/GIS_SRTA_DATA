begin;
set local role authenticated;
select set_config('request.jwt.claim.sub','6b51d341-f6f9-4e10-bee6-2ca70fbc510a',true);
do $$ declare pid uuid; s text; expected text; begin
insert into public.survey_projects(project_name,status) values('QA rollback','รอดำเนินการ') returning id into pid;
foreach s in array array['gis','valuation_initial','survey','valuation_final','approval','closed','reopened','rejected'] loop
 insert into public.gis_workflow_events(project_id,stage,note) values(pid,s,'QA');
 expected := case when s='closed' then 'เสร็จสิ้น' when s in ('reopened','rejected','gis') then 'รอดำเนินการ' else 'กำลังดำเนินการ' end;
 if (select status from public.survey_projects where id=pid) is distinct from expected then raise exception 'bad status %',s; end if;
end loop;
end $$;
select 'PASS: all eight workflow events and status synchronization' as result;
rollback;