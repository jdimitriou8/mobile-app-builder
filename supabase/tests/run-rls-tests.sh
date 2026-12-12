#!/usr/bin/env bash
# Corre las pruebas de seguridad (RLS) contra una base PostgreSQL LOCAL temporal (nunca contra Supabase).
# Uso: PGHOST=/tmp/pgt PGPORT=54329 PGUSER=postgres bash supabase/tests/run-rls-tests.sh
set -euo pipefail
cd "$(dirname "$0")"
DB=rls_test_$$
psql -q -v ON_ERROR_STOP=1 -d postgres -c "create database $DB" >/dev/null
trap 'psql -q -d postgres -c "drop database if exists $DB" >/dev/null' EXIT
psql -q -v ON_ERROR_STOP=1 -d "$DB" -f 00_simulacion_supabase.sql >/dev/null
psql -q -v ON_ERROR_STOP=1 -d "$DB" -f ../schema.sql >/dev/null
psql -q -v ON_ERROR_STOP=1 -d "$DB" -f ../nube.sql >/dev/null
psql -v ON_ERROR_STOP=1 -d "$DB" -f rls.test.sql 2>&1 | grep -E "OK:|FALL|ERROR|TODAS" 
