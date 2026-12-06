import { lazy, Suspense } from "react";
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate, useLocation } from "react-router-dom";
import { AnimatePresence } from "framer-motion";
import { ThemeProvider } from "next-themes";
import { AuthProvider, useAuth } from "@/context/AuthContext";
import { CodeVerseProvider } from "@/lib/codeverse/useCodeVerse";
import Index from "./pages/Index";
import Auth from "./pages/Auth";
import Contact from "./pages/Contact";
import Dashboard from "./pages/Dashboard";
import Talent from "./pages/Talent";
import Admin from "./pages/Admin";
import NotFound from "./pages/NotFound";
import Community from "./pages/Community";
import Salaries from "./pages/Salaries";
import JobDetail from "./pages/JobDetail";
import ResetPassword from "./pages/ResetPassword";
import Blog from "./pages/Blog";
import BlogPost from "./pages/BlogPost";
import AgentDashboard from "./pages/AgentDashboard";
import CodeVerseLanding from "./pages/codeverse/CodeVerseLanding";
import CodeVerseAuth from "./pages/codeverse/CodeVerseAuth";
import CodeVerseCharacterCreate from "./pages/codeverse/CodeVerseCharacterCreate";
import CodeVerseHub from "./pages/codeverse/CodeVerseHub";
import CodeVerseWorldMap from "./pages/codeverse/CodeVerseWorldMap";
import CodeVerseProfile from "./pages/codeverse/CodeVerseProfile";
import { ParticleBackground } from "./components/ParticleBackground";
import { PageTransition } from "./components/PageTransition";

const CodeVersePlay = lazy(() => import("./pages/codeverse/CodeVersePlay"));
const CodeVerseOutputOracle = lazy(() => import("./pages/codeverse/CodeVerseOutputOracle"));
const CodeVerseDebugMachine = lazy(() => import("./pages/codeverse/CodeVerseDebugMachine"));
const CodeVerseCodeBuilder = lazy(() => import("./pages/codeverse/CodeVerseCodeBuilder"));
const CodeVerseMissingCode = lazy(() => import("./pages/codeverse/CodeVerseMissingCode"));
const CodeVerseLogicMaze = lazy(() => import("./pages/codeverse/CodeVerseLogicMaze"));
const CodeVerseSqlPlay = lazy(() => import("./pages/codeverse/CodeVerseSqlPlay"));
const CodeVerseSqlCity = lazy(() => import("./pages/codeverse/CodeVerseSqlCity"));

const queryClient = new QueryClient();

function CodeVerseLoader() {
  return (
    <div className="codeverse-root flex min-h-screen items-center justify-center p-6">
      <div className="cv-parchment-panel px-6 py-4 text-sm font-extrabold text-[#123524]">
        Entering Python Forest...
      </div>
    </div>
  );
}

// Protected route - redirects to login if not authenticated
function ProtectedRoute({ children, recruiterOnly = false }: { children: React.ReactNode; recruiterOnly?: boolean }) {
  const { isAuthenticated, isRecruiter } = useAuth();
  if (!isAuthenticated) return <Navigate to="/auth" replace />;
  if (recruiterOnly && !isRecruiter) return <Navigate to="/" replace />;
  return <>{children}</>;
}

function AppRoutes() {
  const location = useLocation();
  
  return (
    <AnimatePresence mode="wait">
      <Routes location={location} key={location.pathname}>
        <Route path="/" element={<PageTransition><Index /></PageTransition>} />
        <Route path="/auth" element={<PageTransition><Auth /></PageTransition>} />
        <Route path="/auth/verify-email" element={<PageTransition><Auth /></PageTransition>} />
        <Route path="/contact" element={<PageTransition><Contact /></PageTransition>} />
        <Route path="/community" element={<PageTransition><Community /></PageTransition>} />
        <Route path="/community/:shareCode" element={<PageTransition><Community /></PageTransition>} />
        <Route path="/salaries" element={<PageTransition><Salaries /></PageTransition>} />
        <Route path="/agent" element={<PageTransition><AgentDashboard /></PageTransition>} />
        <Route path="/ai-agent" element={<PageTransition><AgentDashboard /></PageTransition>} />
        <Route path="/jobs" element={<Navigate to="/" replace />} />
        <Route path="/jobs/:id" element={<PageTransition><JobDetail /></PageTransition>} />
        <Route path="/reset-password" element={<PageTransition><ResetPassword /></PageTransition>} />
        <Route path="/blog" element={<PageTransition><Blog /></PageTransition>} />
        <Route path="/blog/:slug" element={<PageTransition><BlogPost /></PageTransition>} />

        {/* Hidden internal admin — no nav link, direct URL only */}
        <Route path="/admin" element={<PageTransition><Admin /></PageTransition>} />

        {/* Protected: Only logged-in users */}
        <Route path="/dashboard" element={
          <ProtectedRoute><PageTransition><Dashboard /></PageTransition></ProtectedRoute>
        } />

        {/* Protected: Only Recruiters */}
        <Route path="/talent" element={
          <ProtectedRoute recruiterOnly><PageTransition><Talent /></PageTransition></ProtectedRoute>
        } />

        {/* CodeVerse Interactive RPG (Open-Access Guest + Optional Account Sync) */}
        <Route path="/codeverse" element={<CodeVerseLanding />} />
        <Route path="/codeverse/auth" element={<CodeVerseAuth />} />
        <Route path="/codeverse/create-character" element={<CodeVerseCharacterCreate />} />
        <Route path="/codeverse/hub" element={<CodeVerseHub />} />
        <Route path="/codeverse/map" element={<CodeVerseWorldMap />} />
        <Route path="/codeverse/play" element={
          <Suspense fallback={<CodeVerseLoader />}><CodeVersePlay /></Suspense>
        } />
        <Route path="/codeverse/oracle" element={
          <Suspense fallback={<CodeVerseLoader />}><CodeVerseOutputOracle /></Suspense>
        } />
        <Route path="/codeverse/oracle/:levelId" element={
          <Suspense fallback={<CodeVerseLoader />}><CodeVerseOutputOracle /></Suspense>
        } />
        <Route path="/codeverse/debug" element={
          <Suspense fallback={<CodeVerseLoader />}><CodeVerseDebugMachine /></Suspense>
        } />
        <Route path="/codeverse/debug/:levelId" element={
          <Suspense fallback={<CodeVerseLoader />}><CodeVerseDebugMachine /></Suspense>
        } />
        <Route path="/codeverse/builder" element={
          <Suspense fallback={<CodeVerseLoader />}><CodeVerseCodeBuilder /></Suspense>
        } />
        <Route path="/codeverse/builder/:levelId" element={
          <Suspense fallback={<CodeVerseLoader />}><CodeVerseCodeBuilder /></Suspense>
        } />
        <Route path="/codeverse/scrolls" element={
          <Suspense fallback={<CodeVerseLoader />}><CodeVerseMissingCode /></Suspense>
        } />
        <Route path="/codeverse/scrolls/:levelId" element={
          <Suspense fallback={<CodeVerseLoader />}><CodeVerseMissingCode /></Suspense>
        } />
        <Route path="/codeverse/maze" element={
          <Suspense fallback={<CodeVerseLoader />}><CodeVerseLogicMaze /></Suspense>
        } />
        <Route path="/codeverse/maze/:levelId" element={
          <Suspense fallback={<CodeVerseLoader />}><CodeVerseLogicMaze /></Suspense>
        } />
        <Route path="/codeverse/sql-play" element={
          <Suspense fallback={<CodeVerseLoader />}><CodeVerseSqlPlay /></Suspense>
        } />
        <Route path="/codeverse/sql" element={
          <Suspense fallback={<CodeVerseLoader />}><CodeVerseSqlCity /></Suspense>
        } />
        <Route path="/codeverse/sql/:levelId" element={
          <Suspense fallback={<CodeVerseLoader />}><CodeVerseSqlCity /></Suspense>
        } />
        <Route path="/codeverse/profile" element={<CodeVerseProfile />} />

        <Route path="*" element={<PageTransition><NotFound /></PageTransition>} />
      </Routes>
    </AnimatePresence>
  );
}

const App = () => (
  <QueryClientProvider client={queryClient}>
    <ThemeProvider attribute="class" defaultTheme="dark" forcedTheme="dark" enableSystem={false} disableTransitionOnChange={true}>
      <TooltipProvider>
        <AuthProvider>
          <CodeVerseProvider>
            <ParticleBackground />
            <Toaster />
            <Sonner />
            <BrowserRouter>
              <AppRoutes />
            </BrowserRouter>
          </CodeVerseProvider>
        </AuthProvider>
      </TooltipProvider>
    </ThemeProvider>
  </QueryClientProvider>
);

export default App;
