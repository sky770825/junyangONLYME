#!/bin/bash
# 執行 Zeabur Schema
# 用法：
#   1. 從 Zeabur Instruction 取得連線資訊後：
#      POSTGRES_HOST=xxx POSTGRES_PORT=5432 POSTGRES_USERNAME=xxx POSTGRES_PASSWORD=xxx ./scripts/run-zeabur-schema.sh
#
#   2. 或使用完整連線字串：
#      DATABASE_URL="postgresql://user:pass@host:port/postgres" ./scripts/run-zeabur-schema.sh

set -e
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PROJECT_DIR="$(dirname "$SCRIPT_DIR")"
MIGRATION_FILE="$PROJECT_DIR/supabase/migrations/zeabur_schema.sql"

if [ ! -f "$MIGRATION_FILE" ]; then
  echo "錯誤：找不到 $MIGRATION_FILE"
  exit 1
fi

if [ -n "$DATABASE_URL" ]; then
  echo "使用 DATABASE_URL 執行 schema..."
  psql "$DATABASE_URL" -f "$MIGRATION_FILE"
elif [ -n "$POSTGRES_HOST" ] && [ -n "$POSTGRES_USERNAME" ] && [ -n "$POSTGRES_PASSWORD" ]; then
  echo "使用 POSTGRES_* 環境變數執行 schema..."
  PGHOST="${POSTGRES_HOST}" \
  PGPORT="${POSTGRES_PORT:-5432}" \
  PGDATABASE="${POSTGRES_DATABASE:-postgres}" \
  PGUSER="${POSTGRES_USERNAME}" \
  PGPASSWORD="${POSTGRES_PASSWORD}" \
  psql -f "$MIGRATION_FILE"
else
  echo "請提供連線資訊："
  echo ""
  echo "方式 A - 使用連線字串："
  echo '  DATABASE_URL="postgresql://USER:PASSWORD@HOST:PORT/postgres" ./scripts/run-zeabur-schema.sh'
  echo ""
  echo "方式 B - 使用個別變數："
  echo "  POSTGRES_HOST=your-host POSTGRES_PORT=5432 POSTGRES_USERNAME=user POSTGRES_PASSWORD=pass ./scripts/run-zeabur-schema.sh"
  echo ""
  echo "連線資訊請從 Zeabur 專案的 PostgreSQL 服務 > Instruction 取得"
  exit 1
fi

echo ""
echo "Schema 執行完成。"
