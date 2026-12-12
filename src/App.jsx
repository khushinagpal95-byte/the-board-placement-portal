import React, { Suspense, lazy } from "react";
import { Routes, Route } from "react-router-dom";
import { ToastProvider } from "./context/ToastContext.jsx";
import { RoleProvider } from "./context/RoleContext.jsx";
import ProtectedRoute from "./components/ProtectedRoute.jsx";
import PortalLayout from "./components/PortalLayout.jsx";
import RolePicker from "./pages/RolePicker.jsx";
import NotFound from "./pages/NotFound.jsx";
import ErrorBoundary from "./components/ErrorBoundary.jsx";
import PageLoader from "./components/PageLoader.jsx";

/* ---------------------------------------------------------
   LAZY LOADING + CODE SPLITTING
   React.lazy(() => import("...")) tells the bundler (Vite) to put each page in its
   own JavaScript file. The browser downloads a page's file only when the user first
   opens that page, so the first load is smaller and faster.
   While the file downloads, <Suspense> shows a fallback (PortalLayout / below).
   The role picker, 404 page and layout stay normal imports because every visit needs them.
--------------------------------------------------------- */
const BrowseJobs = lazy(() => import("./pages/student/BrowseJobs.jsx"));
const JobDetail = lazy(() => import("./pages/student/JobDetail.jsx"));
const Applications = lazy(() => import("./pages/student/Applications.jsx"));
const SavedJobs = lazy(() => import("./pages/student/SavedJobs.jsx"));
const Profile = lazy(() => import("./pages/student/Profile.jsx"));
const StudentInsights = lazy(() => import("./pages/student/StudentInsights.jsx"));
const MyPostings = lazy(() => import("./pages/recruiter/MyPostings.jsx"));
const PostJob = lazy(() => import("./pages/recruiter/PostJob.jsx"));
const EditJob = lazy(() => import("./pages/recruiter/EditJob.jsx"));
const RecruiterInsights = lazy(() => import("./pages/recruiter/RecruiterInsights.jsx"));

/* ---------------------------------------------------------
   App = the route map. Which URL shows which page:

   /                          role picker
   /student                   browse jobs      (student only)
   /student/jobs/:jobId       job detail       (dynamic route)
   /student/applications      application tracker
   /student/saved             saved jobs
   /student/profile           profile form
   /student/insights          placement insights dashboard
   /recruiter                 your postings    (recruiter only)
   /recruiter/post            post a job
   /recruiter/edit/:jobId     edit a job       (dynamic route)
   /recruiter/insights        hiring insights dashboard
   anything else              404 page

   The Context providers wrap everything, so every page can use them.
--------------------------------------------------------- */
export default function App() {
  return (
    <div className="jbp">
      <ToastProvider>
        <RoleProvider>
          {/* ErrorBoundary: a crash in any page shows a friendly message instead of a white screen.
              Suspense: shows <PageLoader /> while a lazy page is downloading. */}
          <ErrorBoundary>
          <Suspense fallback={<PageLoader />}>
          <Routes>
            <Route path="/" element={<RolePicker />} />

            {/* nested routes: PortalLayout draws the nav bar, the child page appears in its <Outlet /> */}
            <Route path="/student" element={<ProtectedRoute role="student"><PortalLayout /></ProtectedRoute>}>
              <Route index element={<BrowseJobs />} />
              <Route path="jobs/:jobId" element={<JobDetail />} />
              <Route path="applications" element={<Applications />} />
              <Route path="saved" element={<SavedJobs />} />
              <Route path="profile" element={<Profile />} />
              <Route path="insights" element={<StudentInsights />} />
              <Route path="*" element={<NotFound />} />
            </Route>

            <Route path="/recruiter" element={<ProtectedRoute role="recruiter"><PortalLayout /></ProtectedRoute>}>
              <Route index element={<MyPostings />} />
              <Route path="post" element={<PostJob />} />
              <Route path="edit/:jobId" element={<EditJob />} />
              <Route path="insights" element={<RecruiterInsights />} />
              <Route path="*" element={<NotFound />} />
            </Route>

            <Route path="*" element={<NotFound />} />
          </Routes>
          </Suspense>
          </ErrorBoundary>
        </RoleProvider>
      </ToastProvider>
    </div>
  );
}
