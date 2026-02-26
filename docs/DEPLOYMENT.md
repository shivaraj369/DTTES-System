# DTTES Deployment Guide

## Production Environment Setup

### Server Requirements
- **OS**: Ubuntu 20.04 LTS or later
- **CPU**: 4 cores minimum
- **RAM**: 8GB minimum
- **Storage**: 100GB SSD
- **Network**: 1 Gbps connection

### Database Setup

```bash
# Install PostgreSQL
sudo apt update
sudo apt install postgresql postgresql-contrib

# Create database user
sudo -u postgres createuser dttes_admin
sudo -u postgres createdb -O dttes_admin dttes_db

# Set password
sudo -u postgres psql -c "ALTER USER dttes_admin PASSWORD 'strong_password';"

# Enable backups
pg_dump -U dttes_admin dttes_db > backup_$(date +%Y%m%d).sql
```

### Backend Deployment

```bash
# Clone and setup
git clone <repository>
cd DTTES-System/backend

# Install dependencies
npm install --production

# Build TypeScript
npm run build

# Create .env for production
cp .env.example .env
# Edit .env with production values

# Database migrations
npm run migrate

# Start with PM2
npm install -g pm2
pm2 start dist/index.js --name "dttes-api"
pm2 save
pm2 startup
```

### Nginx Configuration

```nginx
server {
  listen 443 ssl http2;
  server_name api.dttes.gov.in;

  ssl_certificate /etc/ssl/certs/dttes.crt;
  ssl_certificate_key /etc/ssl/private/dttes.key;

  location / {
    proxy_pass http://localhost:5000;
    proxy_http_version 1.1;
    proxy_set_header Upgrade $http_upgrade;
    proxy_set_header Connection 'upgrade';
    proxy_set_header Host $host;
    proxy_cache_bypass $http_upgrade;
    proxy_set_header X-Real-IP $remote_addr;
    proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    proxy_set_header X-Forwarded-Proto $scheme;
  }
}
```

### Web Admin Dashboard Deployment

```bash
# Build React app
cd web-admin
npm run build

# Deploy to S3 or web server
aws s3 sync build/ s3://dttes-admin-bucket/

# Or deploy to Nginx
cp -r build/* /var/www/dttes-admin/
```

### Docker Deployment

```dockerfile
# Dockerfile for backend
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm install --production
COPY . .
RUN npm run build
EXPOSE 5000
CMD ["node", "dist/index.js"]
```

```bash
# Build and run
docker build -t dttes-api:1.0.0 .
docker run -d -p 5000:5000 --env-file .env dttes-api:1.0.0
```

### Docker Compose

```yaml
version: '3.8'
services:
  db:
    image: postgres:15
    environment:
      POSTGRES_USER: dttes_admin
      POSTGRES_PASSWORD: ${DB_PASSWORD}
      POSTGRES_DB: dttes_db
    volumes:
      - postgres_data:/var/lib/postgresql/data

  api:
    build: ./backend
    ports:
      - "5000:5000"
    environment:
      DB_HOST: db
      DB_PORT: 5432
      DB_NAME: dttes_db
      DB_USER: dttes_admin
      DB_PASSWORD: ${DB_PASSWORD}
    depends_on:
      - db

  web:
    image: nginx:alpine
    ports:
      - "80:80"
      - "443:443"
    volumes:
      - ./web-admin/build:/usr/share/nginx/html
      - ./nginx.conf:/etc/nginx/nginx.conf

volumes:
  postgres_data:
```

### CI/CD Pipeline (GitHub Actions)

```yaml
name: Deploy DTTES

on:
  push:
    branches: [main]

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v2
      - uses: actions/setup-node@v2
        with:
          node-version: '18'
      - run: cd backend && npm install && npm test
      - run: cd web-admin && npm install && npm test

  deploy:
    needs: test
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v2
      - name: Deploy to Production
        run: |
          ssh -i ${{ secrets.SSH_KEY }} user@server "cd /app && git pull && npm install && npm run migrate && pm2 restart dttes-api"
```

### Monitoring & Logging

```bash
# Install monitoring tools
npm install -g pm2-plus

# Start monitoring
pm2 plus

# Configure logging
pm2 logs dttes-api --lines 100

# ELK Stack setup for centralized logging
# Elasticsearch -> Logstash -> Kibana
```

### Backup Strategy

```bash
# Daily database backup
0 2 * * * /home/backup/backup_db.sh

# Backup script content:
#!/bin/bash
pg_dump -U dttes_admin dttes_db | gzip > /backup/dttes_$(date +%Y%m%d).sql.gz
# Upload to S3
aws s3 cp /backup/dttes_$(date +%Y%m%d).sql.gz s3://dttes-backups/
```

### SSL Certificate Setup

```bash
# Using Let's Encrypt
sudo apt install certbot python3-certbot-nginx
sudo certbot --nginx -d api.dttes.gov.in

# Auto-renewal
sudo certbot renew --dry-run
```

### Performance Tuning

```bash
# PostgreSQL configuration
max_connections = 200
shared_buffers = 2048MB
effective_cache_size = 6144MB

# Node.js clustering
NODE_ENV=production node -e "
const cluster = require('cluster');
const numCPUs = require('os').cpus().length;

if (cluster.isMaster) {
  for (let i = 0; i < numCPUs; i++) {
    cluster.fork();
  }
}
"
```

### Health Checks

```bash
# Monitor API endpoint
curl -f http://localhost:5000/health || exit 1

# Database health check
psql -U dttes_admin -d dttes_db -c "SELECT 1" || exit 1
```

### Scaling

1. **Horizontal Scaling**: Deploy multiple backend instances behind load balancer
2. **Database Replication**: Set up PostgreSQL streaming replication
3. **Caching**: Redis for session and data caching
4. **CDN**: CloudFront for static assets

## Security Hardening

1. **Firewall Configuration**
   - Allow only necessary ports (80, 443)
   - Use AWS Security Groups or UFW

2. **SSL/TLS**
   - Always use HTTPS
   - Enable HSTS headers
   - Implement certificate pinning mobile apps

3. **Secrets Management**
   - Use AWS Secrets Manager or HashiCorp Vault
   - Never commit secrets to git

4. **Regular Updates**
   - Keep system packages updated
   - Update Node.js and dependencies
   - Security patches monthly
