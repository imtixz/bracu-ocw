import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import {
  coursesService,
  Course,
  CreateCourseData,
  UpdateCourseData,
} from "../services/courses";
import { adminService, AdminStats } from "../services/admin";

const departments = [
  "Architecture",
  "Business", 
  "Biotechnology",
  "Computer Science & Engineering",
  "Economics",
  "Electrical Engineering",
  "English",
  "General Education",
  "Law",
  "Mathematics",
  "Microbiology",
  "Pharmacy",
  "Physics",
];

const AdminDashboard: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [courses, setCourses] = useState<Course[]>([]);
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState("courses");
  const [showEditDialog, setShowEditDialog] = useState(false);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [selectedCourse, setSelectedCourse] = useState<Course | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState<CreateCourseData>({
    code: "",
    name: "",
    department: "",
    credits: 3,
    description: "",
  });

  useEffect(() => {
    loadCourses();
    loadStats();
  }, []);

  const loadCourses = async () => {
    try {
      setLoading(true);
      const coursesData = await coursesService.getAllCourses();
      setCourses(coursesData);
      setError(null);
    } catch (err) {
      setError("Failed to load courses");
      console.error("Error loading courses:", err);
    } finally {
      setLoading(false);
    }
  };

  const loadStats = async () => {
    try {
      const statsData = await adminService.getStats();
      setStats(statsData);
    } catch (err) {
      console.error("Error loading stats:", err);
    }
  };

  const resetForm = () => {
    setFormData({
      code: "",
      name: "",
      department: "",
      credits: 3,
      description: "",
    });
  };

  const handleAddCourse = () => {
    setIsEditing(false);
    resetForm();
    setShowEditDialog(true);
  };

  const handleEditCourse = (course: Course) => {
    setIsEditing(true);
    setSelectedCourse(course);
    setFormData({
      code: course.code,
      name: course.name,
      department: course.department,
      credits: course.credits,
      description: course.description || "",
    });
    setShowEditDialog(true);
  };

  const handleDeleteCourse = (course: Course) => {
    setSelectedCourse(course);
    setShowDeleteDialog(true);
  };

  const saveCourse = async () => {
    try {
      if (isEditing && selectedCourse) {
        await coursesService.updateCourse(selectedCourse._id, formData);
      } else {
        await coursesService.createCourse(formData);
      }
      setShowEditDialog(false);
      resetForm();
      await loadCourses();
    } catch (err) {
      setError(isEditing ? "Failed to update course" : "Failed to create course");
      console.error("Error saving course:", err);
    }
  };

  const confirmDelete = async () => {
    if (selectedCourse) {
      try {
        await coursesService.deleteCourse(selectedCourse._id);
        setShowDeleteDialog(false);
        setSelectedCourse(null);
        await loadCourses();
      } catch (err) {
        setError("Failed to delete course");
        console.error("Error deleting course:", err);
      }
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: name === "credits" ? parseInt(value) || 0 : value
    }));
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-white font-mono">
        <div className="flex items-center justify-center py-16">
          <div className="text-2xl font-bold uppercase tracking-wider">Loading dashboard...</div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white font-mono">

      {/* Dashboard Content */}
      <div className="max-w-7xl mx-auto px-6 py-8">
        <div className="border-4 border-black p-8 mb-8 shadow-[8px_8px_0px_0px_black]">
          <h1 className="text-4xl font-bold uppercase tracking-wider mb-2">Admin Dashboard</h1>
          <p className="text-lg">Manage courses and system settings</p>
        </div>

        {error && (
          <div className="border-4 border-black p-6 mb-8 shadow-[8px_8px_0px_0px_black] bg-black text-white">
            <div className="font-bold uppercase tracking-wider">{error}</div>
          </div>
        )}

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div className="border-2 border-black p-6 shadow-[4px_4px_0px_0px_black] text-center">
            <div className="text-xs font-bold uppercase tracking-wider mb-2">Total Courses</div>
            <div className="text-6xl font-bold mb-2">{stats?.totalCourses || 0}</div>
            <div className="text-xs uppercase tracking-wider">{stats?.activeCourses || 0} active</div>
          </div>
          <div className="border-2 border-black p-6 shadow-[4px_4px_0px_0px_black] text-center">
            <div className="text-xs font-bold uppercase tracking-wider mb-2">Total Materials</div>
            <div className="text-6xl font-bold mb-2">{stats?.totalMaterials || 0}</div>
            <div className="text-xs uppercase tracking-wider">Across all courses</div>
          </div>
          <div className="border-2 border-black p-6 shadow-[4px_4px_0px_0px_black] text-center">
            <div className="text-xs font-bold uppercase tracking-wider mb-2">Total Students</div>
            <div className="text-6xl font-bold mb-2">{stats?.totalStudents || 0}</div>
            <div className="text-xs uppercase tracking-wider">Currently enrolled</div>
          </div>
          <div className="border-2 border-black p-6 shadow-[4px_4px_0px_0px_black] text-center">
            <div className="text-xs font-bold uppercase tracking-wider mb-2">Departments</div>
            <div className="text-6xl font-bold mb-2">{departments.length}</div>
            <div className="text-xs uppercase tracking-wider">Available departments</div>
          </div>
        </div>

        {/* Tabs */}
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <div className="flex border-2 border-black">
              <button
                onClick={() => setActiveTab("courses")}
                className={`px-6 py-4 text-sm font-bold uppercase tracking-wider transition-colors border-r-2 border-black ${
                  activeTab === "courses"
                    ? "bg-black text-white"
                    : "bg-white text-black hover:bg-gray-100"
                }`}
              >
                Course Management
              </button>
              <button
                onClick={() => setActiveTab("settings")}
                className={`px-6 py-4 text-sm font-bold uppercase tracking-wider transition-colors ${
                  activeTab === "settings"
                    ? "bg-black text-white"
                    : "bg-white text-black hover:bg-gray-100"
                }`}
              >
                System Settings
              </button>
            </div>
            <button
              onClick={handleAddCourse}
              className="border-2 border-black px-6 py-4 bg-black text-white font-bold uppercase tracking-wider hover:bg-white hover:text-black transition-colors"
            >
              + Add Course
            </button>
          </div>

          {/* Courses Tab */}
          {activeTab === "courses" && (
            <div className="border-2 border-black shadow-[4px_4px_0px_0px_black]">
              <div className="p-6 border-b-2 border-black bg-black text-white">
                <h2 className="text-lg font-bold uppercase tracking-wider">All Courses</h2>
                <p className="text-sm uppercase tracking-wider opacity-80">Manage course information and settings</p>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full border-collapse">
                  <thead>
                    <tr>
                      <th className="text-left p-4 text-sm font-bold uppercase tracking-wider border-b-2 border-black bg-black text-white">Course Code</th>
                      <th className="text-left p-4 text-sm font-bold uppercase tracking-wider border-b-2 border-black bg-black text-white">Title</th>
                      <th className="text-left p-4 text-sm font-bold uppercase tracking-wider border-b-2 border-black bg-black text-white">Department</th>
                      <th className="text-left p-4 text-sm font-bold uppercase tracking-wider border-b-2 border-black bg-black text-white">Credits</th>
                      <th className="text-left p-4 text-sm font-bold uppercase tracking-wider border-b-2 border-black bg-black text-white">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {courses.map((course) => (
                      <tr key={course._id} className="border-b border-black even:bg-gray-100">
                        <td className="p-4 font-bold">{course.code}</td>
                        <td className="p-4">{course.name}</td>
                        <td className="p-4">{course.department}</td>
                        <td className="p-4 font-bold">{course.credits}</td>
                        <td className="p-4">
                          <div className="flex gap-2">
                            <button
                              onClick={() => handleEditCourse(course)}
                              className="border-2 border-black px-3 py-1 bg-white hover:bg-black hover:text-white text-sm font-bold transition-colors"
                            >
                              EDIT
                            </button>
                            <button
                              onClick={() => handleDeleteCourse(course)}
                              className="border-2 border-black px-3 py-1 bg-black text-white hover:bg-white hover:text-black text-sm font-bold transition-colors"
                            >
                              DEL
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Settings Tab */}
          {activeTab === "settings" && (
            <div className="border-2 border-black shadow-[4px_4px_0px_0px_black]">
              <div className="p-6 border-b-2 border-black bg-black text-white">
                <h2 className="text-lg font-bold uppercase tracking-wider">System Settings</h2>
                <p className="text-sm uppercase tracking-wider opacity-80">Configure system-wide settings and preferences</p>
              </div>
              <div className="p-6 space-y-8">
                <div>
                  <h3 className="text-lg font-bold uppercase tracking-wider mb-4">Department Management</h3>
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                    {departments.map((dept) => (
                      <div key={dept} className="border-2 border-black px-4 py-3 text-center text-sm font-bold">
                        {dept}
                      </div>
                    ))}
                  </div>
                </div>
                <div>
                  <h3 className="text-lg font-bold uppercase tracking-wider mb-4">System Statistics</h3>
                  <div className="grid grid-cols-2 gap-6">
                    <div className="border-2 border-black p-6 text-center shadow-[4px_4px_0px_0px_black]">
                      <div className="text-4xl font-bold mb-2">{stats?.activeCourses || 0}</div>
                      <div className="text-xs font-bold uppercase tracking-wider">Active Courses</div>
                    </div>
                    <div className="border-2 border-black p-6 text-center shadow-[4px_4px_0px_0px_black]">
                      <div className="text-4xl font-bold mb-2">{(stats?.totalCourses || 0) - (stats?.activeCourses || 0)}</div>
                      <div className="text-xs font-bold uppercase tracking-wider">Archived Courses</div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Add/Edit Course Dialog */}
      {showEditDialog && (
        <div className="fixed inset-0 bg-black bg-opacity-80 flex justify-center items-center z-50">
          <div className="bg-white border-4 border-black w-full max-w-2xl mx-4 max-h-screen overflow-y-auto shadow-[16px_16px_0px_0px_black]">
            <div className="p-8">
              <h2 className="text-2xl font-bold uppercase tracking-wider mb-2">
                {isEditing ? "Edit Course" : "Add New Course"}
              </h2>
              <p className="text-sm uppercase tracking-wider mb-8">
                {isEditing ? "Update the course information below." : "Fill in the details for the new course."}
              </p>
              
              <div className="grid grid-cols-2 gap-6">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider mb-2">Course Code</label>
                  <input
                    type="text"
                    name="code"
                    value={formData.code}
                    onChange={handleInputChange}
                    placeholder="e.g., CSE330"
                    className="w-full border-2 border-black px-4 py-3 font-mono text-sm bg-white focus:shadow-[4px_4px_0px_0px_black] outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider mb-2">Course Title</label>
                  <input
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleInputChange}
                    placeholder="e.g., Numerical Methods"
                    className="w-full border-2 border-black px-4 py-3 font-mono text-sm bg-white focus:shadow-[4px_4px_0px_0px_black] outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider mb-2">Department</label>
                  <select
                    name="department"
                    value={formData.department}
                    onChange={handleInputChange}
                    className="w-full border-2 border-black px-4 py-3 font-mono text-sm bg-white focus:shadow-[4px_4px_0px_0px_black] outline-none"
                  >
                    <option value="">Select department</option>
                    {departments.map((dept) => (
                      <option key={dept} value={dept}>
                        {dept}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider mb-2">Credits</label>
                  <input
                    type="number"
                    name="credits"
                    value={formData.credits}
                    onChange={handleInputChange}
                    min="1"
                    max="6"
                    className="w-full border-2 border-black px-4 py-3 font-mono text-sm bg-white focus:shadow-[4px_4px_0px_0px_black] outline-none"
                  />
                </div>
                <div className="col-span-2">
                  <label className="block text-xs font-bold uppercase tracking-wider mb-2">Description</label>
                  <textarea
                    name="description"
                    value={formData.description}
                    onChange={handleInputChange}
                    placeholder="Course description..."
                    rows={3}
                    className="w-full border-2 border-black px-4 py-3 font-mono text-sm bg-white focus:shadow-[4px_4px_0px_0px_black] outline-none resize-none"
                  />
                </div>
              </div>
              
              <div className="flex gap-4 justify-end mt-8">
                <button
                  onClick={() => setShowEditDialog(false)}
                  className="border-2 border-black px-6 py-3 bg-white hover:bg-black hover:text-white transition-colors font-bold uppercase tracking-wider"
                >
                  Cancel
                </button>
                <button
                  onClick={saveCourse}
                  disabled={!formData.code || !formData.name || !formData.department}
                  className="border-2 border-black px-6 py-3 bg-black text-white hover:bg-white hover:text-black disabled:bg-gray-400 disabled:text-white disabled:border-gray-400 transition-colors font-bold uppercase tracking-wider"
                >
                  {isEditing ? "Update Course" : "Add Course"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Dialog */}
      {showDeleteDialog && selectedCourse && (
        <div className="fixed inset-0 bg-black bg-opacity-80 flex justify-center items-center z-50">
          <div className="bg-white border-4 border-black w-full max-w-md mx-4 shadow-[16px_16px_0px_0px_black]">
            <div className="p-8">
              <h2 className="text-2xl font-bold uppercase tracking-wider mb-4">Delete Course</h2>
              <p className="text-lg mb-8">
                Are you sure you want to delete "{selectedCourse.name}"? This action cannot be undone and will remove all associated materials.
              </p>
              
              <div className="flex gap-4 justify-end">
                <button
                  onClick={() => setShowDeleteDialog(false)}
                  className="border-2 border-black px-6 py-3 bg-white hover:bg-black hover:text-white transition-colors font-bold uppercase tracking-wider"
                >
                  Cancel
                </button>
                <button
                  onClick={confirmDelete}
                  className="border-2 border-black px-6 py-3 bg-black text-white hover:bg-white hover:text-black transition-colors font-bold uppercase tracking-wider"
                >
                  Delete Course
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminDashboard;