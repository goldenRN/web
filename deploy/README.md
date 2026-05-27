# Deployment notes

## PM2

Start the app in the background:

```bash
pm2 start ecosystem.config.js
pm2 save
pm2 startup
```

View logs:

```bash
pm2 logs sosmedica-web
```

## Nginx

Copy the provided config file to:

```bash
/etc/nginx/sites-available/web.sosmedica.mn
```

Then enable and reload:

```bash
sudo ln -s /etc/nginx/sites-available/web.sosmedica.mn /etc/nginx/sites-enabled/web.sosmedica.mn
sudo nginx -t
sudo systemctl reload nginx
```

## Deploy after git pull

Run this from the project root after updating the code:

```bash
bash scripts/deploy.sh
```
