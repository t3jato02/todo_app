-- Sulje yhteydet
SELECT pg_terminate_backend(pid)
FROM pg_stat_activity
WHERE datname IN ('todo','test_todo') AND pid <> pg_backend_pid();

-- Kloonaa kehityskanta testikäyttöön (sama schema + data)
DROP DATABASE IF EXISTS test_todo;
CREATE DATABASE test_todo WITH TEMPLATE todo OWNER postgres;

create table tasks ( 
id serial primary key, 
description varchar(255) not null 
); 

create table account ( 
id serial primary key, 
email varchar(50) not null unique, 
password varchar(255) not null 
); 

TRUNCATE TABLE public.tasks RESTART IDENTITY;
-- ...INSERT-rivit tähän...

insert into tasks (description) values 
('Complete the project documentation'), 
('Review the code changes'), 
('Prepare for the team meeting'), 
('Update the project timeline'), 
('Test the new features'), 
('Fix the reported bugs'), 
('Deploy the application to production'), 
('Conduct a code review with peers'); 
