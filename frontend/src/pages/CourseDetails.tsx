import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { config } from "../config/env";

interface Course {
  _id: string;
  code: string;
  name: string;
  department: string;
  credits: number;
  description?: string;
}

interface Material {
  _id: string;
  courseId: string;
  semester?: string;
  faculty?: string;
  title: string;
  type: string;
  description?: string;
  files: Array<{
    name: string;
    url: string;
    size?: string;
  }>;
  videoUrl?: string;
  reportCount: number;
  uploadedBy?: string | { _id: string; email: string };
  createdAt: string;
}

const CourseDetails: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [course, setCourse] = useState<Course | null>(null);
  const [materials, setMaterials] = useState<Material[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedMaterialType, setSelectedMaterialType] = useState("outline");
  const [showAddMaterial, setShowAddMaterial] = useState(false);
  const [showReportModal, setShowReportModal] = useState(false);
  const [reportingMaterial, setReportingMaterial] = useState<Material | null>(null);
  const [reportReason, setReportReason] = useState("");
  const [materialForm, setMaterialForm] = useState({
    type: "",
    title: "",
    description: "",
    semester: "",
    faculty: "",
    files: [] as File[]
  });
  const [uploading, setUploading] = useState(false);

  const materialTypes = [
    "outline", "assignment", "quiz", "midterm", "final", "slides"
  ];

  useEffect(() => {
    if (id) {
      fetchCourseDetails();
      fetchMaterials();
    }
  }, [id]);

  const fetchCourseDetails = async () => {
    try {
      const response = await fetch(`${config.apiBaseUrl}/courses/${id}`);
      if (!response.ok) {
        throw new Error("Course not found");
      }
      const data = await response.json();
      setCourse(data);
    } catch (error) {
      console.error("Error fetching course:", error);
      navigate("/");
    }
  };

  const fetchMaterials = async () => {
    try {
      const response = await fetch(`${config.apiBaseUrl}/materials?courseId=${id}`);
      const data = await response.json();
      setMaterials(data);
    } catch (error) {
      console.error("Error fetching materials:", error);
    } finally {
      setLoading(false);
    }
  };

  const filteredMaterials = materials.filter(material => material.type === selectedMaterialType);

  const handleReport = (material: Material) => {
    setReportingMaterial(material);
    setShowReportModal(true);
  };

  const submitReport = async () => {
    if (!reportingMaterial || !reportReason.trim()) return;
    
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        alert("Please log in to report materials");
        return;
      }

      const response = await fetch(`${config.apiBaseUrl}/reports`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({
          materialId: reportingMaterial._id,
          reason: reportReason,
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to submit report');
      }

      alert("Report submitted successfully!");
      setShowReportModal(false);
      setReportingMaterial(null);
      setReportReason("");
    } catch (error) {
      console.error("Error submitting report:", error);
      alert("Failed to submit report. Please try again.");
    }
  };

  const handleMaterialUpload = async () => {
    if (!materialForm.type || !materialForm.title.trim()) {
      alert("Please fill in required fields (Type and Title)");
      return;
    }

    setUploading(true);
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        alert("Please log in to upload materials");
        return;
      }

      const formData = new FormData();
      formData.append('courseId', id!);
      formData.append('type', materialForm.type);
      formData.append('title', materialForm.title);
      if (materialForm.description) formData.append('description', materialForm.description);
      if (materialForm.semester) formData.append('semester', materialForm.semester);
      if (materialForm.faculty) formData.append('faculty', materialForm.faculty);

      materialForm.files.forEach((file, index) => {
        formData.append(`files`, file);
      });

      const response = await fetch(`${config.apiBaseUrl}/materials`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
        },
        body: formData,
      });

      if (!response.ok) {
        throw new Error('Failed to upload material');
      }

      setShowAddMaterial(false);
      setMaterialForm({
        type: "",
        title: "",
        description: "",
        semester: "",
        faculty: "",
        files: []
      });
      fetchMaterials();
      alert("Material uploaded successfully!");
    } catch (error) {
      console.error("Error uploading material:", error);
      alert("Failed to upload material. Please try again.");
    } finally {
      setUploading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-white font-mono">
        <div className="flex items-center justify-center py-16">
          <div className="text-2xl font-bold uppercase tracking-wider">Loading course details...</div>
        </div>
      </div>
    );
  }

  if (!course) {
    return (
      <div className="min-h-screen bg-white font-mono">
        <div className="max-w-4xl mx-auto px-6 py-16 text-center">
          <div className="border-4 border-black p-12 shadow-[12px_12px_0px_0px_black]">
            <h2 className="text-3xl font-bold uppercase tracking-wider mb-6">Course Not Found</h2>
            <p className="text-lg mb-8">The course you're looking for doesn't exist.</p>
            <button
              onClick={() => navigate("/")}
              className="border-2 border-black px-8 py-4 bg-black text-white hover:bg-white hover:text-black transition-colors font-bold uppercase tracking-wider"
            >
              ← Back to Home
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white font-mono">

      {/* Course Header */}
      <div className="border-b-4 border-black px-6 py-12">
        <div className="max-w-7xl mx-auto">
          <div className="border-2 border-black p-8 shadow-[8px_8px_0px_0px_black]">
            <div className="text-sm font-bold uppercase tracking-wider mb-4">{course.code}</div>
            <h1 className="text-5xl font-bold uppercase tracking-wider mb-4">{course.name}</h1>
            <p className="text-lg mb-6 leading-relaxed">{course.description}</p>
            <span className="inline-block border-2 border-black bg-black text-white px-6 py-3 text-sm font-bold uppercase tracking-wider">
              {course.department}
            </span>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-6 py-8">
        <div className="flex gap-8">
          {/* Sidebar Navigation */}
          <div className="w-64 flex-shrink-0">
            <div className="border-2 border-black shadow-[4px_4px_0px_0px_black]">
              <div className="p-6 border-b-2 border-black bg-black text-white">
                <h3 className="text-lg font-bold uppercase tracking-wider">Course Materials</h3>
              </div>
              <nav className="p-0">
                {materialTypes.map((type) => {
                  const count = materials.filter((m) => m.type === type).length;
                  return (
                    <button
                      key={type}
                      onClick={() => setSelectedMaterialType(type)}
                      className={`w-full text-left px-6 py-4 text-sm font-bold uppercase tracking-wider border-b border-black transition-colors ${
                        selectedMaterialType === type
                          ? "bg-black text-white"
                          : "bg-white text-black hover:bg-gray-100"
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span>{type}</span>
                        {count > 0 && (
                          <span className={`border border-black px-2 py-1 text-xs font-bold ${
                            selectedMaterialType === type ? "bg-white text-black" : "bg-black text-white"
                          }`}>
                            {count}
                          </span>
                        )}
                      </div>
                    </button>
                  );
                })}
              </nav>
            </div>

            {/* Add Material Button */}
            <button
              onClick={() => {
                const token = localStorage.getItem('token');
                if (!token) {
                  alert("Please log in to add materials");
                  return;
                }
                
                // Check if user is banned by trying to access their profile
                fetch(`${config.apiBaseUrl}/auth/profile`, {
                  headers: { 'Authorization': `Bearer ${token}` }
                })
                .then(res => res.json())
                .then(user => {
                  if (user.isBanned) {
                    alert("You are banned from uploading materials");
                    return;
                  }
                  setShowAddMaterial(true);
                })
                .catch(() => {
                  alert("Please log in to add materials");
                });
              }}
              className="w-full mt-6 border-2 border-black px-6 py-4 bg-black text-white hover:bg-white hover:text-black transition-colors font-bold uppercase tracking-wider"
            >
              + Add Material
            </button>
          </div>

          {/* Content Area */}
          <div className="flex-1">
            <div className="border-2 border-black p-6 mb-8 shadow-[4px_4px_0px_0px_black]">
              <div className="flex items-center justify-between">
                <h2 className="text-3xl font-bold uppercase tracking-wider">{selectedMaterialType}</h2>
                <span className="text-lg font-bold uppercase tracking-wider">{filteredMaterials.length} Items</span>
              </div>
            </div>

            {filteredMaterials.length > 0 ? (
              <div className="space-y-6">
                {filteredMaterials.map((material) => (
                  <div key={material._id} className="border-2 border-black p-6 shadow-[4px_4px_0px_0px_black] hover:shadow-[8px_8px_0px_0px_black] transition-shadow">
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex-1">
                        <h3 className="text-xl font-bold uppercase tracking-wider mb-3">
                          {material.title}
                        </h3>
                        <p className="text-sm leading-relaxed">{material.description}</p>
                      </div>
                      <div className="flex gap-3 ml-6">
                        <button
                          onClick={() => handleReport(material)}
                          className="border-2 border-black px-4 py-2 bg-black text-white hover:bg-white hover:text-black text-sm font-bold uppercase tracking-wider transition-colors"
                        >
                          Report
                        </button>
                      </div>
                    </div>
                    {material.files.length > 0 && (
                      <div className="border-t-2 border-black pt-4 mb-4">
                        <div className="text-xs font-bold uppercase tracking-wider mb-3">Files ({material.files.length}):</div>
                        <div className="space-y-2">
                          {material.files.map((file, index) => (
                            <div key={index} className="flex items-center justify-between border border-black p-3">
                              <div className="flex-1">
                                <div className="text-sm font-bold uppercase tracking-wider">{file.name}</div>
                                {file.size && <div className="text-xs opacity-70">{file.size}</div>}
                              </div>
                              <div className="flex gap-2">
                                <button 
                                  onClick={() => window.open(`${config.apiBaseUrl}${file.url}`, '_blank')}
                                  className="border border-black px-3 py-1 bg-white hover:bg-black hover:text-white text-xs font-bold uppercase tracking-wider transition-colors"
                                >
                                  View
                                </button>
                                <button
                                  onClick={() => {
                                    const filename = file.url.split('/').pop();
                                    window.open(`${config.apiBaseUrl}/materials/download/${filename}`, '_blank');
                                  }}
                                  className="border border-black px-3 py-1 bg-white hover:bg-black hover:text-white text-xs font-bold uppercase tracking-wider transition-colors"
                                >
                                  Download
                                </button>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                    <div className="border-t-2 border-black pt-4">
                      <div className="flex items-center gap-6 text-sm font-bold uppercase tracking-wider">
                        <span>Uploaded by: {
                          typeof material.uploadedBy === 'object' 
                            ? material.uploadedBy?.email || 'Unknown'
                            : material.uploadedBy || 'Unknown'
                        }</span>
                        <span>•</span>
                        <span>{new Date(material.createdAt).toLocaleDateString()}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="border-2 border-black p-12 text-center shadow-[4px_4px_0px_0px_black]">
                <div className="w-24 h-24 border-4 border-black mx-auto mb-6 flex items-center justify-center">
                  <div className="w-12 h-16 border-2 border-black bg-black"></div>
                </div>
                <p className="text-2xl font-bold uppercase tracking-wider mb-4">No {selectedMaterialType} available yet.</p>
                <p className="text-sm uppercase tracking-wider">Be the first to contribute materials for this section!</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Add Material Modal */}
      {showAddMaterial && (
        <div className="fixed inset-0 bg-black bg-opacity-80 flex justify-center items-center z-50">
          <div className="bg-white border-4 border-black w-full max-w-lg mx-4 max-h-screen overflow-y-auto shadow-[16px_16px_0px_0px_black]">
            <div className="p-8">
              <h2 className="text-2xl font-bold uppercase tracking-wider mb-4">Add New Material</h2>
              <p className="text-sm uppercase tracking-wider mb-8">Upload a new material for this course. All uploads are subject to moderation.</p>
              
              <div className="space-y-6">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider mb-2">Material Type *</label>
                  <select 
                    value={materialForm.type}
                    onChange={(e) => setMaterialForm({...materialForm, type: e.target.value})}
                    className="w-full border-2 border-black px-4 py-3 font-mono text-sm bg-white focus:shadow-[4px_4px_0px_0px_black] outline-none"
                  >
                    <option value="">Select material type</option>
                    {materialTypes.map((type) => (
                      <option key={type} value={type} className="uppercase">
                        {type}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider mb-2">Title *</label>
                  <input
                    type="text"
                    value={materialForm.title}
                    onChange={(e) => setMaterialForm({...materialForm, title: e.target.value})}
                    placeholder="Enter material title"
                    className="w-full border-2 border-black px-4 py-3 font-mono text-sm bg-white focus:shadow-[4px_4px_0px_0px_black] outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider mb-2">Semester</label>
                  <input
                    type="text"
                    value={materialForm.semester}
                    onChange={(e) => setMaterialForm({...materialForm, semester: e.target.value})}
                    placeholder="e.g., Fall 2024"
                    className="w-full border-2 border-black px-4 py-3 font-mono text-sm bg-white focus:shadow-[4px_4px_0px_0px_black] outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider mb-2">Faculty</label>
                  <input
                    type="text"
                    value={materialForm.faculty}
                    onChange={(e) => setMaterialForm({...materialForm, faculty: e.target.value})}
                    placeholder="Faculty member name"
                    className="w-full border-2 border-black px-4 py-3 font-mono text-sm bg-white focus:shadow-[4px_4px_0px_0px_black] outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider mb-2">Description</label>
                  <textarea
                    value={materialForm.description}
                    onChange={(e) => setMaterialForm({...materialForm, description: e.target.value})}
                    placeholder="Enter material description"
                    rows={3}
                    className="w-full border-2 border-black px-4 py-3 font-mono text-sm bg-white focus:shadow-[4px_4px_0px_0px_black] outline-none resize-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider mb-2">Files</label>
                  <input
                    type="file"
                    multiple
                    onChange={(e) => setMaterialForm({...materialForm, files: Array.from(e.target.files || [])})}
                    className="w-full border-2 border-black px-4 py-3 font-mono text-sm bg-white focus:shadow-[4px_4px_0px_0px_black] outline-none"
                  />
                  {materialForm.files.length > 0 && (
                    <div className="mt-2 text-xs font-bold uppercase tracking-wider">
                      {materialForm.files.length} file(s) selected
                    </div>
                  )}
                </div>
              </div>
              
              <div className="flex gap-4 justify-end mt-8">
                <button
                  onClick={() => setShowAddMaterial(false)}
                  disabled={uploading}
                  className="border-2 border-black px-6 py-3 bg-white hover:bg-black hover:text-white disabled:bg-gray-200 disabled:text-gray-500 disabled:border-gray-400 transition-colors font-bold uppercase tracking-wider"
                >
                  Cancel
                </button>
                <button 
                  onClick={handleMaterialUpload}
                  disabled={uploading || !materialForm.type || !materialForm.title.trim()}
                  className="border-2 border-black px-6 py-3 bg-black text-white hover:bg-white hover:text-black disabled:bg-gray-400 disabled:border-gray-400 transition-colors font-bold uppercase tracking-wider"
                >
                  {uploading ? "Uploading..." : "Upload Material"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Report Modal */}
      {showReportModal && reportingMaterial && (
        <div className="fixed inset-0 bg-black bg-opacity-80 flex justify-center items-center z-50">
          <div className="bg-white border-4 border-black w-full max-w-md mx-4 shadow-[16px_16px_0px_0px_black]">
            <div className="p-8">
              <h2 className="text-2xl font-bold uppercase tracking-wider mb-4">Report Material</h2>
              <p className="text-sm uppercase tracking-wider mb-8">
                Please provide a reason for reporting this material. Our moderators will review your report.
              </p>
              
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider mb-2">Reason for reporting</label>
                <textarea
                  value={reportReason}
                  onChange={(e) => setReportReason(e.target.value)}
                  placeholder="Please describe why you're reporting this material..."
                  rows={4}
                  className="w-full border-2 border-black px-4 py-3 font-mono text-sm bg-white focus:shadow-[4px_4px_0px_0px_black] outline-none resize-none"
                />
              </div>
              
              <div className="flex gap-4 justify-end mt-8">
                <button
                  onClick={() => setShowReportModal(false)}
                  className="border-2 border-black px-6 py-3 bg-white hover:bg-black hover:text-white transition-colors font-bold uppercase tracking-wider"
                >
                  Cancel
                </button>
                <button
                  onClick={submitReport}
                  disabled={!reportReason.trim()}
                  className="border-2 border-black px-6 py-3 bg-black text-white hover:bg-white hover:text-black disabled:bg-gray-400 disabled:text-white disabled:border-gray-400 transition-colors font-bold uppercase tracking-wider"
                >
                  Submit Report
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default CourseDetails;