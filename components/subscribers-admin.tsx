"use client";

import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";

interface Subscriber {
  subscriberId: string;
  email: string;
  name: string;
  subscribedAt: string;
  status: "active" | "inactive" | "unsubscribed";
  source?: string;
}

export function SubscribersAdmin() {
  const [subscribers, setSubscribers] = useState<Subscriber[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetchSubscribers();
  }, []);

  const fetchSubscribers = async () => {
    try {
      const response = await fetch("/api/subscribers");
      const data = await response.json();
      setSubscribers(data);
    } catch (error) {
      toast.error("Failed to fetch subscribers");
    } finally {
      setIsLoading(false);
    }
  };

  if (isLoading) return <div>Loading...</div>;

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold">Subscribers ({subscribers.length})</h2>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {subscribers.map((subscriber) => (
          <Card key={subscriber.subscriberId}>
            <CardHeader>
              <CardTitle className="text-lg">{subscriber.name || "Anonymous"}</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground">{subscriber.email}</p>
              <p className="text-sm text-muted-foreground">
                Joined: {new Date(subscriber.subscribedAt).toLocaleDateString()}
              </p>
              <div className="mt-2 flex gap-2">
                <Badge variant={subscriber.status === "active" ? "default" : "secondary"}>
                  {subscriber.status}
                </Badge>
                {subscriber.source && (
                  <Badge variant="outline">{subscriber.source}</Badge>
                )}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {subscribers.length === 0 && (
        <div className="text-center py-12 text-muted-foreground">
          No subscribers yet
        </div>
      )}
    </div>
  );
}