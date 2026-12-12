import React, { useMemo } from "react";
import { Link } from "react-router-dom";
import { FileText, Bookmark, UserCheck, Target } from "lucide-react";
import { useJobStore } from "../../store/useJobStore.js";
import { getStudentStats, statusCountsToChartData } from "../../utils/dashboardStats.js";
import usePageTitle from "../../hooks/usePageTitle.js";
import DataBadge from "../../components/DataBadge.jsx";
import StatCard from "../../components/dashboard/StatCard.jsx";
import DashboardCard from "../../components/dashboard/DashboardCard.jsx";
import DonutChart from "../../components/dashboard/DonutChart.jsx";
import BarChart from "../../components/dashboard/BarChart.jsx";
import ProgressBar from "../../components/dashboard/ProgressBar.jsx";
import EmptyState from "../../components/dashboard/EmptyState.jsx";

/* ---------------------------------------------------------
   /student/insights  -  the student's Placement Insights dashboard.
   All numbers come from the Zustand store (the same demo data as the rest
   of the app). Nothing here is real-world placement data.
--------------------------------------------------------- */
export default function StudentInsights() {
  usePageTitle("Placement insights");

  const jobs = useJobStore((s) => s.jobs);
  const applications = useJobStore((s) => s.applications);
  const savedIds = useJobStore((s) => s.savedIds);
  const profile = useJobStore((s) => s.profile);

  // useMemo: the statistics are re-calculated only when the store data changes,
  // not every time this component happens to re-render.
  const view = useMemo(() => {
    const stats = getStudentStats({ jobs, applications, savedIds, profile });
    return {
      stats,
      statusData: statusCountsToChartData(stats.statusCounts),
      demandData: stats.skillDemand.map((item) => ({
        label: item.hasSkill ? `${item.skill} ✓` : item.skill,
        value: item.count,
        color: item.hasSkill ? "var(--teal)" : "var(--mustard)",
      })),
    };
  }, [jobs, applications, savedIds, profile]);

  const { stats, statusData, demandData } = view;
  const matchPercent = stats.totalJobs ? Math.round((stats.matchingJobs / stats.totalJobs) * 100) : 0;

  return (
    <div style={{ maxWidth: 980, margin: "0 auto", padding: "26px 22px" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 12, flexWrap: "wrap", marginBottom: 6 }}>
        <h2 style={{ fontFamily: "var(--serif)", fontSize: 24, margin: 0 }}>Placement insights</h2>
        <DataBadge kind="demo" />
      </div>
      <p style={{ color: "var(--muted)", fontSize: 13.5, lineHeight: 1.6, margin: "0 0 20px" }}>
        A summary of your activity, calculated from the demo data saved in this browser. These are not real placement statistics.
      </p>

      <div className="dash-grid-4" style={{ marginBottom: 16 }}>
        <StatCard label="Applications" value={stats.applicationCount} icon={FileText}
          hint={stats.avgAppliedCtc !== null ? `Average CTC ₹${stats.avgAppliedCtc} LPA` : "Apply to a job to start"} />
        <StatCard label="Saved jobs" value={stats.savedCount} icon={Bookmark} accent="var(--mustard)"
          hint={`of ${stats.totalJobs} open jobs`} />
        <StatCard label="Profile completion" value={`${stats.profileCompletion}%`} icon={UserCheck} accent="var(--sage)"
          hint={stats.profileCompletion === 100 ? "Profile complete" : "Complete it in Profile"} />
        <StatCard label="Matching openings" value={stats.matchingJobs} icon={Target} accent="var(--rust)"
          hint={stats.hasProfileSkills ? `${matchPercent}% match your skills` : "Add skills to see matches"} />
      </div>

      <div className="dash-grid-2">
        <DashboardCard title="Application status" subtitle="Where each of your applications stands">
          {stats.applicationCount === 0 ? (
            <EmptyState title="No applications yet" message="Apply to a role and its status will appear here.">
              <Link to="/student" className="btn-primary" style={{ textDecoration: "none", color: "#fff", display: "inline-block" }}>Browse jobs</Link>
            </EmptyState>
          ) : (
            <DonutChart data={statusData} centerLabel="Applications" />
          )}
        </DashboardCard>

        <DashboardCard title="Applications by job type" subtitle="Full-time roles compared with internships">
          <BarChart title="Applications by job type" data={stats.typeData} emptyMessage="Nothing to compare until you apply to a job." />
        </DashboardCard>

        <DashboardCard title="Skills in demand" subtitle="How many open jobs ask for each skill. ✓ = on your profile">
          <BarChart title="Skills in demand" data={demandData} emptyMessage="No jobs are listed right now." />
        </DashboardCard>

        <DashboardCard title="Your skill match" subtitle="Open jobs that ask for at least one of your skills">
          {stats.hasProfileSkills ? (
            <ProgressBar label="Jobs matching your skills" value={matchPercent} detail={`${stats.matchingJobs} of ${stats.totalJobs}`} color="var(--sage)" />
          ) : (
            <EmptyState title="No skills on your profile" message="Pick your skills in your profile to see how many jobs match.">
              <Link to="/student/profile" className="btn-ghost">Go to profile</Link>
            </EmptyState>
          )}
          <ProgressBar label="Profile completion" value={stats.profileCompletion} />
        </DashboardCard>
      </div>
    </div>
  );
}
