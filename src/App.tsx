import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { useUserStore } from "@/store/userStore";
import { BottomNavigation } from "@/components/BottomNavigation";
import { OnboardingPage } from "@/pages/OnboardingPage";
import { DiscoverPage } from "@/pages/DiscoverPage";
import { MatchesPage } from "@/pages/MatchesPage";
import { FriendRequestsPage } from "@/pages/FriendRequestsPage";
import { CommunitiesPage } from "@/pages/CommunitiesPage";
import { CommunityDetailPage } from "@/pages/CommunityDetailPage";
import { CreateCommunityPage } from "@/pages/CreateCommunityPage";
import { ChatPage } from "@/pages/ChatPage";
import { NewsPage } from "@/pages/NewsPage";
import { ProfilePage } from "@/pages/ProfilePage";
import { LeadAgentPage } from "@/pages/LeadAgentPage";
import NotFound from "@/pages/NotFound";

const queryClient = new QueryClient();

const ProtectedRoute = ({ children }: { children: React.ReactNode }) => {
  const isOnboarded = useUserStore((state) => state.currentUser?.isOnboarded);
  if (!isOnboarded) return <Navigate to="/" replace />;
  return <>{children}<BottomNavigation /></>;
};

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<OnboardingPage />} />
          <Route path="/discover" element={<ProtectedRoute><DiscoverPage /></ProtectedRoute>} />
          <Route path="/matches" element={<ProtectedRoute><MatchesPage /></ProtectedRoute>} />
          <Route path="/requests" element={<ProtectedRoute><FriendRequestsPage /></ProtectedRoute>} />
          <Route path="/communities" element={<ProtectedRoute><CommunitiesPage /></ProtectedRoute>} />
          <Route path="/communities/create" element={<ProtectedRoute><CreateCommunityPage /></ProtectedRoute>} />
          <Route path="/communities/:id" element={<ProtectedRoute><CommunityDetailPage /></ProtectedRoute>} />
          <Route path="/chat" element={<ProtectedRoute><ChatPage /></ProtectedRoute>} />
          <Route path="/news" element={<ProtectedRoute><NewsPage /></ProtectedRoute>} />
          <Route path="/lead-agent" element={<ProtectedRoute><LeadAgentPage /></ProtectedRoute>} />
          <Route path="/profile" element={<ProtectedRoute><ProfilePage /></ProtectedRoute>} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
