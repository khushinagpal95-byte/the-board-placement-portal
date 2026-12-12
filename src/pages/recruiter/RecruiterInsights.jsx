import React, { useMemo } from "react";
import { Link } from "react-router-dom";
import { Briefcase, Users, TrendingUp, GraduationCap } from "lucide-react";
import { useJobStore } from "../../store/useJobStore.js";
import { getRecruiterStats, statusCountsToChartData, STATUS_CHART_COLORS } from "../../utils/dashboardStats.js";
import usePageTitle from "../../hooks/usePageTitle.js";
import DataBadge from "../../components/DataBadge.jsx";
import StatCard from "../../components/dashboard/StatCard.jsx";
import DashboardCard from "../../components/dashboard/DashboardCard.jsx";
import DonutChart from "../../components/dashboard/DonutChart.jsx";
import BarChart from "../../components/dashboard/BarChart.jsx";
import ProgressBar from "../../components/dashboard/ProgressBar.jsx";
import EmptyState from "../../components/dashboard/EmptyState.jsx";

/* ---------------------------------------------------------
   /recruiter/insights  -  the recruiter's hiring dashboard.
   Calculated from the recruiter's postings and their (demo) applicants.
--------------------------------------------------------- */
export default function RecruiterInsights() {
  usePageTitle("Hiring insights");

  const jobs = useJobStore((s) => s.jobs);
  const applicantsByJob = useJobStore((s) => s.applicantsByJob);

  // useMemo: recalculated only when jobs or applicants change
  const view = useMemo(() => {
    const stats = getRecruiterStats({ jobs, applicantsByJob });
    return { stats, statusData: statusCountsToChartData(stats.statusCounts) };
  }, [jobs, applicantsByJob]);

  const { stats, statusData } = view;

  return (
    <div style={{ maxWidth: 980, margin: "0 auto", padding: "26px 22px" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 12, flexWrap: "wrap", marginBottom: 6 }}>
        <h2 style={{ fontFamily: "var(--serif)", fontSize: 24, margin: 0 }}>Hiring insights</h2>
        <DataBadge kind="demo" />
      </div>
      <p style={{ color: "var(--muted)", fontSize: 13.5, lineHeight: 1.6, margin: "0 0 20px" }}>
        A summary of your postings and applicants, calculated from the demo data saved in this browser. These are not real hiring statistics.
      </p>

      {stats.postingCount === 0 ? (
        <EmptyState title="No postings yet" message="Post a job and its applicants will be summarised here.">
          <Link to="/recruiter/post" className="btn-primary" style={{ textDecoration: "none", color: "#fff", display: "inline-block" }}>Post a job</Link>
        </EmptyState>
      ) : (
        <>
          <div className="dash-grid-4" style={{ marginBottom: 16 }}>
            <StatCard label="Active postings" value={stats.postingCount} icon={Briefcase}
              hint={stats.avgCtc !== null ? `Average CTC ₹${stats.avgCtc} LPA` : undefined} />
            <StatCard label="Total applicants" value={stats.totalApplicants} icon={Users} accent="var(--mustard)" />
            <StatCard label="Shortlist rate" value={`${stats.shortlistRate}%`} icon={TrendingUp} accent="var(--sage)"
              hint="Shortlisted, interview or offer" />
            <StatCard label="Average CGPA" value={stats.avgCgpa !== null ? stats.avgCgpa : "—"} icon={GraduationCap} accent="var(--rust)"
              hint={stats.avgCgpa !== null ? "of all applicants" : "No applicants yet"} />
          </div>

          <div className="dash-grid-2">
            <DashboardCard title="Applicants by status" subtitle="All applicants across your postings">
              <DonutChart data={statusData} centerLabel="Applicants" emptyMessage="No applicants yet. Their status will appear here." />
            </DashboardCard>

            <DashboardCard title="Applicants per posting" subtitle="Which of your jobs attract the most applicants">
              <BarChart title="Applicants per posting" data={stats.applicantsPerJob} emptyMessage="None of your postings has applicants yet." />
              {stats.jobsWithoutApplicants.length > 0 && (
                <p style={{ fontSize: 12.5, color: "var(--muted)", margin: "12px 0 0", lineHeight: 1.5 }}>
                  No applicants yet: {stats.jobsWithoutApplicants.join(", ")}
                </p>
              )}
            </DashboardCard>

            <DashboardCard title="Hiring funnel" subtitle="How many applicants reached each stage">
              {stats.totalApplicants === 0 ? (
                <EmptyState message="The funnel appears once someone applies." />
              ) : (
                stats.funnel.map((step) => (
                  <ProgressBar key={step.label} label={step.label} value={step.percent}
                    detail={`${step.count} (${step.percent}%)`} color={STATUS_CHART_COLORS[step.label]} />
                ))
              )}
            </DashboardCard>
          </div>
        </>
      )}
    </div>
  );
}
