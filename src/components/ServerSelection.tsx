import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Server, Users } from "lucide-react";

interface ServerSelectionProps {
  servers: Array<{
    id: string;
    name: string;
    description: string | null;
    is_active: boolean;
    max_players: number | null;
  }>;
  onSelectServer: (serverId: string) => void;
}

export const ServerSelection = ({ servers, onSelectServer }: ServerSelectionProps) => {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-b from-background via-background to-primary/5 p-4">
      <div className="w-full max-w-4xl">
        <div className="text-center mb-8">
          <div className="flex items-center justify-center mb-4">
            <Server className="w-12 h-12 text-primary" />
          </div>
          <h1 className="text-4xl font-bold mb-2 gradient-primary bg-clip-text text-transparent">
            Choose Your Server
          </h1>
          <p className="text-muted-foreground">
            Select a server to begin your adventure. Each server has separate progress and data.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {servers.map((server) => (
            <Card
              key={server.id}
              className="gradient-card p-6 hover:border-primary/50 transition-all cursor-pointer group"
              onClick={() => onSelectServer(server.id)}
            >
              <div className="flex flex-col items-center text-center space-y-4">
                <div className="p-4 rounded-full bg-primary/10 group-hover:bg-primary/20 transition-colors">
                  <Users className="w-8 h-8 text-primary" />
                </div>
                
                <div>
                  <h3 className="text-xl font-bold mb-2">{server.name}</h3>
                  <p className="text-sm text-muted-foreground">
                    {server.description}
                  </p>
                </div>

                <Button variant="hero" className="w-full group-hover:scale-105 transition-transform">
                  Enter Server
                </Button>
              </div>
            </Card>
          ))}
        </div>

        <p className="text-center text-sm text-muted-foreground mt-8">
          You can switch servers anytime from the settings menu
        </p>
      </div>
    </div>
  );
};
