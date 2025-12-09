import { AppSidebar } from "./AppSidebar";
import { ProtectedRoute } from "./ProtectedRoute";
import { ChatBot } from "./ai/ChatBot";

interface AppLayoutProps {
  children: React.ReactNode;
}

export function AppLayout({ children }: AppLayoutProps) {
  return (
    <ProtectedRoute>
      <div className="flex min-h-screen w-full">
        <AppSidebar />
        <main className="flex-1">
          {children}
        </main>
        <ChatBot />
      </div>
    </ProtectedRoute>
  );
}

