# AWS Infrastructure Guide

## Overview
This document outlines the AWS infrastructure created for the Yungin Bio project.

## AWS Resources Created

### 1. S3 Bucket
- **Name:** `yungin-bio-assets`
- **Region:** us-east-1
- **Purpose:** Store media assets (images, videos, documents)
- **Website Endpoint:** http://yungin-bio-assets.s3-website-us-east-1.amazonaws.com

### 2. CloudFront Distribution
- **Distribution ID:** E3ON56E3TECZSA
- **Domain Name:** https://dm6kzqe2fu6pb.cloudfront.net
- **Status:** In Progress (deploying)
- **Origin:** yungin-bio-assets.s3.us-east-1.amazonaws.com

### 3. DynamoDB Tables

#### Users Table
- **Primary Key:** userId (String)
- **GSI:** EmailIndex (email)
- **Attributes:** email, name, role, createdAt, updatedAt, preferences, profileImage, socialLinks

#### Subscribers Table
- **Primary Key:** subscriberId (String)
- **GSI:** EmailIndex (email)
- **Attributes:** email, name, subscribedAt, status, preferences, source

#### Media Table
- **Primary Key:** mediaId (String)
- **GSI:** TypeIndex (type)
- **Attributes:** type, url, title, description, tags, uploadedAt, metadata

#### Events Table
- **Primary Key:** eventId (String)
- **GSI:** DateIndex (date)
- **Attributes:** title, description, date, time, venue, location, ticketUrl, status, createdAt

## API Endpoints

### Users API
- `GET /api/users` - List all users
- `POST /api/users` - Create a new user
- `GET /api/users/[id]` - Get user by ID
- `PUT /api/users/[id]` - Update user
- `DELETE /api/users/[id]` - Delete user

### Subscribers API
- `GET /api/subscribers` - List all subscribers
- `POST /api/subscribers` - Subscribe a user

### Media API
- `GET /api/media` - List all media (optional: ?type=image)
- `POST /api/media` - Upload media metadata

### Events API
- `GET /api/events` - List all events (optional: ?upcoming=true)
- `POST /api/events` - Create new event
- `GET /api/events/[id]` - Get event by ID
- `PUT /api/events/[id]` - Update event
- `DELETE /api/events/[id]` - Delete event

### Storage API
- `POST /api/upload` - Get presigned upload URL
- `GET /api/storage/[key]` - Get presigned download URL

## Usage Examples

### Subscribe a user
```bash
curl -X POST https://your-domain.com/api/subscribers \
  -H "Content-Type: application/json" \
  -d '{"email": "fan@example.com", "name": "John Doe"}'
```

### Create an event
```bash
curl -X POST https://your-domain.com/api/events \
  -H "Content-Type: application/json" \
  -d '{"title": "Concert", "date": "2026-05-15", "venue": "Madison Square Garden"}'
```

### Upload a file (get presigned URL)
```bash
curl -X POST https://your-domain.com/api/upload \
  -H "Content-Type: application/json" \
  -d '{"filename": "album-cover.jpg", "contentType": "image/jpeg"}'
```

## Client-Side Integration

Import the AWS library in your components:

```typescript
import {
  createSubscriber,
  listSubscribers,
  listEvents,
  getUpcomingEvents,
  createEvent,
  createMedia,
  Subscriber,
  Event,
  Media,
} from "@/lib/aws";

// Subscribe a fan
await createSubscriber({
  subscriberId: crypto.randomUUID(),
  email: "fan@example.com",
  name: "John Doe",
  subscribedAt: new Date().toISOString(),
  status: "active",
});

// Get upcoming events
const events = await getUpcomingEvents();

// Create a media entry
await createMedia({
  mediaId: crypto.randomUUID(),
  type: "image",
  url: "https://...",
  title: "Album Cover",
  tags: ["album", "cover"],
  uploadedAt: new Date().toISOString(),
});
```

## Environment Variables

For production, add these to your `.env.local`:

```env
AWS_REGION=us-east-1
AWS_ACCESS_KEY_ID=your-access-key
AWS_SECRET_ACCESS_KEY=your-secret-key
S3_BUCKET=yungin-bio-assets
CLOUDFRONT_DOMAIN=dm6kzqe2fu6pb.cloudfront.net
```

## Notes

1. **CloudFront Deployment:** The CloudFront distribution takes 5-10 minutes to fully deploy.

2. **DynamoDB On-Demand:** All tables use pay-per-request billing (no upfront costs).

3. **S3 Static Website:** The bucket is configured for static website hosting.

4. **Security:** The Cline IAM user has AdministratorAccess. For production, consider more restrictive policies.

## AWS Console Links

- [S3 Bucket](https://s3.console.aws.amazon.com/s3/buckets/yungin-bio-assets)
- [DynamoDB Tables](https://console.aws.amazon.com/dynamodb/home)
- [CloudFront Distribution](https://console.aws.amazon.com/cloudfront/v4/home)
- [IAM Users](https://console.aws.amazon.com/iam/home#/users/Cline)