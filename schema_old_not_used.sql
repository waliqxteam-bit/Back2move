-- Physio Home Exercises: Phase 1 schema. RLS on every table. No video, frames, landmarks or angles stored.
create table clinics (id uuid primary key default gen_random_uuid(), name text not null);
create table physios (id uuid primary key default gen_random_uuid(), clinic_id uuid references clinics not null, user_id uuid references auth.users not null unique, display_name text not null);
create table patients (id uuid primary key default gen_random_uuid(), clinic_id uuid references clinics not null, physio_id uuid references physios not null, user_id uuid references auth.users unique, display_name text not null, contact text);
create table consents (id uuid primary key default gen_random_uuid(), patient_id uuid references patients not null, text_version text not null, accepted_at timestamptz default now(), withdrawn_at timestamptz);
create table exercises (id text primary key, name text not null, region text, status text not null default 'draft' check (status in ('draft','approved')), approved_by text, approved_on date, mode text not null default 'video_only', check (status='draft' or (approved_by is not null and approved_on is not null)));
create table plans (id uuid primary key default gen_random_uuid(), patient_id uuid references patients not null, physio_id uuid references physios not null, starts_at date not null default current_date, expires_at date not null, status text not null default 'active', version int not null default 1);
create table plan_items (id uuid primary key default gen_random_uuid(), plan_id uuid references plans not null, exercise_id text references exercises not null, sets int not null, reps int, hold_seconds int, rest_seconds int default 30, days_per_week int default 7, note text, form_override jsonb);
create table sessions (id uuid primary key default gen_random_uuid(), plan_id uuid references plans not null, started_at timestamptz default now(), ended_at timestamptz, device_info text);
create table set_results (id uuid primary key default gen_random_uuid(), session_id uuid references sessions not null, plan_item_id uuid references plan_items not null, sets_index int, reps_done int, in_range_reps int default 0, adjust_reps int default 0, cant_see_seconds int default 0, completed bool default false, skipped bool default false);
create table pain_events (id uuid primary key default gen_random_uuid(), session_id uuid references sessions not null, plan_item_id uuid references plan_items, occurred_at timestamptz default now(), note text);

alter table clinics enable row level security; alter table physios enable row level security; alter table patients enable row level security;
alter table consents enable row level security; alter table exercises enable row level security; alter table plans enable row level security;
alter table plan_items enable row level security; alter table sessions enable row level security; alter table set_results enable row level security; alter table pain_events enable row level security;

create function my_clinic() returns uuid language sql stable security definer as $$ select clinic_id from physios where user_id = auth.uid() $$;
create function my_patient() returns uuid language sql stable security definer as $$ select id from patients where user_id = auth.uid() $$;

create policy clinic_read on clinics for select using (id = my_clinic());
create policy physio_self on physios for select using (clinic_id = my_clinic());
create policy patients_physio on patients for all using (clinic_id = my_clinic()) with check (clinic_id = my_clinic());
create policy patients_self on patients for select using (id = my_patient());
create policy consents_self on consents for all using (patient_id = my_patient()) with check (patient_id = my_patient());
create policy consents_physio on consents for select using (patient_id in (select id from patients where clinic_id = my_clinic()));
create policy exercises_read on exercises for select using (status = 'approved');  -- drafts only via owner/test account
create policy plans_physio on plans for all using (patient_id in (select id from patients where clinic_id = my_clinic())) with check (patient_id in (select id from patients where clinic_id = my_clinic()));
create policy plans_self on plans for select using (patient_id = my_patient());
create policy items_physio on plan_items for all using (plan_id in (select id from plans where patient_id in (select id from patients where clinic_id = my_clinic())))
  with check (exercise_id in (select id from exercises where status='approved'));
create policy items_self on plan_items for select using (plan_id in (select id from plans where patient_id = my_patient()));
create policy sessions_self on sessions for all using (plan_id in (select id from plans where patient_id = my_patient())) with check (plan_id in (select id from plans where patient_id = my_patient()));
create policy sessions_physio on sessions for select using (plan_id in (select id from plans where patient_id in (select id from patients where clinic_id = my_clinic())));
create policy results_self_ins on set_results for insert with check (session_id in (select id from sessions where plan_id in (select id from plans where patient_id = my_patient())));
create policy results_self_sel on set_results for select using (session_id in (select id from sessions where plan_id in (select id from plans where patient_id = my_patient())));
create policy results_physio on set_results for select using (session_id in (select id from sessions where plan_id in (select id from plans where patient_id in (select id from patients where clinic_id = my_clinic()))));
create policy pain_self_ins on pain_events for insert with check (session_id in (select id from sessions where plan_id in (select id from plans where patient_id = my_patient())));
create policy pain_physio on pain_events for select using (session_id in (select id from sessions where plan_id in (select id from plans where patient_id in (select id from patients where clinic_id = my_clinic()))));
