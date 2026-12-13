import { NextResponse } from "next/server";
import { listSubscribers, createSubscriber, getSubscriberByEmail, Subscriber } from "@/lib/aws";

export async function GET() {
  try {
    const subscribers = await listSubscribers();
    return NextResponse.json(subscribers);
  } catch (error) {
    console.error("Error listing subscribers:", error);
    return NextResponse.json({ error: "Failed to list subscribers" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { email, name, source } = body;
    
    if (!email) {
      return NextResponse.json({ error: "Email is required" }, { status: 400 });
    }
    
    // Check if subscriber already exists
    const existing = await getSubscriberByEmail(email);
    if (existing) {
      return NextResponse.json({ error: "Email already subscribed" }, { status: 409 });
    }
    
    const subscriber: Subscriber = {
      subscriberId: crypto.randomUUID(),
      email,
      name: name || "",
      subscribedAt: new Date().toISOString(),
      status: "active",
      source: source || "website",
    };
    
    await createSubscriber(subscriber);
    return NextResponse.json(subscriber, { status: 201 });
  } catch (error) {
    console.error("Error creating subscriber:", error);
    return NextResponse.json({ error: "Failed to subscribe" }, { status: 500 });
  }
}