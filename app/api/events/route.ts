import { NextResponse } from "next/server";
import { listEvents, createEvent, getUpcomingEvents, updateEvent, deleteEvent, Event } from "@/lib/aws";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const upcoming = searchParams.get("upcoming");
    
    let events: Event[];
    if (upcoming === "true") {
      events = await getUpcomingEvents();
    } else {
      events = await listEvents();
    }
    
    return NextResponse.json(events);
  } catch (error) {
    console.error("Error listing events:", error);
    return NextResponse.json({ error: "Failed to list events" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { title, description, date, time, venue, location, ticketUrl, status = "upcoming" } = body;
    
    if (!title || !date) {
      return NextResponse.json({ error: "Title and date are required" }, { status: 400 });
    }
    
    const event: Event = {
      eventId: crypto.randomUUID(),
      title,
      description,
      date,
      time,
      venue,
      location,
      ticketUrl,
      status,
      createdAt: new Date().toISOString(),
    };
    
    await createEvent(event);
    return NextResponse.json(event, { status: 201 });
  } catch (error) {
    console.error("Error creating event:", error);
    return NextResponse.json({ error: "Failed to create event" }, { status: 500 });
  }
}