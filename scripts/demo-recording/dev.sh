#!/bin/bash
cd "$(dirname "$0")/../.."
export NEXT_PUBLIC_SUPABASE_URL=http://localhost:54321
export NEXT_PUBLIC_SUPABASE_ANON_KEY=demo-anon
export SUPABASE_SERVICE_ROLE_KEY=demo-service
export NEXT_PUBLIC_SITE_URL=http://localhost:3100
export SITES_DOMAIN=agentcloud.agency
export NEXT_TELEMETRY_DISABLED=1
exec npx next dev -p 3100
