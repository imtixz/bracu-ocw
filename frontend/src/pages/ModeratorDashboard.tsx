import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { reportsService, Report } from "../services/reports";
import { usersService, User } from "../services/users";

const ModeratorDashboard: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [reports, setReports] = useState<Report[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [usersLoading, setUsersLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("reports");
  const [selectedReport, setSelectedReport] = useState<Report | null>(null);
  const [showReportDialog, setShowReportDialog] = useState(false);
  const [showBanDialog, setShowBanDialog] = useState(false);
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [banReason, setBanReason] = useState("");
  const [filterPriority, setFilterPriority] = useState("all");

  const activeUsers = users.filter((u) => !u.isBanned);
  const bannedUsers = users.filter((u) => u.isBanned);

  const filteredReports = reports.filter((report) => {
    if (filterPriority === "pending" && report.status !== "pending")
      return false;
    if (filterPriority === "approved" && report.status !== "approved")
      return false;
    if (filterPriority === "rejected" && report.status !== "rejected")
      return false;
    return true;
  });

  useEffect(() => {
    loadReports();
    loadUsers();
  }, []);

  const loadReports = async () => {
    try {
      setLoading(true);
      const reportsData = await reportsService.getAllReports();
      setReports(reportsData);
    } catch (error) {
      console.error("Error loading reports:", error);
    } finally {
      setLoading(false);
    }
  };

  const loadUsers = async () => {
    try {
      setUsersLoading(true);
      const usersData = await usersService.getAllUsers();
      setUsers(usersData);
    } catch (error) {
      console.error("Error loading users:", error);
    } finally {
      setUsersLoading(false);
    }
  };

  const handleReportAction = (
    reportId: string,
    action: "approve" | "reject"
  ) => {
    setReports(
      reports.map((report) =>
        report._id === reportId
          ? {
              ...report,
              status: action === "approve" ? "approved" : "rejected",
            }
          : report
      )
    );
    setShowReportDialog(false);
  };

  const handleBanUser = async () => {
    if (selectedUser && banReason.trim()) {
      try {
        await usersService.banUser(selectedUser._id, { reason: banReason });
        setShowBanDialog(false);
        setSelectedUser(null);
        setBanReason("");
        loadUsers();
      } catch (error) {
        console.error("Error banning user:", error);
        alert("Failed to ban user");
      }
    }
  };

  const handleUnbanUser = async (userId: string) => {
    try {
      await usersService.unbanUser(userId);
      loadUsers();
    } catch (error) {
      console.error("Error unbanning user:", error);
      alert("Failed to unban user");
    }
  };

  return (
    <div className="min-h-screen bg-white font-mono">
      {/* Dashboard Content */}
      <div className="max-w-7xl mx-auto px-6 py-8">
        <div className="border-4 border-black p-8 mb-8 shadow-[8px_8px_0px_0px_black]">
          <h1 className="text-4xl font-bold uppercase tracking-wider mb-2">
            Moderator Dashboard
          </h1>
          <p className="text-lg">Manage reports and user permissions</p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div className="border-2 border-black p-6 shadow-[4px_4px_0px_0px_black] text-center">
            <div className="text-xs font-bold uppercase tracking-wider mb-2">
              Total Reports
            </div>
            <div className="text-6xl font-bold mb-2">{reports.length}</div>
          </div>
          <div className="border-2 border-black p-6 shadow-[4px_4px_0px_0px_black] text-center">
            <div className="text-xs font-bold uppercase tracking-wider mb-2">
              Pending Reports
            </div>
            <div className="text-6xl font-bold mb-2">
              {reports.filter((r) => r.status === "pending").length}
            </div>
          </div>
          <div className="border-2 border-black p-6 shadow-[4px_4px_0px_0px_black] text-center">
            <div className="text-xs font-bold uppercase tracking-wider mb-2">
              Active Users
            </div>
            <div className="text-6xl font-bold mb-2">{activeUsers.length}</div>
          </div>
          <div className="border-2 border-black p-6 shadow-[4px_4px_0px_0px_black] text-center">
            <div className="text-xs font-bold uppercase tracking-wider mb-2">
              Banned Users
            </div>
            <div className="text-6xl font-bold mb-2">{bannedUsers.length}</div>
          </div>
        </div>

        {/* Tabs */}
        <div className="space-y-6">
          <div className="flex border-2 border-black">
            <button
              onClick={() => setActiveTab("reports")}
              className={`px-6 py-4 text-sm font-bold uppercase tracking-wider transition-colors border-r-2 border-black ${
                activeTab === "reports"
                  ? "bg-black text-white"
                  : "bg-white text-black hover:bg-gray-100"
              }`}
            >
              Reports Management
            </button>
            <button
              onClick={() => setActiveTab("users")}
              className={`px-6 py-4 text-sm font-bold uppercase tracking-wider transition-colors ${
                activeTab === "users"
                  ? "bg-black text-white"
                  : "bg-white text-black hover:bg-gray-100"
              }`}
            >
              User Management
            </button>
          </div>

          {/* Reports Tab */}
          {activeTab === "reports" && (
            <div className="border-2 border-black shadow-[4px_4px_0px_0px_black]">
              <div className="p-6 border-b-2 border-black bg-black text-white">
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="text-lg font-bold uppercase tracking-wider">
                      Material Reports
                    </h2>
                    <p className="text-sm uppercase tracking-wider opacity-80">
                      Review and manage reported materials
                    </p>
                  </div>
                  <div className="flex gap-4">
                    <select
                      value={filterPriority}
                      onChange={(e) => setFilterPriority(e.target.value)}
                      className="border-2 border-white px-3 py-2 text-sm font-mono bg-white text-black"
                    >
                      <option value="all">All Reports</option>
                      <option value="pending">Pending</option>
                      <option value="approved">Approved</option>
                      <option value="rejected">Rejected</option>
                    </select>
                  </div>
                </div>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full border-collapse">
                  <thead>
                    <tr>
                      <th className="text-left p-4 text-xs font-bold uppercase tracking-wider border-b-2 border-black bg-black text-white">
                        Material
                      </th>
                      <th className="text-left p-4 text-xs font-bold uppercase tracking-wider border-b-2 border-black bg-black text-white">
                        Course
                      </th>
                      <th className="text-left p-4 text-xs font-bold uppercase tracking-wider border-b-2 border-black bg-black text-white">
                        Reported By
                      </th>
                      <th className="text-left p-4 text-xs font-bold uppercase tracking-wider border-b-2 border-black bg-black text-white">
                        Date
                      </th>
                      <th className="text-left p-4 text-xs font-bold uppercase tracking-wider border-b-2 border-black bg-black text-white">
                        Status
                      </th>
                      <th className="text-left p-4 text-xs font-bold uppercase tracking-wider border-b-2 border-black bg-black text-white">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {loading ? (
                      <tr>
                        <td
                          colSpan={6}
                          className="p-8 text-center text-lg font-bold uppercase tracking-wider"
                        >
                          Loading reports...
                        </td>
                      </tr>
                    ) : filteredReports.length === 0 ? (
                      <tr>
                        <td
                          colSpan={6}
                          className="p-8 text-center text-lg font-bold uppercase tracking-wider"
                        >
                          No reported materials found
                        </td>
                      </tr>
                    ) : (
                      filteredReports.map((report) => (
                        <tr
                          key={report._id}
                          className="border-b border-black even:bg-gray-100"
                        >
                          <td className="p-4 font-bold">
                            {report.materialId.title}
                          </td>
                          <td className="p-4">
                            {report.materialId.courseId.code}
                          </td>
                          <td className="p-4">{report.reportedBy.email}</td>
                          <td className="p-4">
                            {new Date(report.createdAt).toLocaleDateString()}
                          </td>
                          <td className="p-4">
                            <span
                              className={`border-2 border-black px-3 py-1 text-xs font-bold uppercase tracking-wider ${
                                report.status === "pending"
                                  ? "bg-white text-black"
                                  : report.status === "approved"
                                  ? "bg-black text-white"
                                  : "bg-gray-400 text-white"
                              }`}
                            >
                              {report.status}
                            </span>
                          </td>
                          <td className="p-4">
                            <div className="flex gap-2">
                              <button
                                onClick={() => {
                                  setSelectedReport(report);
                                  setShowReportDialog(true);
                                }}
                                className="border-2 border-black px-3 py-1 bg-white hover:bg-black hover:text-white text-sm font-bold uppercase tracking-wider transition-colors"
                              >
                                Review
                              </button>
                              <button
                                onClick={() =>
                                  navigate(
                                    `/courses/${report.materialId.courseId._id}`
                                  )
                                }
                                className="border-2 border-black px-3 py-1 bg-black text-white hover:bg-white hover:text-black text-sm font-bold uppercase tracking-wider transition-colors"
                              >
                                Go to Course
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Users Tab */}
          {activeTab === "users" && (
            <div className="border-2 border-black shadow-[4px_4px_0px_0px_black]">
              <div className="p-6 border-b-2 border-black bg-black text-white">
                <h2 className="text-lg font-bold uppercase tracking-wider">
                  User Management
                </h2>
                <p className="text-sm uppercase tracking-wider opacity-80">
                  Manage user permissions and bans
                </p>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full border-collapse">
                  <thead>
                    <tr>
                      <th className="text-left p-4 text-xs font-bold uppercase tracking-wider border-b-2 border-black bg-black text-white">
                        Username
                      </th>
                      <th className="text-left p-4 text-xs font-bold uppercase tracking-wider border-b-2 border-black bg-black text-white">
                        Email
                      </th>
                      <th className="text-left p-4 text-xs font-bold uppercase tracking-wider border-b-2 border-black bg-black text-white">
                        Role
                      </th>
                      <th className="text-left p-4 text-xs font-bold uppercase tracking-wider border-b-2 border-black bg-black text-white">
                        Uploads
                      </th>
                      <th className="text-left p-4 text-xs font-bold uppercase tracking-wider border-b-2 border-black bg-black text-white">
                        Score
                      </th>
                      <th className="text-left p-4 text-xs font-bold uppercase tracking-wider border-b-2 border-black bg-black text-white">
                        Status
                      </th>
                      <th className="text-left p-4 text-xs font-bold uppercase tracking-wider border-b-2 border-black bg-black text-white">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {usersLoading ? (
                      <tr>
                        <td
                          colSpan={6}
                          className="p-8 text-center text-lg font-bold uppercase tracking-wider"
                        >
                          Loading users...
                        </td>
                      </tr>
                    ) : users.length === 0 ? (
                      <tr>
                        <td
                          colSpan={6}
                          className="p-8 text-center text-lg font-bold uppercase tracking-wider"
                        >
                          No users found
                        </td>
                      </tr>
                    ) : (
                      users.map((user) => (
                        <tr
                          key={user._id}
                          className="border-b border-black even:bg-gray-100"
                        >
                          <td className="p-4 font-bold">
                            {user.email.split("@")[0]}
                          </td>
                          <td className="p-4">{user.email}</td>
                          <td className="p-4">
                            <span className="border-2 border-black px-3 py-1 text-xs font-bold uppercase tracking-wider">
                              {user.role}
                            </span>
                          </td>
                          <td className="p-4 font-bold">{user.uploadCount}</td>
                          <td className="p-4 font-bold">{user.score}</td>
                          <td className="p-4">
                            <span
                              className={`border-2 border-black px-3 py-1 text-xs font-bold uppercase tracking-wider ${
                                !user.isBanned
                                  ? "bg-white text-black"
                                  : "bg-black text-white"
                              }`}
                            >
                              {user.isBanned ? "banned" : "active"}
                            </span>
                          </td>
                          <td className="p-4">
                            {!user.isBanned ? (
                              <button
                                onClick={() => {
                                  setSelectedUser(user);
                                  setShowBanDialog(true);
                                }}
                                className="border-2 border-black px-3 py-1 bg-black text-white hover:bg-white hover:text-black text-sm font-bold uppercase tracking-wider transition-colors"
                              >
                                Ban
                              </button>
                            ) : (
                              <button
                                onClick={() => handleUnbanUser(user._id)}
                                className="border-2 border-black px-3 py-1 bg-white text-black hover:bg-black hover:text-white text-sm font-bold uppercase tracking-wider transition-colors"
                              >
                                Unban
                              </button>
                            )}
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Report Review Dialog */}
      {showReportDialog && selectedReport && (
        <div className="fixed inset-0 bg-black bg-opacity-80 flex justify-center items-center z-50">
          <div className="bg-white border-4 border-black w-full max-w-2xl mx-4 max-h-screen overflow-y-auto shadow-[16px_16px_0px_0px_black]">
            <div className="p-8">
              <h2 className="text-2xl font-bold uppercase tracking-wider mb-4">
                Review Report
              </h2>
              <p className="text-sm uppercase tracking-wider mb-8">
                Review the reported material and take appropriate action
              </p>

              <div className="space-y-6">
                <div className="grid grid-cols-2 gap-6">
                  <div className="border-b-2 border-black pb-3">
                    <label className="text-xs font-bold uppercase tracking-wider block mb-1">
                      Material
                    </label>
                    <p className="text-sm">{selectedReport.materialId.title}</p>
                  </div>
                  <div className="border-b-2 border-black pb-3">
                    <label className="text-xs font-bold uppercase tracking-wider block mb-1">
                      Course
                    </label>
                    <p className="text-sm">
                      {selectedReport.materialId.courseId.code} -{" "}
                      {selectedReport.materialId.courseId.name}
                    </p>
                  </div>
                  <div className="border-b-2 border-black pb-3">
                    <label className="text-xs font-bold uppercase tracking-wider block mb-1">
                      Reported By
                    </label>
                    <p className="text-sm">{selectedReport.reportedBy.email}</p>
                  </div>
                  <div className="border-b-2 border-black pb-3">
                    <label className="text-xs font-bold uppercase tracking-wider block mb-1">
                      Date
                    </label>
                    <p className="text-sm">
                      {new Date(selectedReport.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                </div>
                <div>
                  <label className="text-xs font-bold uppercase tracking-wider block mb-2">
                    Report Reason
                  </label>
                  <div className="border-2 border-black p-4 bg-gray-50">
                    {selectedReport.reason}
                  </div>
                </div>
                <div className="flex gap-4">
                  <span
                    className={`border-2 border-black px-4 py-2 text-xs font-bold uppercase tracking-wider ${
                      selectedReport.status === "pending"
                        ? "bg-white text-black"
                        : selectedReport.status === "approved"
                        ? "bg-black text-white"
                        : "bg-gray-400 text-white"
                    }`}
                  >
                    {selectedReport.status}
                  </span>
                  <span className="border-2 border-black px-4 py-2 text-xs font-bold uppercase tracking-wider bg-white">
                    {selectedReport.materialId.type}
                  </span>
                </div>
              </div>

              <div className="flex gap-4 justify-end mt-8">
                <button
                  onClick={() => setShowReportDialog(false)}
                  className="border-2 border-black px-6 py-3 bg-white hover:bg-black hover:text-white transition-colors font-bold uppercase tracking-wider"
                >
                  Close
                </button>
                {selectedReport.status === "pending" && (
                  <>
                    <button
                      onClick={() =>
                        reportsService
                          .updateReport(selectedReport._id, {
                            status: "rejected",
                          })
                          .then(() => {
                            setShowReportDialog(false);
                            loadReports();
                          })
                      }
                      className="border-2 border-black px-6 py-3 bg-white hover:bg-black hover:text-white transition-colors font-bold uppercase tracking-wider"
                    >
                      Keep Material
                    </button>
                    <button
                      onClick={() =>
                        reportsService
                          .updateReport(selectedReport._id, {
                            status: "approved",
                          })
                          .then(() => {
                            setShowReportDialog(false);
                            loadReports();
                          })
                      }
                      className="border-2 border-black px-6 py-3 bg-black text-white hover:bg-white hover:text-black transition-colors font-bold uppercase tracking-wider"
                    >
                      Remove Material
                    </button>
                  </>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Ban User Dialog */}
      {showBanDialog && selectedUser && (
        <div className="fixed inset-0 bg-black bg-opacity-80 flex justify-center items-center z-50">
          <div className="bg-white border-4 border-black w-full max-w-md mx-4 shadow-[16px_16px_0px_0px_black]">
            <div className="p-8">
              <h2 className="text-2xl font-bold uppercase tracking-wider mb-4">
                Ban User
              </h2>
              <p className="text-lg mb-8">
                Are you sure you want to ban this user? They will no longer be
                able to upload materials.
              </p>

              <div className="space-y-6">
                <div className="border-b-2 border-black pb-4">
                  <label className="text-xs font-bold uppercase tracking-wider block mb-2">
                    User
                  </label>
                  <p className="text-sm">{selectedUser.email}</p>
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider mb-2">
                    Reason for ban
                  </label>
                  <textarea
                    value={banReason}
                    onChange={(e) => setBanReason(e.target.value)}
                    placeholder="Please provide a reason for banning this user..."
                    rows={3}
                    className="w-full border-2 border-black px-4 py-3 font-mono text-sm bg-white focus:shadow-[4px_4px_0px_0px_black] outline-none resize-none"
                  />
                </div>
              </div>

              <div className="flex gap-4 justify-end mt-8">
                <button
                  onClick={() => setShowBanDialog(false)}
                  className="border-2 border-black px-6 py-3 bg-white hover:bg-black hover:text-white transition-colors font-bold uppercase tracking-wider"
                >
                  Cancel
                </button>
                <button
                  onClick={handleBanUser}
                  disabled={!banReason.trim()}
                  className="border-2 border-black px-6 py-3 bg-black text-white hover:bg-white hover:text-black disabled:bg-gray-400 disabled:text-white disabled:border-gray-400 transition-colors font-bold uppercase tracking-wider"
                >
                  Ban User
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ModeratorDashboard;
