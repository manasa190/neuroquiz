import "./App.css";
import { Routes, Route } from "react-router-dom";
import { lazy, Suspense } from "react";
import ProtectedRoute from "./pages/ProtectedRoute";
import LevelLayout from "./components/LevelLayout.jsx";

const Homepage = lazy(() => import("./pages/Homepage"));
const Assessment = lazy(() => import("./pages/assessment"));
const Auth = lazy(() => import("./pages/auth"));
const Practice = lazy(() => import("./pages/practice"));
const Logout = lazy(() => import("./pages/Logout.jsx"));
const Profile = lazy(() => import("./pages/Profile.jsx"));
const Results = lazy(() => import("./pages/Results.jsx"));
const ResultDetail = lazy(() => import("./pages/ResultDetail.jsx"));
const MixedPractice = lazy(() => import("./pages/MixedPractice.jsx"));
const DifficultPractice = lazy(() => import("./pages/DifficultPractice.jsx"));
const AssessmentSelection = lazy(() => import("./pages/AssessmentSelection.jsx"));
const AdaptiveAssess = lazy(() => import("./pages/AdaptiveAssess.jsx"));
const UpscHub = lazy(() => import("./pages/UpscHub.jsx"));
const UpscPractice = lazy(() => import("./pages/UpscPractice.jsx"));
const DailyChallenge = lazy(() => import("./pages/DailyChallenge.jsx"));
const SyllabusTracker = lazy(() => import("./pages/SyllabusTracker.jsx"));
const Resources = lazy(() => import("./pages/Resources.jsx"));
const UpscAssessment = lazy(() => import("./pages/UpscAssessment.jsx"));
const LevelSelect = lazy(() => import("./pages/LevelSelect.jsx"));
const StudyTools = lazy(() => import("./components/StudyTools.jsx"));
const SoulSync = lazy(() => import("./pages/SoulSync.jsx"));

function App() {
  return (
    <>
    <Suspense fallback={<div className="grid min-h-screen place-items-center text-sm text-slate-500" role="status">Loading NeuroQuiz…</div>}>
    <Routes>
      {/* Auth Page (always accessible) */}
      <Route path="/user/auth" element={<Auth />} />
      <Route path="/logout" element={<Logout />} />

      {/* Level picker (shown right after login) */}
      <Route
        path="/level"
        element={
          <ProtectedRoute skipLevel>
            <LevelSelect />
          </ProtectedRoute>
        }
      />

      {/* Protected Routes: all share the themed layout (navbar + level theme) */}
      <Route
        element={
          <ProtectedRoute>
            <LevelLayout />
          </ProtectedRoute>
        }
      >
      <Route
        path="/"
        element={
          <ProtectedRoute>
            <Homepage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/assessment/selection"
        element={
          <ProtectedRoute level="foundation">
            <AssessmentSelection />
            {/* <Assessment /> */}
          </ProtectedRoute>
        }
      />
      <Route
        path="/traditional/assessment"
        element={
          <ProtectedRoute level="foundation">
            <Assessment />
          </ProtectedRoute>
        }
      />
      <Route
        path="/adaptive/assessment"
        element={
          <ProtectedRoute level="foundation">
            <AdaptiveAssess />
          </ProtectedRoute>
        }
      />
      <Route
        path="/practice"
        element={
          <ProtectedRoute level="foundation">
            <Practice />
          </ProtectedRoute>
        }
      />
      <Route
        path="/profile"
        element={
          <ProtectedRoute>
            <Profile />
          </ProtectedRoute>
        }
      />
      <Route
        path="/results"
        element={
          <ProtectedRoute>
            <Results />
          </ProtectedRoute>
        }
      />
      <Route
        path="/results/:id"
        element={
          <ProtectedRoute>
            <ResultDetail />
          </ProtectedRoute>
        }
      />
      <Route
        path="/mixedpractice"
        element={
          <ProtectedRoute level="foundation">
            <MixedPractice />
          </ProtectedRoute>
        }
      />
      <Route
        path="/difficultpractice"
        element={
          <ProtectedRoute level="foundation">
            <DifficultPractice />
          </ProtectedRoute>
        }
      />
      <Route
        path="/upsc"
        element={
          <ProtectedRoute level="upsc">
            <UpscHub />
          </ProtectedRoute>
        }
      />
      <Route
        path="/upsc/assessment"
        element={
          <ProtectedRoute level="upsc">
            <UpscAssessment />
          </ProtectedRoute>
        }
      />
      <Route
        path="/upsc/practice"
        element={
          <ProtectedRoute level="upsc">
            <UpscPractice />
          </ProtectedRoute>
        }
      />
      <Route
        path="/upsc/daily"
        element={
          <ProtectedRoute level="upsc">
            <DailyChallenge />
          </ProtectedRoute>
        }
      />
      <Route
        path="/upsc/syllabus"
        element={
          <ProtectedRoute level="upsc">
            <SyllabusTracker />
          </ProtectedRoute>
        }
      />
      <Route
        path="/resources"
        element={
          <ProtectedRoute>
            <Resources />
          </ProtectedRoute>
        }
      />
      <Route
        path="/soulsync"
        element={<SoulSync />}
      />
      </Route>
    </Routes>
    <StudyTools />
    </Suspense>
    </>
  );
}

export default App;