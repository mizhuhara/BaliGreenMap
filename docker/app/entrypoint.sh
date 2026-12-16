#!/usr/bin/env bash
set -euo pipefail

if [ ! -d "node_modules/@inertiajs" ]; then
    echo "[BaliGreenMap] Installing frontend dependencies..."
    npm ci
fi

if [ ! -f "public/build/manifest.json" ]; then
    echo "[BaliGreenMap] Building frontend bundle..."
    npm run build
fi

echo "[BaliGreenMap] Running database migrations..."
cargo run -- migrate --force

echo "[BaliGreenMap] Starting Laravel Rust server on 0.0.0.0:8000..."
exec cargo run
