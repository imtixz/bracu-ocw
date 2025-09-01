interface FilterSectionProps {
  selectedDepartments: string[];
  selectedCredits: string[];
  onDepartmentChange: (department: string, checked: boolean) => void;
  onCreditsChange: (credits: string, checked: boolean) => void;
  clearFilters: () => void;
  departments: string[];
  creditsOptions: number[];
}

export default function FilterSection({
  selectedDepartments,
  selectedCredits,
  onDepartmentChange,
  onCreditsChange,
  clearFilters,
  departments,
  creditsOptions,
}: FilterSectionProps) {
  return (
    <div>
      <div className="text-xl font-bold uppercase tracking-wider mb-6">
        Filters
      </div>

      <div className="border-2 border-black mb-6 shadow-[4px_4px_0px_0px_black]">
        <div className="bg-black text-white p-4 border-b-2 border-black">
          <p className="text-lg font-bold uppercase tracking-wider">
            Department
          </p>
        </div>
        <div className="p-4 space-y-3">
          {departments.map((dept) => (
            <div key={dept} className="flex items-center gap-3">
              <input
                type="checkbox"
                id={`dept-${dept}`}
                checked={selectedDepartments.includes(dept)}
                onChange={(e) => onDepartmentChange(dept, e.target.checked)}
                className="w-4 h-4 border-2 border-black accent-black"
              />
              <label
                htmlFor={`dept-${dept}`}
                className="text-sm font-medium cursor-pointer"
              >
                {dept}
              </label>
            </div>
          ))}
        </div>
      </div>

      <div className="border-2 border-black mb-6 shadow-[4px_4px_0px_0px_black]">
        <div className="bg-black text-white p-4 border-b-2 border-black">
          <p className="text-lg font-bold uppercase tracking-wider">Credits</p>
        </div>
        <div className="p-4 space-y-3">
          {creditsOptions.map((credits) => (
            <div key={credits} className="flex items-center gap-3">
              <input
                type="checkbox"
                id={`credits-${credits}`}
                checked={selectedCredits.includes(credits.toString())}
                onChange={(e) =>
                  onCreditsChange(credits.toString(), e.target.checked)
                }
                className="w-4 h-4 border-2 border-black accent-black"
              />
              <label
                htmlFor={`credits-${credits}`}
                className="text-sm font-medium cursor-pointer"
              >
                {credits} Credits
              </label>
            </div>
          ))}
        </div>
      </div>

      <button
        onClick={clearFilters}
        className="w-full border-2 border-black px-6 py-3 bg-black text-white hover:bg-white hover:text-black transition-colors font-bold uppercase tracking-wider"
      >
        Clear Filters
      </button>
    </div>
  );
}
