#!/usr/bin/env bash
# Run once on a fresh Ubuntu 22.04 t2.micro instance.
set -euo pipefail

# --- Docker (needed by the worker to spawn sandboxed containers) ---
curl -fsSL https://get.docker.com | sh
sudo usermod -aG docker "$USER"

# --- Node.js 20 + pnpm ---
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
sudo apt-get install -y nodejs
sudo npm install -g pnpm pm2

# --- Nginx + certbot (TLS) ---
sudo apt-get install -y nginx certbot python3-certbot-nginx

# --- Pull sandbox language images once, avoid cold-pull on first request ---
docker pull python:3.12-alpine
docker pull node:20-alpine

echo "Base setup done. Next steps:"
echo "1. Log out/in (or 'newgrp docker') so the docker group applies."
echo "2. Clone your repo, pnpm install, pnpm build in each app."
echo "3. Copy .env.example -> .env in apps/api and apps/worker,"
echo "   set REDIS_URL to your Upstash rediss:// URL."
echo "4. pm2 start ecosystem.config.js && pm2 save && pm2 startup"
echo "5. Copy deploy/nginx.conf to /etc/nginx/sites-available/, symlink"
echo "   into sites-enabled, replace YOUR_DOMAIN_HERE, then:"
echo "   sudo certbot --nginx -d yourdomain.com"
