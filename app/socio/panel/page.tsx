"use client";

import React, { useState, useEffect, useCallback } from "react";
import Image from "next/image";
import type { InternshipOpening } from "@/lib/internship-openings";

interface Applicant {
  id: string;
  full_name: string;
  course_year_dept: string;
  phone_number: string;
  email: string;
  portfolio_link: string;
  role_interest: string;
  existing_skills: string;
  why_consider: string;
  project_experience: string;
  startup_comfort: string;
  work_sample: string;
  hours_per_week: string;
  internship_goals: string;
  resume_url: string;
  resume_file_name: string;
  campus_id: string;
  created_at: string;
  status: "pending" | "reviewed" | "shortlisted" | "hired" | "alumni" | "rejected";
}

interface InterviewScore {
  id: string;
  applicant_id: string;
  interviewer: string;
  communication: number;
  technical_depth: number;
  problem_solving: number;
  culture_fit: number;
  ownership: number;
  total: number;
  created_at: string;
}

type MailType = "shortlisted" | "selected" | "rejected" | "interview" | "custom";

const statusColors = {
  pending: "bg-blue-50 text-blue-700 border border-blue-200",
  reviewed: "bg-sky-50 text-sky-700 border border-sky-200",
  shortlisted: "bg-emerald-50 text-emerald-700 border border-emerald-200",
  hired: "bg-violet-50 text-violet-700 border border-violet-200",
  alumni: "bg-slate-100 text-slate-700 border border-slate-300",
  rejected: "bg-rose-50 text-rose-700 border border-rose-200",
};

const roleColors: Record<string, string> = {
  "Frontend Development": "bg-cyan-50 text-cyan-700 border border-cyan-200",
  "Database Handling": "bg-orange-50 text-orange-700 border border-orange-200",
  "Operations": "bg-lime-50 text-lime-700 border border-lime-200",
  "Content Writing": "bg-pink-50 text-pink-700 border border-pink-200",
  "Marketing": "bg-indigo-50 text-indigo-700 border border-indigo-200",
  "Digital Marketing": "bg-teal-50 text-teal-700 border border-teal-200",
  "Legal Intern": "bg-violet-50 text-violet-700 border border-violet-200",
  "Video Editing / Videographer": "bg-fuchsia-50 text-fuchsia-700 border border-fuchsia-200",
};

const PANEL_SESSION_KEY = "socio_panel_admin_token";
const MASTER_ADMIN_SESSION_KEY = "socio_master_admin_token";
const PANEL_BYPASS_ONCE_KEY = "socio_panel_bypass_once";

export default function AdminDashboard() {
  const [applicants, setApplicants] = useState<Applicant[]>([]);
  const [openings, setOpenings] = useState<InternshipOpening[]>([]);
  const [activeTab, setActiveTab] = useState<"applicants" | "openings" | "announcement">("applicants");
  const [isLoadingOpenings, setIsLoadingOpenings] = useState(false);
  const [openingError, setOpeningError] = useState("");
  const [updatingOpeningRole, setUpdatingOpeningRole] = useState<string | null>(null);
  const [announcementRecipients, setAnnouncementRecipients] = useState("");
  const [announcementStatus, setAnnouncementStatus] = useState("");
  const [isSendingAnnouncement, setIsSendingAnnouncement] = useState(false);
  const [selectedApplicant, setSelectedApplicant] = useState<Applicant | null>(null);
  const [filterRole, setFilterRole] = useState<string>("");
  const [filterStatus, setFilterStatus] = useState<string>("");
  const [searchDraft, setSearchDraft] = useState<string>("");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [password, setPassword] = useState("");
  const [adminToken, setAdminToken] = useState("");
  const [authError, setAuthError] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [sendingMailType, setSendingMailType] = useState<MailType | null>(null);
  const [page, setPage] = useState(1);
  const [pageSize] = useState(20);
  const [totalApplicants, setTotalApplicants] = useState(0);
  const [interviewer, setInterviewer] = useState("Sachin");
  const [rubricScores, setRubricScores] = useState<number[]>([0, 0, 0, 0, 0]);
  const [interviewScores, setInterviewScores] = useState<InterviewScore[]>([]);
  const [isSavingScore, setIsSavingScore] = useState(false);
  const [showInterviewModal, setShowInterviewModal] = useState(false);
  const [interviewVenue, setInterviewVenue] = useState("");
  const [interviewDate, setInterviewDate] = useState("");
  const [interviewTime, setInterviewTime] = useState("");
  const [isSendingInterviewMail, setIsSendingInterviewMail] = useState(false);
  const [showCustomMailModal, setShowCustomMailModal] = useState(false);
  const [customSubject, setCustomSubject] = useState("");
  const [customCc, setCustomCc] = useState("");
  const [customBody, setCustomBody] = useState("");
  const [isSendingCustomMail, setIsSendingCustomMail] = useState(false);
  const [sentMailMap, setSentMailMap] = useState<Record<string, Partial<Record<MailType, string>>>>({});

  const rubricLabels = [
    "Communication",
    "Technical Depth",
    "Problem Solving",
    "Culture Fit",
    "Ownership",
  ];

  const interviewerOptions = [
    "Sachin",
    "Surya",
    "Smitha",
    "Guest 1",
    "Guest 2",
  ];

  const totalScore = rubricScores.reduce((sum, value) => sum + value, 0);
  const averageScore = interviewScores.length
    ? Math.round(
        interviewScores.reduce((sum, score) => sum + (score.total || 0), 0) /
          interviewScores.length
      )
    : 0;

  const fetchApplicants = useCallback(async () => {
    if (!adminToken) {
      return;
    }
    setIsLoading(true);
    try {
      const params = new URLSearchParams({
        page: String(page),
        limit: String(pageSize),
      });

      if (filterRole) params.set("role", filterRole);
      if (filterStatus) params.set("status", filterStatus);
      if (searchQuery.trim()) params.set("search", searchQuery.trim());

      const response = await fetch(`/api/admin/applicants?${params.toString()}`, {
        headers: {
          "x-admin-password": adminToken,
        },
      });

      if (!response.ok) {
        const payload = await response.json().catch(() => ({}));
        const message = payload?.error || "Failed to load applicants.";
        alert(message);
        return;
      }

      const payload = await response.json();
      const data = payload?.data as Applicant[] | undefined;
      const total = payload?.pagination?.total as number | undefined;

      if (!data || data.length === 0) {
        console.log("No applicants found");
        setApplicants([]);
        setTotalApplicants(total || 0);
      } else {
        setApplicants(data);
        setTotalApplicants(total || 0);
      }
    } catch (err) {
      console.error("Fetch error:", err);
      alert("Failed to load applicants. Please check console for details.");
    }
    setIsLoading(false);
  }, [adminToken, page, pageSize, filterRole, filterStatus, searchQuery]);

  const fetchOpenings = useCallback(async () => {
    if (!adminToken) return;
    setIsLoadingOpenings(true);
    setOpeningError("");
    try {
      const response = await fetch("/api/admin/openings", {
        headers: { "x-admin-password": adminToken },
        cache: "no-store",
      });
      const payload = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(payload?.error || "Failed to load openings.");
      setOpenings(Array.isArray(payload?.data) ? payload.data : []);
    } catch (error) {
      setOpeningError(error instanceof Error ? error.message : "Failed to load openings.");
    } finally {
      setIsLoadingOpenings(false);
    }
  }, [adminToken]);

  const toggleOpening = async (opening: InternshipOpening) => {
    setUpdatingOpeningRole(opening.role_name);
    setOpeningError("");
    try {
      const response = await fetch("/api/admin/openings", {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          "x-admin-password": adminToken,
        },
        body: JSON.stringify({ roleName: opening.role_name, isOpen: !opening.is_open }),
      });
      const payload = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(payload?.error || "Failed to update this opening.");
      setOpenings((previous) => previous.map((item) =>
        item.role_name === opening.role_name ? payload.data as InternshipOpening : item
      ));
    } catch (error) {
      setOpeningError(error instanceof Error ? error.message : "Failed to update this opening.");
    } finally {
      setUpdatingOpeningRole(null);
    }
  };

  const sendOpeningAnnouncement = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setAnnouncementStatus("");
    setIsSendingAnnouncement(true);
    try {
      const response = await fetch("/api/admin/openings/announcement", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-admin-password": adminToken,
        },
        body: JSON.stringify({ recipients: announcementRecipients }),
      });
      const payload = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(payload?.error || "Could not send the announcement.");
      const skipped = Number(payload.skipped) || 0;
      setAnnouncementStatus(`Sent successfully to ${payload.sent} ${payload.sent === 1 ? "recipient" : "recipients"}${skipped ? `; skipped ${skipped} unsubscribed ${skipped === 1 ? "address" : "addresses"}` : ""}.`);
      setAnnouncementRecipients("");
    } catch (error) {
      setAnnouncementStatus(error instanceof Error ? error.message : "Could not send the announcement.");
    } finally {
      setIsSendingAnnouncement(false);
    }
  };

  const announcementRecipientCount = new Set(
    announcementRecipients.split(/[\s,;]+/).map((email) => email.trim().toLowerCase()).filter(Boolean)
  ).size;

  useEffect(() => {
    if (isAuthenticated) {
      fetchApplicants();
    }
  }, [isAuthenticated, fetchApplicants]);

  useEffect(() => {
    if (isAuthenticated) void fetchOpenings();
  }, [isAuthenticated, fetchOpenings]);

  useEffect(() => {
    const timeout = setTimeout(() => {
      setSearchQuery(searchDraft.trim());
    }, 300);

    return () => clearTimeout(timeout);
  }, [searchDraft]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const savedPanelToken = window.sessionStorage.getItem(PANEL_SESSION_KEY) || "";
    if (savedPanelToken) {
      setPassword(savedPanelToken);
      setAdminToken(savedPanelToken);
      setIsAuthenticated(true);
      return;
    }

    const masterToken = window.sessionStorage.getItem(MASTER_ADMIN_SESSION_KEY) || "";
    const allowBypass = window.sessionStorage.getItem(PANEL_BYPASS_ONCE_KEY) === "1";
    if (!masterToken || !allowBypass) return;

    window.sessionStorage.removeItem(PANEL_BYPASS_ONCE_KEY);
    setPassword(masterToken);
    setAdminToken(masterToken);
    setIsAuthenticated(true);
    window.sessionStorage.setItem(PANEL_SESSION_KEY, masterToken);
  }, []);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (password === "socio2026") {
      setIsAuthenticated(true);
      setAdminToken(password);
      setAuthError("");
      if (typeof window !== "undefined") {
        window.sessionStorage.setItem(PANEL_SESSION_KEY, password);
        window.sessionStorage.setItem(MASTER_ADMIN_SESSION_KEY, password);
      }
    } else {
      setAuthError("Incorrect password. Please try again.");
    }
  };

  const handleLogout = () => {
    setIsAuthenticated(false);
    setPassword("");
    setAdminToken("");
    setAuthError("");
    if (typeof window !== "undefined") {
      window.sessionStorage.removeItem(PANEL_SESSION_KEY);
      window.sessionStorage.removeItem(MASTER_ADMIN_SESSION_KEY);
      window.sessionStorage.removeItem(PANEL_BYPASS_ONCE_KEY);
    }
  };

  const updateStatus = async (id: string, status: Applicant["status"]) => {
    const response = await fetch("/api/admin/applicants", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-admin-password": adminToken,
      },
      body: JSON.stringify({ id, status }),
    });

    if (!response.ok) {
      const payload = await response.json().catch(() => ({}));
      const message = payload?.error || "Failed to update status.";
      alert(message);
      return;
    }

    setApplicants((prev) =>
      prev.map((app) => (app.id === id ? { ...app, status } : app))
    );
    if (selectedApplicant?.id === id) {
      setSelectedApplicant((prev) => (prev ? { ...prev, status } : null));
    }
  };

  const getCcFromPrompt = (): string[] | null => {
    if (typeof window === "undefined") return [];

    const wantsCc = window.confirm("Do you want to add any CC recipients for this email?");
    if (!wantsCc) return [];

    const input = window.prompt("Enter CC email(s), comma-separated:", "");
    if (!input) return [];

    const emails = input
      .split(",")
      .map((entry) => entry.trim().toLowerCase())
      .filter(Boolean);

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    const invalid = emails.find((entry) => !emailRegex.test(entry));

    if (invalid) {
      alert(`Invalid CC email: ${invalid}`);
      return null;
    }

    return Array.from(new Set(emails));
  };

  const sendCandidateMail = async (type: "shortlisted" | "selected" | "rejected") => {
    if (!selectedApplicant) return;

    const sentAt = sentMailMap[selectedApplicant.id]?.[type];
    if (sentAt) {
      const shouldResend = window.confirm(
        `This ${type} email was already sent on ${formatDate(sentAt)}. Do you want to send it again?`
      );
      if (!shouldResend) return;
    }

    const ccEmails = getCcFromPrompt();
    if (ccEmails === null) return;

    setSendingMailType(type);
    try {
      const response = await fetch("/api/admin/notify", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-admin-password": adminToken,
        },
        body: JSON.stringify({
          type,
          email: selectedApplicant.email,
          fullName: selectedApplicant.full_name,
          roleInterest: selectedApplicant.role_interest,
          ccEmails,
        }),
      });

      if (!response.ok) {
        const payload = await response.json().catch(() => ({}));
        const message = payload?.error || "Failed to send email.";
        alert(message);
        return;
      }

      const messages = {
        shortlisted: "Shortlist email sent.",
        selected: "Selection email sent.",
        rejected: "Rejection email sent respectfully."
      };

      setSentMailMap((prev) => ({
        ...prev,
        [selectedApplicant.id]: {
          ...(prev[selectedApplicant.id] || {}),
          [type]: new Date().toISOString(),
        },
      }));

      alert(messages[type]);
    } catch (error) {
      alert("Failed to send email.");
    } finally {
      setSendingMailType(null);
    }
  };

  const sendInterviewMail = async () => {
    if (!selectedApplicant) return;
    if (!interviewVenue || !interviewDate || !interviewTime) {
      alert("Please enter venue, date, and time.");
      return;
    }
    const sentAt = sentMailMap[selectedApplicant.id]?.interview;
    if (sentAt) {
      const shouldResend = window.confirm(
        `Interview call email was already sent on ${formatDate(sentAt)}. Do you want to send it again?`
      );
      if (!shouldResend) return;
    }

    const ccEmails = getCcFromPrompt();
    if (ccEmails === null) return;

    setIsSendingInterviewMail(true);
    try {
      const response = await fetch("/api/admin/notify", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-admin-password": adminToken,
        },
        body: JSON.stringify({
          type: "interview",
          email: selectedApplicant.email,
          fullName: selectedApplicant.full_name,
          roleInterest: selectedApplicant.role_interest,
          venue: interviewVenue,
          date: interviewDate,
          time: interviewTime,
          ccEmails,
        }),
      });
      if (!response.ok) {
        const payload = await response.json().catch(() => ({}));
        const message = payload?.error || "Failed to send interview email.";
        alert(message);
        return;
      }
      alert("Interview call email sent.");
      setSentMailMap((prev) => ({
        ...prev,
        [selectedApplicant.id]: {
          ...(prev[selectedApplicant.id] || {}),
          interview: new Date().toISOString(),
        },
      }));
      setShowInterviewModal(false);
      setInterviewVenue("");
      setInterviewDate("");
      setInterviewTime("");
    } catch (error) {
      alert("Failed to send interview email.");
    } finally {
      setIsSendingInterviewMail(false);
    }
  };

  const sendCustomMail = async () => {
    if (!selectedApplicant) return;

    const subject = customSubject.trim();
    const body = customBody.trim();

    if (!subject || !body) {
      alert("Please enter both subject and body.");
      return;
    }

    const ccEmails = customCc
      .split(",")
      .map((entry) => entry.trim().toLowerCase())
      .filter(Boolean);

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    const invalid = ccEmails.find((entry) => !emailRegex.test(entry));
    if (invalid) {
      alert(`Invalid CC email: ${invalid}`);
      return;
    }

    const sentAt = sentMailMap[selectedApplicant.id]?.custom;
    if (sentAt) {
      const shouldResend = window.confirm(
        `Custom email was already sent on ${formatDate(sentAt)}. Do you want to send it again?`
      );
      if (!shouldResend) return;
    }

    setIsSendingCustomMail(true);
    setSendingMailType("custom");
    try {
      const response = await fetch("/api/admin/notify", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-admin-password": adminToken,
        },
        body: JSON.stringify({
          type: "custom",
          email: selectedApplicant.email,
          fullName: selectedApplicant.full_name,
          roleInterest: selectedApplicant.role_interest,
          customSubject: subject,
          customBody: body,
          ccEmails: Array.from(new Set(ccEmails)),
        }),
      });

      if (!response.ok) {
        const payload = await response.json().catch(() => ({}));
        const message = payload?.error || "Failed to send custom email.";
        alert(message);
        return;
      }

      setSentMailMap((prev) => ({
        ...prev,
        [selectedApplicant.id]: {
          ...(prev[selectedApplicant.id] || {}),
          custom: new Date().toISOString(),
        },
      }));

      alert("Custom email sent.");
      setShowCustomMailModal(false);
      setCustomSubject("");
      setCustomCc("");
      setCustomBody("");
    } catch (error) {
      alert("Failed to send custom email.");
    } finally {
      setIsSendingCustomMail(false);
      setSendingMailType(null);
    }
  };

  const downloadByPreference = async () => {
    try {
      const response = await fetch(`/api/admin/export?format=xlsx`, {
        headers: {
          "x-admin-password": adminToken,
        },
      });

      if (!response.ok) {
        const payload = await response.json().catch(() => ({}));
        const message = payload?.error || "Failed to download.";
        alert(message);
        return;
      }

      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `applicants_export.xlsx`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    } catch (error) {
      alert("Failed to download.");
    }
  };

  const fetchInterviewScores = useCallback(
    async (applicantId: string) => {
      if (!adminToken) return;
      try {
        const response = await fetch(`/api/admin/scores?applicantId=${applicantId}`, {
          headers: {
            "x-admin-password": adminToken,
          },
        });

        if (!response.ok) {
          const payload = await response.json().catch(() => ({}));
          const message = payload?.error || "Failed to load interview scores.";
          alert(message);
          return;
        }

        const payload = await response.json();
        setInterviewScores(payload?.data || []);
      } catch (error) {
        alert("Failed to load interview scores.");
      }
    },
    [adminToken]
  );

  const saveInterviewScore = async () => {
    if (!selectedApplicant) return;
    if (!interviewer) return;
    setIsSavingScore(true);

    try {
      const response = await fetch("/api/admin/scores", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-admin-password": adminToken,
        },
        body: JSON.stringify({
          applicantId: selectedApplicant.id,
          interviewer,
          scores: {
            communication: rubricScores[0],
            technicalDepth: rubricScores[1],
            problemSolving: rubricScores[2],
            cultureFit: rubricScores[3],
            ownership: rubricScores[4],
          },
        }),
      });

      if (!response.ok) {
        const payload = await response.json().catch(() => ({}));
        const message = payload?.error || "Failed to save score.";
        alert(message);
        return;
      }

      await fetchInterviewScores(selectedApplicant.id);
    } catch (error) {
      alert("Failed to save score.");
    } finally {
      setIsSavingScore(false);
    }
  };

  useEffect(() => {
    if (selectedApplicant) {
      fetchInterviewScores(selectedApplicant.id);
      setRubricScores([0, 0, 0, 0, 0]);
      setInterviewer("Sachin");
    } else {
      setInterviewScores([]);
    }
  }, [selectedApplicant, fetchInterviewScores]);

  const totalPages = Math.max(1, Math.ceil(totalApplicants / pageSize));

  useEffect(() => {
    setPage(1);
  }, [filterRole, filterStatus, searchQuery]);

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const selectedMailState = selectedApplicant ? (sentMailMap[selectedApplicant.id] || {}) : {};

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-slate-50 text-slate-900 flex items-center justify-center p-4">
        <div className="w-full max-w-lg">
          <div className="bg-white border border-slate-200 rounded-xl p-7 md:p-8 shadow-sm">
            <div className="flex items-center justify-between mb-6">
              <Image src="/socio.svg" alt="SOCIO" width={120} height={36} />
              <span className="text-xs px-3 py-1 rounded-full bg-slate-100 border border-slate-200 text-slate-600">ADMIN</span>
            </div>
            <h1 className="text-2xl md:text-3xl font-bold leading-tight mb-2">SOCIO Admin Panel</h1>
            <p className="text-slate-600 mb-6">Sign in to review and manage internship applications.</p>

            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <label className="text-xs uppercase tracking-[0.3em] text-slate-500 font-semibold">Password</label>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter admin password"
                  className="mt-2 w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-[#154CB3]/20 focus:border-[#154CB3] transition-colors outline-none text-slate-900 placeholder:text-slate-400"
                />
              </div>
              {authError && (
                <p className="text-rose-600 text-sm font-semibold text-center">{authError}</p>
              )}
              <button
                type="submit"
                className="w-full bg-[#154CB3] hover:bg-[#0f3d8f] text-white font-semibold py-2.5 px-6 rounded-xl transition-colors"
              >
                Access Dashboard
              </button>
              <a
                href="/socio/mail"
                className="block w-full text-center bg-white border border-slate-300 hover:border-[#154CB3]/40 text-slate-700 font-semibold py-2.5 px-6 rounded-xl transition-colors"
              >
                Open SOCIO Mail
              </a>
            </form>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 relative overflow-x-hidden">
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="bg-white rounded-xl px-3 py-2 border border-slate-200">
              <Image src="/socio.svg" alt="SOCIO" width={100} height={30} />
            </div>
            <div>
              <h1 className="text-xl font-semibold">Admin Dashboard</h1>
              <p className="text-xs text-slate-500">Internship applications</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={() => activeTab === "applicants" ? fetchApplicants() : activeTab === "openings" ? void fetchOpenings() : undefined}
              disabled={activeTab === "announcement" || (activeTab === "applicants" ? isLoading : isLoadingOpenings)}
              className="text-sm px-3 py-2 rounded-lg bg-white border border-slate-200 hover:border-[#154CB3]/40 hover:text-[#154CB3] disabled:opacity-50"
            >
              {activeTab === "announcement" ? "Refresh" : (activeTab === "applicants" ? isLoading : isLoadingOpenings) ? "Loading..." : "Refresh"}
            </button>
            <button
              onClick={handleLogout}
              className="text-sm px-3 py-2 rounded-lg bg-rose-50 border border-rose-200 text-rose-700 hover:bg-rose-100"
            >
              Logout
            </button>
          </div>
        </div>
      </header>

      <nav role="tablist" aria-label="Admin dashboard sections" className="relative z-10 max-w-[1400px] mx-auto px-3 md:px-4 pt-4">
        <div className="inline-flex rounded-xl border border-slate-200 bg-white p-1 shadow-sm">
          <button
            type="button"
            role="tab"
            id="applicants-tab"
            aria-controls="applicants-panel"
            aria-selected={activeTab === "applicants"}
            onClick={() => setActiveTab("applicants")}
            className={`rounded-lg px-4 py-2 text-sm font-semibold transition-colors ${activeTab === "applicants" ? "bg-[#154CB3] text-white" : "text-slate-600 hover:bg-slate-100"}`}
          >
            Applicants
          </button>
          <button
            type="button"
            role="tab"
            id="openings-tab"
            aria-controls="openings-panel"
            aria-selected={activeTab === "openings"}
            onClick={() => setActiveTab("openings")}
            className={`rounded-lg px-4 py-2 text-sm font-semibold transition-colors ${activeTab === "openings" ? "bg-[#154CB3] text-white" : "text-slate-600 hover:bg-slate-100"}`}
          >
            Internship Openings
          </button>
          <button
            type="button"
            role="tab"
            id="announcement-tab"
            aria-controls="announcement-panel"
            aria-selected={activeTab === "announcement"}
            onClick={() => setActiveTab("announcement")}
            className={`rounded-lg px-4 py-2 text-sm font-semibold transition-colors ${activeTab === "announcement" ? "bg-[#154CB3] text-white" : "text-slate-600 hover:bg-slate-100"}`}
          >
            Email Reminder
          </button>
        </div>
      </nav>

      <section
        id="announcement-panel"
        role="tabpanel"
        aria-labelledby="announcement-tab"
        hidden={activeTab !== "announcement"}
        className="relative z-10 max-w-[1400px] mx-auto px-3 md:px-4 pt-4 pb-8"
      >
        <div className="grid gap-4 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
          <form onSubmit={sendOpeningAnnouncement} className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="mb-5">
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#154CB3]">Recruitment email</p>
              <h2 className="mt-1 text-xl font-bold text-slate-900">Send the internship reminder</h2>
              <p className="mt-2 text-sm leading-6 text-slate-600">Paste comma-separated addresses. Each person gets their own copy, and the recipient list stays private.</p>
            </div>
            <label htmlFor="announcement-recipients" className="text-sm font-semibold text-slate-800">Recipients</label>
            <textarea
              id="announcement-recipients"
              value={announcementRecipients}
              onChange={(event) => setAnnouncementRecipients(event.target.value)}
              placeholder="student1@example.com, student2@example.com, student3@example.com"
              rows={6}
              spellCheck={false}
              className="mt-2 w-full resize-y rounded-lg border border-slate-300 bg-white px-3 py-3 text-sm text-slate-900 outline-none transition focus:border-[#154CB3] focus:ring-2 focus:ring-[#154CB3]/15"
            />
            <div className="mt-2 flex items-center justify-between gap-3 text-xs text-slate-500">
              <span>Separate addresses with commas or new lines.</span>
              <span className={announcementRecipientCount > 100 ? "font-semibold text-rose-700" : ""}>{announcementRecipientCount} / 100</span>
            </div>
            {announcementStatus && (
              <p role="status" className={`mt-4 rounded-lg border px-3 py-2 text-sm ${announcementStatus.startsWith("Sent successfully") ? "border-emerald-200 bg-emerald-50 text-emerald-800" : "border-amber-200 bg-amber-50 text-amber-800"}`}>
                {announcementStatus}
              </p>
            )}
            <button
              type="submit"
              disabled={isSendingAnnouncement || announcementRecipientCount === 0 || announcementRecipientCount > 100}
              className="mt-5 inline-flex w-full items-center justify-center rounded-lg bg-[#154CB3] px-4 py-3 text-sm font-bold text-white transition hover:bg-[#103e92] disabled:cursor-not-allowed disabled:opacity-50"
            >
              {isSendingAnnouncement ? "Sending…" : `Send reminder${announcementRecipientCount ? ` to ${announcementRecipientCount}` : ""}`}
            </button>
          </form>

          <article className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
            <div className="border-b border-slate-200 bg-slate-50 px-5 py-3 text-xs text-slate-500">
              <span className="font-semibold text-slate-700">Subject:</span> SOCIO Internship Applications Are Open
            </div>
            <div className="bg-[#154CB3] px-6 py-5 text-center text-white">
              <p className="text-2xl font-extrabold tracking-wide">SOCIO</p>
              <p className="mt-1 text-[10px] font-semibold tracking-[0.25em] text-blue-100">BUILD WITH US</p>
            </div>
            <div className="p-6 sm:p-8">
              <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#154CB3]">Internship opportunities</p>
              <h3 className="mt-2 text-2xl font-bold text-slate-900">Applications are open</h3>
              <p className="mt-5 text-sm leading-6 text-slate-600">Hi there,</p>
              <p className="mt-3 text-sm leading-6 text-slate-600">SOCIO is welcoming students who want to contribute to real projects and learn as part of a hands-on team.</p>
              <p className="mt-3 text-sm leading-6 text-slate-600">This is a hybrid internship, with remote work prioritized and in-person collaboration when needed.</p>
              <p className="mt-4 text-sm leading-6 text-slate-600">Current opportunities span software and product development, marketing and content, institutional business development, design, QA and testing, and product research and strategy, plus opportunities across operations, legal and video.</p>
              <p className="mt-4 text-sm leading-6 text-slate-600">Take a look at the role descriptions and apply for the opportunity that fits you best. Feel free to forward this email to a friend who you think would be a good fit.</p>
              <div className="mt-6 flex flex-wrap gap-3">
                <a href="https://www.withsocio.com/socio/careers/christid" target="_blank" rel="noreferrer" className="rounded-lg bg-[#154CB3] px-4 py-2.5 text-sm font-bold text-white">Apply to SOCIO</a>
                <a href="https://www.withsocio.com/socio/careers/christid/about-socio" target="_blank" rel="noreferrer" className="rounded-lg border border-slate-300 px-4 py-2.5 text-sm font-semibold text-slate-700">Explore open roles</a>
              </div>
            </div>
            <div className="border-t border-slate-100 bg-slate-50 px-6 py-4 text-xs leading-5 text-slate-500">SOCIO · Internship opportunities<br />You received this note because you may be interested in opportunities with SOCIO.</div>
          </article>
        </div>
      </section>

      <section
        id="openings-panel"
        role="tabpanel"
        aria-labelledby="openings-tab"
        hidden={activeTab !== "openings"}
        className="relative z-10 max-w-[1400px] mx-auto px-3 md:px-4 pt-4"
      >
        <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h2 className="text-base font-bold text-slate-900">Internship openings</h2>
              <p className="mt-1 text-sm text-slate-500">
                Closed roles disappear from the careers form. Existing applications stay in this dashboard.
              </p>
            </div>
            <button
              type="button"
              onClick={() => void fetchOpenings()}
              disabled={isLoadingOpenings}
              className="rounded-lg border border-slate-200 px-3 py-2 text-sm font-semibold text-slate-700 hover:border-[#154CB3]/40 hover:text-[#154CB3] disabled:opacity-50"
            >
              {isLoadingOpenings ? "Refreshing…" : "Refresh openings"}
            </button>
          </div>
          {openingError && (
            <p role="alert" className="mt-3 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700">
              {openingError}
            </p>
          )}
          {isLoadingOpenings && openings.length === 0 ? (
            <p className="mt-4 text-sm text-slate-500">Loading openings…</p>
          ) : openings.length === 0 ? (
            <p className="mt-4 text-sm text-slate-500">No opening records were found.</p>
          ) : (
            <div className="mt-4 grid gap-2 md:grid-cols-2 xl:grid-cols-3">
              {openings.map((opening) => (
                <div key={opening.role_name} className="flex items-center justify-between gap-3 rounded-lg border border-slate-200 px-3 py-3">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-slate-900">{opening.role_name}</p>
                    <p className={`mt-1 text-xs font-semibold ${opening.is_open ? "text-emerald-700" : "text-slate-500"}`}>
                      {opening.is_open ? "Applications open" : "Applications closed"}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => void toggleOpening(opening)}
                    disabled={updatingOpeningRole !== null}
                    aria-label={`${opening.is_open ? "Close" : "Open"} applications for ${opening.role_name}`}
                    className={`shrink-0 rounded-lg px-3 py-2 text-xs font-bold transition-colors disabled:cursor-wait disabled:opacity-50 ${
                      opening.is_open
                        ? "border border-rose-200 bg-rose-50 text-rose-700 hover:bg-rose-100"
                        : "bg-emerald-600 text-white hover:bg-emerald-700"
                    }`}
                  >
                    {updatingOpeningRole === opening.role_name
                      ? "Saving…"
                      : opening.is_open ? "Close applications" : "Open applications"}
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      <div
        id="applicants-panel"
        role="tabpanel"
        aria-labelledby="applicants-tab"
        hidden={activeTab !== "applicants"}
        className="relative z-10 max-w-[1400px] mx-auto px-3 md:px-4 py-4 grid xl:grid-cols-[260px_minmax(0,1fr)] gap-3"
      >
        <aside className="space-y-5">
          <div className="bg-white border border-slate-200 rounded-xl p-3.5 shadow-sm">
            <p className="text-xs uppercase tracking-[0.3em] text-slate-400">Metrics</p>
            <div className="mt-4 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm text-slate-600">Total applicants</span>
                <span className="text-lg font-semibold text-slate-900">{totalApplicants}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-slate-600">Results</span>
                <span className="text-lg font-semibold text-slate-900">{totalApplicants}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-slate-600">Page</span>
                <span className="text-lg font-semibold text-slate-900">{page}/{totalPages}</span>
              </div>
            </div>
          </div>

          <div className="bg-white border border-slate-200 rounded-xl p-3.5 space-y-2.5 shadow-sm">
            <p className="text-xs uppercase tracking-[0.3em] text-slate-400">Filters</p>
            <input
              type="text"
              placeholder="Search name, email, campus..."
              value={searchDraft}
              onChange={(e) => setSearchDraft(e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl bg-slate-50 border border-slate-200 focus:ring-2 focus:ring-[#154CB3]/20 focus:border-[#154CB3] outline-none text-slate-900 placeholder:text-slate-400"
            />
            <select
              value={filterRole}
              onChange={(e) => setFilterRole(e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl bg-white border border-slate-200 focus:ring-2 focus:ring-[#154CB3]/20 focus:border-[#154CB3] outline-none text-slate-900"
            >
              <option value="">All Roles</option>
              {openings.map((opening) => (
                <option key={opening.role_name} value={opening.role_name}>{opening.role_name}</option>
              ))}
            </select>
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl bg-white border border-slate-200 focus:ring-2 focus:ring-[#154CB3]/20 focus:border-[#154CB3] outline-none text-slate-900"
            >
              <option value="">All Status</option>
              <option value="pending">Pending</option>
              <option value="reviewed">Reviewed</option>
              <option value="shortlisted">Shortlisted</option>
              <option value="hired">Hired</option>
              <option value="alumni">Alumni</option>
              <option value="rejected">Rejected</option>
            </select>
          </div>

          <div className="bg-white border border-slate-200 rounded-xl p-3.5 space-y-3 shadow-sm">
            <p className="text-xs uppercase tracking-[0.3em] text-slate-400">Exports</p>
            <button
              onClick={downloadByPreference}
              className="w-full px-4 py-2.5 rounded-xl bg-[#154CB3] text-white hover:bg-[#0f3d8f] text-sm font-semibold transition-colors"
            >
              Download Applicants Details
            </button>
          </div>
        </aside>

        <div className="grid xl:grid-cols-[340px_minmax(0,1fr)] gap-4 min-w-0">
          <div className="space-y-3 min-w-0">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-xl">Applicants</h2>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setPage((prev) => Math.max(1, prev - 1))}
                  disabled={page <= 1 || isLoading}
                  className="px-3 py-2 rounded-xl bg-white border border-slate-200 text-sm disabled:opacity-50"
                >
                  Prev
                </button>
                <span className="text-xs text-slate-500 min-w-16 text-center">{page}/{totalPages}</span>
                <button
                  onClick={() => setPage((prev) => Math.min(totalPages, prev + 1))}
                  disabled={page >= totalPages || isLoading}
                  className="px-3 py-2 rounded-xl bg-white border border-slate-200 text-sm disabled:opacity-50"
                >
                  Next
                </button>
              </div>
            </div>

            <div className="space-y-2.5 max-h-[calc(100vh-210px)] overflow-y-auto pr-1">
              {applicants.length === 0 && !isLoading ? (
                <div className="bg-white border border-slate-200 rounded-xl p-6 text-center">
                  <p className="text-slate-600">No applicants yet</p>
                  <button onClick={fetchApplicants} disabled={isLoading} className="text-xs text-[#154CB3] mt-2">
                    {isLoading ? "Refreshing..." : "Try refreshing"}
                  </button>
                </div>
              ) : (
                applicants.map((applicant) => (
                  <button
                    key={applicant.id}
                    onClick={() => setSelectedApplicant(applicant)}
                    className={`w-full text-left bg-white border rounded-xl p-3 transition-all hover:border-[#154CB3]/40 hover:shadow-sm ${
                      selectedApplicant?.id === applicant.id
                        ? "border-[#154CB3]/50 shadow-sm"
                        : "border-slate-200"
                    }`}
                  >
                    <div className="flex items-start justify-between">
                      <h3 className="font-semibold text-slate-900">{applicant.full_name}</h3>
                      <span className={`text-xs px-2 py-1 rounded-full ${statusColors[applicant.status]}`}>
                        {applicant.status.charAt(0).toUpperCase() + applicant.status.slice(1)}
                      </span>
                    </div>
                    <p className="text-xs text-slate-500 mt-1">{applicant.course_year_dept}</p>
                    <div className="flex items-center justify-between mt-3">
                      <span className={`text-xs px-2 py-1 rounded-full ${roleColors[applicant.role_interest] || "bg-slate-100 text-slate-700 border border-slate-200"}`}>
                        {applicant.role_interest}
                      </span>
                      <span className="text-xs text-slate-400">{applicant.campus_id.toUpperCase()}</span>
                    </div>
                  </button>
                ))
              )}
            </div>
          </div>

          <div className="min-w-0">
            {selectedApplicant ? (
              <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm min-w-0">
                <div className="p-4 border-b border-slate-200 bg-slate-50">
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div>
                      <h2 className="text-2xl font-semibold">{selectedApplicant.full_name}</h2>
                      <p className="text-slate-600 mt-1">{selectedApplicant.course_year_dept}</p>
                      <p className="text-xs text-slate-500 mt-2">Applied: {formatDate(selectedApplicant.created_at)}</p>
                    </div>
                    <div className="flex flex-col items-end gap-2">
                      <span className={`px-3 py-1 rounded-full text-sm ${statusColors[selectedApplicant.status]}`}>
                        {selectedApplicant.status.charAt(0).toUpperCase() + selectedApplicant.status.slice(1)}
                      </span>
                      <span className="px-3 py-1 rounded-full text-sm bg-slate-100 border border-slate-200 text-slate-700">
                        {selectedApplicant.campus_id.toUpperCase()}
                      </span>
                      {interviewScores.length > 0 && (
                        <span className="px-3 py-1 rounded-full text-sm bg-blue-50 border border-blue-200 text-blue-700">
                          Avg Score: {averageScore}/50
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                <div className="p-4 space-y-3.5">
                  <div className="bg-white border border-slate-200 rounded-xl p-3.5 space-y-3 min-w-0">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <h4 className="text-sm text-slate-600">Interview Scorecard</h4>
                      <span className="text-sm text-slate-700 font-semibold">Total: {totalScore}/50</span>
                    </div>
                    <div className="grid grid-cols-1 gap-3">
                      <div className="max-w-xs">
                        <label className="block text-xs font-semibold text-slate-600 mb-2">Interviewer</label>
                        <select
                          value={interviewer}
                          onChange={(e) => setInterviewer(e.target.value)}
                          className="w-full px-3 py-2 rounded-lg bg-white border border-slate-200 focus:ring-2 focus:ring-[#154CB3]/20 focus:border-[#154CB3] outline-none text-slate-900"
                        >
                          {interviewerOptions.map((option) => (
                            <option key={option} value={option}>
                              {option}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-5 gap-2.5">
                        {rubricLabels.map((label, index) => (
                          <div key={label} className="min-w-0">
                            <label className="block text-[11px] leading-tight font-semibold text-slate-600 mb-1.5">{label}</label>
                            <input
                              type="number"
                              min={0}
                              max={10}
                              value={rubricScores[index]}
                              onChange={(e) => {
                                const value = Number(e.target.value || 0);
                                setRubricScores((prev) =>
                                  prev.map((score, idx) =>
                                    idx === index ? Math.min(10, Math.max(0, value)) : score
                                  )
                                );
                              }}
                              className="w-full px-2.5 py-2 rounded-lg bg-white border border-slate-200 focus:ring-2 focus:ring-[#154CB3]/20 focus:border-[#154CB3] outline-none text-slate-900"
                            />
                          </div>
                        ))}
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <button
                        onClick={saveInterviewScore}
                        disabled={isSavingScore}
                        className="px-4 py-2 rounded-lg text-sm font-semibold bg-[#154CB3] text-white hover:bg-[#0f3d8f] disabled:opacity-60 transition-colors"
                      >
                        {isSavingScore ? "Saving..." : "Save Score"}
                      </button>
                      {interviewScores.length > 0 && (
                        <span className="text-sm text-slate-600">
                          Average: <span className="font-semibold">{averageScore}/50</span>
                        </span>
                      )}
                    </div>
                    {interviewScores.length > 0 && (
                      <div className="grid sm:grid-cols-2 gap-2">
                        {interviewScores.map((score) => (
                          <div key={score.id} className="flex items-center justify-between bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-sm">
                            <span className="font-medium text-slate-700">{score.interviewer}</span>
                            <span className="text-slate-500">{score.total}/50</span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="grid md:grid-cols-2 gap-3">
                    <div className="bg-slate-50 border border-slate-200 rounded-xl p-3.5">
                      <p className="text-xs text-slate-500">Email</p>
                      <a href={`mailto:${selectedApplicant.email}`} className="text-[#154CB3] font-medium text-sm break-all hover:underline">
                        {selectedApplicant.email}
                      </a>
                    </div>
                    <div className="bg-slate-50 border border-slate-200 rounded-xl p-3.5">
                      <p className="text-xs text-slate-500">Phone</p>
                      <a href={`tel:${selectedApplicant.phone_number}`} className="text-slate-900 font-medium text-sm hover:underline">
                        {selectedApplicant.phone_number}
                      </a>
                    </div>
                  </div>

                  <div className="grid md:grid-cols-2 gap-3">
                    <div>
                      <p className="text-xs text-slate-500 mb-2">Role Interest</p>
                      <span className={`inline-block px-3 py-1 rounded-full text-sm ${roleColors[selectedApplicant.role_interest] || "bg-slate-100 text-slate-700 border border-slate-200"}`}>
                        {selectedApplicant.role_interest}
                      </span>
                    </div>
                    <div>
                      <p className="text-xs text-slate-500 mb-2">Hours/Week</p>
                      <span className="inline-block px-3 py-1 rounded-full text-sm bg-slate-100 border border-slate-200 text-slate-700">
                        {selectedApplicant.hours_per_week} hours
                      </span>
                    </div>
                  </div>

                  <div className="grid md:grid-cols-2 gap-3">
                    {selectedApplicant.portfolio_link && (
                      <div>
                        <p className="text-xs text-slate-500 mb-1">Portfolio/LinkedIn</p>
                        <a
                          href={selectedApplicant.portfolio_link}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-[#154CB3] text-sm hover:underline break-all"
                        >
                          {selectedApplicant.portfolio_link}
                        </a>
                      </div>
                    )}
                    {selectedApplicant.work_sample && (
                      <div>
                        <p className="text-xs text-slate-500 mb-1">Work Sample</p>
                        <a
                          href={selectedApplicant.work_sample}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-[#154CB3] text-sm hover:underline break-all"
                        >
                          {selectedApplicant.work_sample}
                        </a>
                      </div>
                    )}
                  </div>

                  <div>
                    <p className="text-xs text-slate-500 mb-2">Skills & Tools</p>
                    <p className="text-slate-700 bg-slate-50 border border-slate-200 p-3.5 rounded-xl text-sm">
                      {selectedApplicant.existing_skills || "Not specified"}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs text-slate-500 mb-2">Why should we consider you?</p>
                    <p className="text-slate-700 bg-slate-50 border border-slate-200 p-3.5 rounded-xl text-sm">
                      {selectedApplicant.why_consider}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs text-slate-500 mb-2">Project/Experience</p>
                    <p className="text-slate-700 bg-slate-50 border border-slate-200 p-3.5 rounded-xl text-sm">
                      {selectedApplicant.project_experience}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs text-slate-500 mb-2">Comfortable with startup environment?</p>
                    <span className={`inline-block px-3 py-1 rounded-full text-sm ${
                      selectedApplicant.startup_comfort === "Yes"
                        ? "bg-emerald-50 border border-emerald-200 text-emerald-700"
                        : "bg-rose-50 border border-rose-200 text-rose-700"
                    }`}>
                      {selectedApplicant.startup_comfort}
                    </span>
                  </div>

                  <div>
                    <p className="text-xs text-slate-500 mb-2">What do you want to gain?</p>
                    <p className="text-slate-700 bg-slate-50 border border-slate-200 p-3.5 rounded-xl text-sm">
                      {selectedApplicant.internship_goals}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs text-slate-500 mb-2">Resume</p>
                    <a
                      href={selectedApplicant.resume_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 px-4 py-2 bg-[#154CB3] text-white rounded-lg hover:bg-[#0f3d8f] transition-colors text-sm font-semibold"
                    >
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                      </svg>
                      {selectedApplicant.resume_file_name}
                    </a>
                  </div>

                  <div className="border-t border-slate-200 pt-6">
                    <p className="text-xs text-slate-500 mb-3">Update Status</p>
                    <div className="grid grid-cols-2 lg:grid-cols-4 gap-2">
                      {([
                        { value: "pending", label: "Pending" },
                        { value: "reviewed", label: "Reviewed" },
                        { value: "shortlisted", label: "Shortlisted" },
                        { value: "hired", label: "Hired" },
                        { value: "alumni", label: "Alumni" },
                        { value: "rejected", label: "Rejected" },
                      ] as const).map(({ value, label }) => (
                        <button
                          key={value}
                          onClick={() => updateStatus(selectedApplicant.id, value)}
                          className={`px-4 py-2 rounded-lg text-sm font-semibold transition-all ${
                            selectedApplicant.status === value
                              ? "ring-2 ring-offset-2 ring-[#154CB3]"
                              : ""
                          } ${statusColors[value]}`}
                        >
                          {label}
                        </button>
                      ))}
                    </div>
                    <p className="text-xs text-slate-500 mt-6 mb-3">Send Email</p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-5 gap-2">
                      <button
                        onClick={() => sendCandidateMail("shortlisted")}
                        disabled={sendingMailType !== null}
                        className="px-4 py-2 rounded-lg text-sm font-semibold bg-sky-50 border border-sky-200 text-sky-700 hover:bg-sky-100 disabled:opacity-60"
                        title={selectedMailState.shortlisted ? `Sent on ${formatDate(selectedMailState.shortlisted)}` : ""}
                      >
                        {sendingMailType === "shortlisted"
                          ? "Sending..."
                          : selectedMailState.shortlisted
                            ? "Sent • Shortlist Email"
                            : "Send Shortlist Email"}
                      </button>
                      <button
                        onClick={() => sendCandidateMail("selected")}
                        disabled={sendingMailType !== null}
                        className="px-4 py-2 rounded-lg text-sm font-semibold bg-emerald-50 border border-emerald-200 text-emerald-700 hover:bg-emerald-100 disabled:opacity-60"
                        title={selectedMailState.selected ? `Sent on ${formatDate(selectedMailState.selected)}` : ""}
                      >
                        {sendingMailType === "selected"
                          ? "Sending..."
                          : selectedMailState.selected
                            ? "Sent • Selection Email"
                            : "Send Selection Email"}
                      </button>
                      <button
                        onClick={() => sendCandidateMail("rejected")}
                        disabled={sendingMailType !== null}
                        className="px-4 py-2 rounded-lg text-sm font-semibold bg-rose-50 border border-rose-200 text-rose-700 hover:bg-rose-100 disabled:opacity-60"
                        title={selectedMailState.rejected ? `Sent on ${formatDate(selectedMailState.rejected)}` : ""}
                      >
                        {sendingMailType === "rejected"
                          ? "Sending..."
                          : selectedMailState.rejected
                            ? "Sent • Rejection Email"
                            : "Send Rejection Email"}
                      </button>
                      <button
                        onClick={() => setShowInterviewModal(true)}
                        disabled={isSendingInterviewMail}
                        className="px-4 py-2 rounded-lg text-sm font-semibold bg-indigo-50 border border-indigo-200 text-indigo-700 hover:bg-indigo-100 disabled:opacity-60"
                        title={selectedMailState.interview ? `Sent on ${formatDate(selectedMailState.interview)}` : ""}
                      >
                        {isSendingInterviewMail
                          ? "Sending..."
                          : selectedMailState.interview
                            ? "Sent • Interview Call Email"
                            : "Send Interview Call Email"}
                      </button>
                      <button
                        onClick={() => setShowCustomMailModal(true)}
                        disabled={isSendingCustomMail || sendingMailType !== null}
                        className="px-4 py-2 rounded-lg text-sm font-semibold bg-amber-50 border border-amber-200 text-amber-700 hover:bg-amber-100 disabled:opacity-60"
                        title={selectedMailState.custom ? `Sent on ${formatDate(selectedMailState.custom)}` : ""}
                      >
                        {isSendingCustomMail
                          ? "Sending..."
                          : selectedMailState.custom
                            ? "Sent • Custom Email"
                            : "Send Custom Email"}
                      </button>
                    </div>

                    {showInterviewModal && (
                      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/35 backdrop-blur-sm">
                        <div className="bg-white rounded-xl p-6 shadow-lg w-full max-w-lg mx-3">
                          <h3 className="text-lg font-semibold mb-4">Send Interview Call Email</h3>
                          <div className="mb-3">
                            <label className="block text-xs font-semibold mb-1">Venue</label>
                            <input
                              type="text"
                              value={interviewVenue}
                              onChange={e => setInterviewVenue(e.target.value)}
                              className="w-full px-3 py-2 rounded-lg border border-slate-200 bg-slate-50 outline-none"
                              placeholder="Enter venue"
                            />
                          </div>
                          <div className="mb-3">
                            <label className="block text-xs font-semibold mb-1">Date</label>
                            <input
                              type="date"
                              value={interviewDate}
                              onChange={e => setInterviewDate(e.target.value)}
                              className="w-full px-3 py-2 rounded-lg border border-slate-200 bg-slate-50 outline-none"
                            />
                          </div>
                          <div className="mb-4">
                            <label className="block text-xs font-semibold mb-1">Time</label>
                            <input
                              type="time"
                              value={interviewTime}
                              onChange={e => setInterviewTime(e.target.value)}
                              className="w-full px-3 py-2 rounded-lg border border-slate-200 bg-slate-50 outline-none"
                            />
                          </div>
                          <div className="flex gap-2 justify-end">
                            <button
                              onClick={() => setShowInterviewModal(false)}
                              className="px-4 py-2 rounded-lg text-sm font-semibold bg-slate-100 border border-slate-200 text-slate-700 hover:bg-slate-200"
                              disabled={isSendingInterviewMail}
                            >
                              Cancel
                            </button>
                            <button
                              onClick={sendInterviewMail}
                              className="px-4 py-2 rounded-lg text-sm font-semibold bg-indigo-600 text-white hover:bg-indigo-700"
                              disabled={isSendingInterviewMail}
                            >
                              {isSendingInterviewMail ? "Sending..." : "Send Email"}
                            </button>
                          </div>
                        </div>
                      </div>
                    )}

                    {showCustomMailModal && (
                      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/35 backdrop-blur-sm">
                        <div className="bg-white rounded-xl p-6 shadow-lg w-full max-w-xl mx-3">
                          <h3 className="text-lg font-semibold mb-4">Send Custom Email</h3>
                          <div className="mb-3">
                            <label className="block text-xs font-semibold mb-1">Subject</label>
                            <input
                              type="text"
                              value={customSubject}
                              onChange={(e) => setCustomSubject(e.target.value)}
                              className="w-full px-3 py-2 rounded-lg border border-slate-200 bg-slate-50 outline-none"
                              placeholder="Enter subject"
                            />
                          </div>
                          <div className="mb-3">
                            <label className="block text-xs font-semibold mb-1">CC (comma-separated, optional)</label>
                            <input
                              type="text"
                              value={customCc}
                              onChange={(e) => setCustomCc(e.target.value)}
                              className="w-full px-3 py-2 rounded-lg border border-slate-200 bg-slate-50 outline-none"
                              placeholder="example1@mail.com, example2@mail.com"
                            />
                          </div>
                          <div className="mb-4">
                            <label className="block text-xs font-semibold mb-1">Body</label>
                            <textarea
                              value={customBody}
                              onChange={(e) => setCustomBody(e.target.value)}
                              rows={7}
                              className="w-full px-3 py-2 rounded-lg border border-slate-200 bg-slate-50 outline-none resize-y"
                              placeholder="Write your email body here"
                            />
                          </div>
                          <div className="flex gap-2 justify-end">
                            <button
                              onClick={() => setShowCustomMailModal(false)}
                              className="px-4 py-2 rounded-lg text-sm font-semibold bg-slate-100 border border-slate-200 text-slate-700 hover:bg-slate-200"
                              disabled={isSendingCustomMail}
                            >
                              Cancel
                            </button>
                            <button
                              onClick={sendCustomMail}
                              className="px-4 py-2 rounded-lg text-sm font-semibold bg-amber-600 text-white hover:bg-amber-700"
                              disabled={isSendingCustomMail}
                            >
                              {isSendingCustomMail ? "Sending..." : "Send Custom Email"}
                            </button>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ) : (
              <div className="bg-white border border-slate-200 rounded-xl p-10 text-center">
                <div className="w-14 h-14 bg-slate-100 rounded-xl flex items-center justify-center mx-auto mb-4">
                  <svg className="w-8 h-8 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                  </svg>
                </div>
                <h3 className="text-xl font-semibold mb-2">Select an Applicant</h3>
                <p className="text-slate-600">Click an applicant on the left to view their profile and actions.</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
