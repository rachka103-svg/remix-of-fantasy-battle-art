import { createRoot } from "react-dom/client";
import { useState, useEffect } from "react";
import App from "./App.tsx";
import "./index.css";
import { initializeDeduplication, isDeduplicationComplete } from "./utils/initDeduplication";
import { DeduplicationLoader } from "./components/DeduplicationLoader";

const Root = () => {
  const [loading, setLoading] = useState(!isDeduplicationComplete());

  useEffect(() => {
    if (!isDeduplicationComplete()) {
      initializeDeduplication().then(() => {
        setLoading(false);
      });
    }
  }, []);

  if (loading) {
    return <DeduplicationLoader onComplete={() => setLoading(false)} />;
  }

  return <App />;
};

createRoot(document.getElementById("root")!).render(<Root />);
