#!/bin/bash
# AWS EC2 Server Setup Script for Yungin Bio App
# Run this on your EC2 instance after SSH'ing in

set -e

echo "=== Yungin Bio Server Setup ==="

# Update system
sudo dnf update -y

# Install Node.js 20.x
curl -fsSL https://rpm.nodesource.com/setup_20.x | sudo bash -
sudo dnf install -y nodejs

# Verify Node.js installation
node --version
npm --version

# Install PM2 for process management
sudo npm install -g pm2

# Create app directory
sudo mkdir -p /var/www/yungin-bio
sudo chown ec2-user:ec2-user /var/www/yungin-bio

# Install Nginx
sudo dnf install -y nginx
sudo systemctl start nginx
sudo systemctl enable nginx

# Configure Nginx
sudo cat > /etc/nginx/nginx.conf << 'EOF'
user nginx;
worker_processes auto;
error_log /var/log/nginx/error.log;
pid /run/nginx.pid;

events {
    worker_connections 1024;
}

http {
    include /etc/nginx/mime.types;
    default_type application/octet-stream;
    
    log_format main '$remote_addr - $remote_user [$time_local] "$request" '
                    '$status $body_bytes_sent "$http_referer" '
                    '"$http_user_agent" "$http_x_forwarded_for"';
    
    access_log /var/log/nginx/access.log main;
    sendfile on;
    keepalive_timeout 65;
    
    server {
        listen 80;
        server_name _;
        
        client_max_body_size 100M;
        
        location / {
            proxy_pass http://localhost:3000;
            proxy_http_version 1.1;
            proxy_set_header Upgrade $http_upgrade;
            proxy_set_header Connection 'upgrade';
            proxy_set_header Host $host;
            proxy_set_header X-Real-IP $remote_addr;
            proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
            proxy_set_header X-Forwarded-Proto $scheme;
            proxy_cache_bypass $http_upgrade;
        }
        
        location /api/ {
            proxy_pass http://localhost:3000;
            proxy_http_version 1.1;
            proxy_set_header Host $host;
            proxy_set_header X-Real-IP $remote_addr;
            proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        }
    }
}
EOF

# Test and restart Nginx
sudo nginx -t
sudo systemctl restart nginx

# Open firewall ports
sudo firewall-cmd --permanent --add-service=http
sudo firewall-cmd --permanent --add-service=https
sudo firewall-cmd --reload

echo ""
echo "=== Setup Complete! ==="
echo ""
echo "Next steps:"
echo "1. Transfer your app to the server:"
echo "   rsync -avz -e 'ssh -i ~/.ssh/yungin-bio-key.pem' ./ ec2-user@3.80.196.210:/var/www/yungin-bio/"
echo ""
echo "2. Install dependencies:"
echo "   cd /var/www/yungin-bio && npm install"
echo ""
echo "3. Build the app:"
echo "   cd /var/www/yungin-bio && npm run build"
echo ""
echo "4. Start with PM2:"
echo "   cd /var/www/yungin-bio && pm2 start npm --name 'yungin-bio' -- start"
echo "   pm2 save"
echo "   pm2 startup"
echo ""
echo "5. Visit http://3.80.196.210"