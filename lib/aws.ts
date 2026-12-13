// AWS SDK integration for DynamoDB and S3
// In production, set these in environment variables
// AWS_ACCESS_KEY_ID, AWS_SECRET_ACCESS_KEY, AWS_REGION

import { DynamoDBClient } from '@aws-sdk/client-dynamodb';
import { DynamoDBDocumentClient, PutCommand, GetCommand, QueryCommand, DeleteCommand, ScanCommand } from '@aws-sdk/lib-dynamodb';
import { S3Client, PutObjectCommand, GetObjectCommand, DeleteObjectCommand } from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';

// Initialize clients
const dynamoClient = new DynamoDBClient({
  region: process.env.AWS_REGION || 'us-east-1',
  credentials: process.env.AWS_ACCESS_KEY_ID ? {
    accessKeyId: process.env.AWS_ACCESS_KEY_ID,
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY || '',
  } : undefined,
});

const docClient = DynamoDBDocumentClient.from(dynamoClient);
const s3Client = new S3Client({
  region: process.env.AWS_REGION || 'us-east-1',
  credentials: process.env.AWS_ACCESS_KEY_ID ? {
    accessKeyId: process.env.AWS_ACCESS_KEY_ID,
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY || '',
  } : undefined,
});

// Table names
const TABLES = {
  USERS: 'yungin-users',
  SUBSCRIBERS: 'yungin-subscribers',
  MEDIA: 'yungin-media',
  EVENTS: 'yungin-events',
};

// Types
export interface User {
  userId: string;
  email: string;
  name: string;
  role: 'admin' | 'editor' | 'viewer';
  createdAt: string;
  updatedAt: string;
}

export interface Subscriber {
  subscriberId: string;
  email: string;
  name?: string;
  subscribedAt: string;
  status: 'active' | 'inactive';
  source?: string;
}

export interface Media {
  mediaId: string;
  type: 'image' | 'video' | 'document';
  url: string;
  title: string;
  description?: string;
  tags?: string[];
  uploadedAt: string;
  metadata?: Record<string, any>;
}

export interface Event {
  eventId: string;
  title: string;
  description?: string;
  date: string;
  time?: string;
  venue?: string;
  location?: string;
  ticketUrl?: string;
  status: 'upcoming' | 'past' | 'cancelled';
  createdAt: string;
}

// User operations
export async function listUsers(): Promise<User[]> {
  try {
    const { Items } = await docClient.send(new ScanCommand({
      TableName: TABLES.USERS,
    }));
    return Items || [];
  } catch (error) {
    console.error('Error listing users:', error);
    return [];
  }
}

export async function getUser(userId: string): Promise<User | null> {
  try {
    const { Item } = await docClient.send(new GetCommand({
      TableName: TABLES.USERS,
      Key: { userId },
    }));
    return Item as User || null;
  } catch (error) {
    console.error('Error getting user:', error);
    return null;
  }
}

export async function createUser(user: User): Promise<void> {
  await docClient.send(new PutCommand({
    TableName: TABLES.USERS,
    Item: user,
  }));
}

export async function updateUser(user: User): Promise<void> {
  await docClient.send(new PutCommand({
    TableName: TABLES.USERS,
    Item: { ...user, updatedAt: new Date().toISOString() },
  }));
}

export async function deleteUser(userId: string): Promise<void> {
  await docClient.send(new DeleteCommand({
    TableName: TABLES.USERS,
    Key: { userId },
  }));
}

// Subscriber operations
export async function listSubscribers(): Promise<Subscriber[]> {
  try {
    const { Items } = await docClient.send(new ScanCommand({
      TableName: TABLES.SUBSCRIBERS,
    }));
    return Items || [];
  } catch (error) {
    console.error('Error listing subscribers:', error);
    return [];
  }
}

export async function getSubscriberByEmail(email: string): Promise<Subscriber | null> {
  try {
    const { Items } = await docClient.send(new QueryCommand({
      TableName: TABLES.SUBSCRIBERS,
      IndexName: 'email-index',
      KeyConditionExpression: 'email = :email',
      ExpressionAttributeValues: { ':email': email },
    }));
    return Items?.[0] as Subscriber || null;
  } catch (error) {
    console.error('Error getting subscriber by email:', error);
    return null;
  }
}

export async function createSubscriber(subscriber: Subscriber): Promise<void> {
  await docClient.send(new PutCommand({
    TableName: TABLES.SUBSCRIBERS,
    Item: subscriber,
  }));
}

export async function deleteSubscriber(subscriberId: string): Promise<void> {
  await docClient.send(new DeleteCommand({
    TableName: TABLES.SUBSCRIBERS,
    Key: { subscriberId },
  }));
}

// Media operations
export async function listMedia(): Promise<Media[]> {
  try {
    const { Items } = await docClient.send(new ScanCommand({
      TableName: TABLES.MEDIA,
    }));
    return Items || [];
  } catch (error) {
    console.error('Error listing media:', error);
    return [];
  }
}

export async function getMediaByType(type: string): Promise<Media[]> {
  try {
    const { Items } = await docClient.send(new QueryCommand({
      TableName: TABLES.MEDIA,
      IndexName: 'type-index',
      KeyConditionExpression: '#type = :type',
      ExpressionAttributeNames: { '#type': 'type' },
      ExpressionAttributeValues: { ':type': type },
    }));
    return Items || [];
  } catch (error) {
    console.error('Error getting media by type:', error);
    return [];
  }
}

export async function createMedia(media: Media): Promise<void> {
  await docClient.send(new PutCommand({
    TableName: TABLES.MEDIA,
    Item: media,
  }));
}

export async function deleteMedia(mediaId: string): Promise<void> {
  await docClient.send(new DeleteCommand({
    TableName: TABLES.MEDIA,
    Key: { mediaId },
  }));
}

// Event operations
export async function listEvents(): Promise<Event[]> {
  try {
    const { Items } = await docClient.send(new ScanCommand({
      TableName: TABLES.EVENTS,
    }));
    return Items || [];
  } catch (error) {
    console.error('Error listing events:', error);
    return [];
  }
}

export async function getEvent(eventId: string): Promise<Event | null> {
  try {
    const { Item } = await docClient.send(new GetCommand({
      TableName: TABLES.EVENTS,
      Key: { eventId },
    }));
    return Item as Event || null;
  } catch (error) {
    console.error('Error getting event:', error);
    return null;
  }
}

export async function getUpcomingEvents(): Promise<Event[]> {
  try {
    const { Items } = await docClient.send(new QueryCommand({
      TableName: TABLES.EVENTS,
      IndexName: 'status-date-index',
      KeyConditionExpression: '#status = :status AND #date >= :now',
      ExpressionAttributeNames: { '#status': 'status', '#date': 'date' },
      ExpressionAttributeValues: { ':status': 'upcoming', ':now': new Date().toISOString().split('T')[0] },
    }));
    return Items || [];
  } catch (error) {
    console.error('Error getting upcoming events:', error);
    return [];
  }
}

export async function createEvent(event: Event): Promise<void> {
  await docClient.send(new PutCommand({
    TableName: TABLES.EVENTS,
    Item: event,
  }));
}

export async function updateEvent(event: Event): Promise<void> {
  await docClient.send(new PutCommand({
    TableName: TABLES.EVENTS,
    Item: event,
  }));
}

export async function deleteEvent(eventId: string): Promise<void> {
  await docClient.send(new DeleteCommand({
    TableName: TABLES.EVENTS,
    Key: { eventId },
  }));
}

// S3 operations
export async function getSignedUploadUrl(key: string, contentType: string, expiresIn: number = 3600): Promise<string> {
  const command = new PutObjectCommand({
    Bucket: process.env.S3_BUCKET || 'yungin-bio-assets',
    Key: key,
    ContentType: contentType,
  });
  return getSignedUrl(s3Client, command, { expiresIn });
}

export async function getSignedDownloadUrl(key: string, expiresIn: number = 3600): Promise<string> {
  const command = new GetObjectCommand({
    Bucket: process.env.S3_BUCKET || 'yungin-bio-assets',
    Key: key,
  });
  return getSignedUrl(s3Client, command, { expiresIn });
}

export async function deleteS3Object(key: string): Promise<void> {
  await s3Client.send(new DeleteObjectCommand({
    Bucket: process.env.S3_BUCKET || 'yungin-bio-assets',
    Key: key,
  }));
}