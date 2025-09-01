import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { config } from "../config/env";
import CourseCard from "../components/CourseCard";
import FilterSection from "../components/FilterSection";

interface Course {
  _id: string;
  code: string;
  name: string;
  department: string;
  credits: number;
  description?: string;
}

const Homepage: React.FC = () => {
  const navigate = useNavigate();
  const [courses, setCourses] = useState<Course[]>([]);
  const [filteredCourses, setFilteredCourses] = useState<Course[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedDepartments, setSelectedDepartments] = useState<string[]>([]);
  const [selectedCredits, setSelectedCredits] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);

  const departments = [...new Set(courses.map((course) => course.department))];
  const creditsOptions = [
    ...new Set(courses.map((course) => course.credits)),
  ].sort((a, b) => a - b);

  useEffect(() => {
    fetchCourses();
  }, []);

  useEffect(() => {
    filterCourses();
  }, [courses, searchTerm, selectedDepartments, selectedCredits]);

  const fetchCourses = async () => {
    try {
      const response = await fetch(`${config.apiBaseUrl}/courses`);
      const data = await response.json();
      setCourses(data);
    } catch (error) {
      console.error("Error fetching courses:", error);
    } finally {
      setLoading(false);
    }
  };

  const filterCourses = () => {
    let filtered = courses;

    if (searchTerm) {
      filtered = filtered.filter(
        (course) =>
          course.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
          course.code.toLowerCase().includes(searchTerm.toLowerCase()) ||
          course.description?.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    if (selectedDepartments.length > 0) {
      filtered = filtered.filter((course) =>
        selectedDepartments.includes(course.department)
      );
    }

    if (selectedCredits.length > 0) {
      filtered = filtered.filter((course) =>
        selectedCredits.includes(course.credits.toString())
      );
    }

    setFilteredCourses(filtered);
  };

  const clearFilters = () => {
    setSearchTerm("");
    setSelectedDepartments([]);
    setSelectedCredits([]);
  };

  const handleDepartmentChange = (department: string, checked: boolean) => {
    if (checked) {
      setSelectedDepartments([...selectedDepartments, department]);
    } else {
      setSelectedDepartments(
        selectedDepartments.filter((d) => d !== department)
      );
    }
  };

  const handleCreditsChange = (credits: string, checked: boolean) => {
    if (checked) {
      setSelectedCredits([...selectedCredits, credits]);
    } else {
      setSelectedCredits(selectedCredits.filter((c) => c !== credits));
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-white font-mono flex items-center justify-center">
        <div className="text-2xl font-bold uppercase tracking-wider">
          Loading courses...
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white font-mono">
      <div className="min-h-[calc(100vh-80px)] h-full">
        <div className="flex flex-col items-center my-12 gap-y-8 mx-6 sm:mx-0">
          <div className="border-4 border-black p-8 shadow-[8px_8px_0px_0px_black] text-center">
            <p className="text-4xl font-bold uppercase tracking-wider mb-4">
              Explore OpenCourseWare
            </p>
            <p className="text-lg uppercase tracking-wider">
              Search for courses, materials & teaching resources
            </p>
          </div>
          <form
            className="flex flex-row items-center border-2 border-black shadow-[4px_4px_0px_0px_black]"
            onSubmit={(e) => {
              e.preventDefault();
            }}
          >
            <input
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full sm:min-w-[512px] px-6 py-4 border-r-2 border-black font-mono text-lg bg-white outline-none"
              placeholder="Search courses..."
            />
            <button
              type="submit"
              className="bg-black text-white px-8 py-4 font-bold uppercase tracking-wider hover:bg-white hover:text-black transition-colors"
            >
              Search
            </button>
          </form>
        </div>

        <div className="flex flex-col sm:flex-row mx-5 sm:mx-12 gap-8">
          <div className="w-full sm:w-[384px] border-2 border-black p-6 shadow-[4px_4px_0px_0px_black]">
            <FilterSection
              selectedDepartments={selectedDepartments}
              selectedCredits={selectedCredits}
              onDepartmentChange={handleDepartmentChange}
              onCreditsChange={handleCreditsChange}
              clearFilters={clearFilters}
              departments={departments}
              creditsOptions={creditsOptions}
            />
          </div>
          <div className="w-full flex flex-col gap-y-6">
            <div className="border-2 border-black p-6 shadow-[4px_4px_0px_0px_black]">
              <div className="flex flex-row justify-between">
                <p className="text-lg font-bold uppercase tracking-wider">
                  Courses
                </p>
                <p className="text-lg font-bold uppercase tracking-wider">
                  {filteredCourses.length} Results
                </p>
              </div>
            </div>
            <div className="space-y-6">
              {filteredCourses.length > 0 ? (
                filteredCourses.map((course) => (
                  <div
                    key={course._id}
                    onClick={() => navigate(`/courses/${course._id}`)}
                    className="border-2 border-black p-6 shadow-[4px_4px_0px_0px_black] hover:shadow-[8px_8px_0px_0px_black] transition-shadow cursor-pointer"
                  >
                    <div className="flex justify-between items-start mb-4">
                      <div className="text-lg font-bold uppercase tracking-wider">
                        {course.code}
                      </div>
                      <div className="border-2 border-black px-3 py-1 bg-black text-white text-xs font-bold uppercase tracking-wider">
                        UNDERGRADUATE
                      </div>
                    </div>
                    <h3 className="text-xl font-bold mb-3">{course.name}</h3>
                    <p className="text-sm mb-4 leading-relaxed">
                      {course.description ?? ""}
                    </p>
                    <div className="flex gap-2">
                      <span className="border-2 border-black px-3 py-1 text-xs font-bold uppercase tracking-wider">
                        {course.credits} Credits
                      </span>
                      <span className="border-2 border-black px-3 py-1 text-xs font-bold uppercase tracking-wider">
                        {course.department}
                      </span>
                    </div>
                  </div>
                ))
              ) : (
                <div className="border-2 border-black p-12 text-center shadow-[4px_4px_0px_0px_black]">
                  <h3 className="text-2xl font-bold uppercase tracking-wider mb-4">
                    No Courses Found
                  </h3>
                  <p className="text-lg mb-6">
                    No courses match your search criteria.
                  </p>
                  <button
                    onClick={clearFilters}
                    className="border-2 border-black px-6 py-3 bg-black text-white hover:bg-white hover:text-black transition-colors font-bold uppercase tracking-wider"
                  >
                    Clear Filters
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Homepage;
