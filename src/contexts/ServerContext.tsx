import { createContext, useContext, ReactNode } from "react";
import { useServerSelection } from "@/hooks/useServerSelection";
import { useAuth } from "@/hooks/useAuth";

interface ServerContextType {
  selectedServerId: string | null;
  servers: Array<{
    id: string;
    name: string;
    description: string | null;
  }>;
  selectServer: (serverId: string) => Promise<void>;
}

const ServerContext = createContext<ServerContextType | undefined>(undefined);

export const ServerProvider = ({ children }: { children: ReactNode }) => {
  const { user } = useAuth();
  const { selectedServerId, servers, selectServer } = useServerSelection(user?.id);

  return (
    <ServerContext.Provider value={{ selectedServerId, servers, selectServer }}>
      {children}
    </ServerContext.Provider>
  );
};

export const useServer = () => {
  const context = useContext(ServerContext);
  if (context === undefined) {
    throw new Error("useServer must be used within a ServerProvider");
  }
  return context;
};
