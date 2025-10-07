import { useState, useEffect } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { Calendar, Gift, Zap, Star } from "lucide-react";
import Navigation from "@/components/Navigation";

interface GameEvent {
  id: string;
  event_type: string;
  title: string;
  description: string;
  rewards: any;
  start_time: string;
  end_time: string;
  is_active: boolean;
}

const Events = () => {
  const [events, setEvents] = useState<GameEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();

  useEffect(() => {
    loadEvents();
    generateDailyEvents();
  }, []);

  const loadEvents = async () => {
    try {
      const { data } = await supabase
        .from("game_events")
        .select("*")
        .eq("is_active", true)
        .order("created_at", { ascending: false });

      if (data) {
        setEvents(data);
      }
    } catch (error) {
      console.error("Error loading events:", error);
    } finally {
      setLoading(false);
    }
  };

  const generateDailyEvents = async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    // Check if events exist for today
    const today = new Date().toISOString().split('T')[0];
    const { data: existingEvents } = await supabase
      .from("game_events")
      .select("*")
      .gte("created_at", today);

    if (existingEvents && existingEvents.length > 0) return;

    // Generate new events using AI
    try {
      const { data, error } = await supabase.functions.invoke("generate-events");
      
      if (error) {
        console.error("Error invoking function:", error);
        return;
      }

      if (data?.events) {
        for (const event of data.events) {
          await supabase.from("game_events").insert(event);
        }
        loadEvents();
        toast({
          title: "Success",
          description: "New events generated!",
        });
      }
    } catch (error) {
      console.error("Error generating events:", error);
    }
  };

  const participateInEvent = async (event: GameEvent) => {
    toast({
      title: "Event Started!",
      description: `You're now participating in ${event.title}`,
    });
  };

  const eventIcons: { [key: string]: any } = {
    daily: Calendar,
    special: Star,
    limited: Zap,
    minigame: Gift,
  };

  return (
    <div className="min-h-screen bg-background">
      <Navigation />
      
      <div className="container mx-auto p-6 pt-20">
        <div className="max-w-6xl mx-auto space-y-6">
          <div className="text-center space-y-2">
            <h1 className="text-4xl font-bold bg-gradient-to-r from-primary to-primary/60 bg-clip-text text-transparent">
              Events & Mini-Games
            </h1>
            <p className="text-muted-foreground">Complete events to earn exclusive rewards!</p>
          </div>

          {loading ? (
            <div className="text-center py-12">
              <p className="text-muted-foreground">Loading events...</p>
            </div>
          ) : events.length === 0 ? (
            <Card className="p-12 text-center">
              <Gift className="w-16 h-16 mx-auto mb-4 text-muted-foreground" />
              <h3 className="text-xl font-semibold mb-2">No Active Events</h3>
              <p className="text-muted-foreground mb-6">Check back soon for new events!</p>
              <Button onClick={generateDailyEvents}>Generate New Events</Button>
            </Card>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {events.map((event) => {
                const Icon = eventIcons[event.event_type] || Calendar;
                return (
                  <Card key={event.id} className="p-6 hover:shadow-lg transition-shadow">
                    <div className="flex items-start gap-4">
                      <div className="p-3 bg-primary/10 rounded-lg">
                        <Icon className="w-6 h-6 text-primary" />
                      </div>
                      
                      <div className="flex-1 space-y-3">
                        <div>
                          <div className="flex items-center gap-2 mb-1">
                            <h3 className="text-lg font-semibold">{event.title}</h3>
                            <Badge variant="outline">{event.event_type}</Badge>
                          </div>
                          <p className="text-sm text-muted-foreground">
                            {event.description}
                          </p>
                        </div>

                        <div className="bg-card p-3 rounded-lg">
                          <p className="text-sm font-semibold mb-2">Rewards:</p>
                          <div className="flex flex-wrap gap-2">
                            {event.rewards?.gems && (
                              <Badge variant="secondary">
                                {event.rewards.gems} Gems
                              </Badge>
                            )}
                            {event.rewards?.items && (
                              <Badge variant="secondary">
                                {event.rewards.items.length} Items
                              </Badge>
                            )}
                          </div>
                        </div>

                        <Button 
                          onClick={() => participateInEvent(event)}
                          className="w-full"
                        >
                          Participate
                        </Button>
                      </div>
                    </div>
                  </Card>
                );
              })}
            </div>
          )}

          <Card className="p-6">
            <h3 className="text-xl font-semibold mb-4">Daily Mini-Games</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <Button variant="outline" className="h-24 flex flex-col gap-2">
                <Zap className="w-6 h-6" />
                <span>Spin the Wheel</span>
                <Badge variant="secondary">Free Daily</Badge>
              </Button>
              <Button variant="outline" className="h-24 flex flex-col gap-2">
                <Gift className="w-6 h-6" />
                <span>Puzzle Challenge</span>
                <Badge variant="secondary">10 Gems</Badge>
              </Button>
              <Button variant="outline" className="h-24 flex flex-col gap-2">
                <Star className="w-6 h-6" />
                <span>Lucky Draw</span>
                <Badge variant="secondary">50 Gems</Badge>
              </Button>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default Events;
