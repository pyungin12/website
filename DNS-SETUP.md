# DNS & SSL Setup Guide for pyungin.com

## ⚠️ IMPORTANT: Change Your DNS First!

Your domain is still pointing to GoDaddy's default servers. To get HTTPS working, you need to point your domain to AWS.

---

## Step 1: Change GoDaddy Nameservers to AWS

### Go to GoDaddy: https://account.godaddy.com/products

1. Click **My Products** → Find **pyungin.com** → Click **DNS**
2. Scroll down to **Nameservers**
3. Click **Change Nameservers**
4. Enter these AWS nameservers:
   - `ns-259.awsdns-32.com`
   - `ns-786.awsdns-34.net`
   - `ns-1453.awsdns-53.org`
   - `ns-1945.awsdns-51.co.uk`
5. Click **Save**

### DNS Propagation
- DNS changes take 5 minutes to 48 hours to propagate
- You can check status: https://dnschecker.org/#A/pyungin.com

---

## Step 2: Wait for DNS (5-30 minutes typical)

After changing nameservers, wait 5-30 minutes then verify:
```bash
nslookup pyungin.com
```
Should show: `3.80.196.210`

---

## Step 3: Get Free SSL Certificate

Once DNS propagates to your server, SSH in and run:

```bash
ssh -i ~/.ssh/yungin-bio-key.pem ec2-user@3.80.196.210

# On the server, run:
sudo certbot --nginx -d pyungin.com -d www.pyungin.com --non-interactive --agree-tos --email admin@pyungin.com --redirect

# Enable auto-renewal:
sudo systemctl enable certbot-renew.timer
sudo systemctl start certbot-renew.timer

# Test renewal:
sudo certbot renew --dry-run
```

---

## Alternative: Keep GoDaddy DNS (Don't change nameservers)

If you prefer to keep GoDaddy DNS, add these A records in GoDaddy's DNS manager:

| Type | Name | Value | TTL |
|------|------|-------|-----|
| **A** | @ | `3.80.196.210` | 1 Hour |
| **CNAME** | www | `dm6kzqe2fu6pb.cloudfront.net` | 1 Hour |

Then also add these for SSL validation:

| Type | Name | Value | TTL |
|------|------|-------|-----|
| **CNAME** | `_36379573b7030c9e6a0cff191b1d3c30` | `_9409bdca7c5a5fcb439e28749edb5fd9.jkddzztszm.acm-validations.aws.` | 1 Hour |
| **CNAME** | `_3b921a26a626b8ef675a648a71a783b5` | `_4fb5dd4652ff3e5fc5b318006fd4304e.jkddzztszm.acm-validations.aws.` | 1 Hour |

---

## Current Server Setup

- **Server IP:** `3.80.196.210`
- **App URL:** http://3.80.196.210
- **Nginx:** Running on port 80, proxying to port 3000
- **Next.js:** Running via PM2

---

## AWS Resources Created

| Service | Details |
|---------|---------|
| **EC2** | i-09ff2e43eec43a936 (t3.micro) |
| **CloudFront** | dm6kzqe2fu6pb.cloudfront.net |
| **S3 Bucket** | yungin-bio-assets |
| **DynamoDB** | Users, Subscribers, Media, Events tables |
| **Route 53** | Hosted zone Z03315131VQXU3Z8BX7M |

---

## After SSL is Set Up

Your site will be available at:
- https://pyungin.com
- https://www.pyungin.com

---

## Quick SSH Command

```bash
ssh -i ~/.ssh/yungin-bio-key.pem ec2-user@3.80.196.210
```

## Manage App

```bash
# View logs
npx pm2 logs yungin-bio

# Restart app
npx pm2 restart yungin-bio

# Check status
npx pm2 status