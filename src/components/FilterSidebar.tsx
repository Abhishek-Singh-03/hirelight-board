import { Building2, Code, GraduationCap, MapPin, SlidersHorizontal, Users } from "lucide-react";

interface FilterSidebarProps {
  selectedCategory: string;
  onCategoryChange: (category: string) => void;
  locationFilter: string;
  onLocationChange: (loc: string) => void;
  jobTypesFilter: string[];
  onJobTypesChange: (types: string[]) => void;
  onClearAll: () => void;
  jobStats: {
    total: number;
    remote: number;
    fresher: number;
    government: number;
  };
}

export function FilterSidebar({
  selectedCategory,
  onCategoryChange,
  locationFilter,
  onLocationChange,
  jobTypesFilter,
  onJobTypesChange,
  onClearAll,
  jobStats,
}: FilterSidebarProps) {
  const categories = [
    { id: "all", label: "All Roles", count: jobStats.total, icon: Building2 },
    { id: "fresher", label: "Fresher Jobs", count: jobStats.fresher, icon: GraduationCap },
    { id: "remote", label: "Remote Jobs", count: jobStats.remote, icon: MapPin },
    { id: "government", label: "Government Jobs", count: jobStats.government, icon: Building2 },
    { id: "it", label: "IT & Software", count: Math.floor(jobStats.total * 0.4), icon: Code },
    { id: "internship", label: "Internships", count: Math.floor(jobStats.total * 0.15), icon: Users },
  ];

  const workTypes = ["Full-time", "Internship", "Contract", "Remote"];

  const toggleType = (typeVal: string) => {
    const normalized = typeVal.toLowerCase();
    if (jobTypesFilter.includes(normalized)) {
      onJobTypesChange(jobTypesFilter.filter((t) => t !== normalized));
    } else {
      onJobTypesChange([...jobTypesFilter, normalized]);
    }
  };

  return (
    <div className="lg:sticky lg:top-20 space-y-4">
      <div className="surface-card p-4 space-y-5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <SlidersHorizontal className="h-4 w-4 text-slate-500" />
            <h2 className="font-semibold text-sm text-slate-900">Filters</h2>
          </div>
          <button
            type="button"
            onClick={onClearAll}
            className="text-xs font-medium text-indigo-600 hover:text-indigo-700"
          >
            Clear all
          </button>
        </div>

        {/* Categories */}
        <div className="space-y-1">
          <h3 className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 px-1 mb-1.5">
            Categories
          </h3>
          {categories.map((category) => {
            const isSelected = selectedCategory === category.id;
            return (
              <button
                key={category.id}
                type="button"
                onClick={() => onCategoryChange(category.id)}
                className={`w-full flex items-center justify-between px-2.5 py-2 rounded-lg text-xs font-medium transition-colors ${
                  isSelected
                    ? "bg-indigo-50 text-indigo-700"
                    : "text-slate-600 hover:bg-slate-100/80 hover:text-slate-900"
                }`}
              >
                <div className="flex items-center gap-2">
                  <category.icon
                    className={`h-3.5 w-3.5 ${isSelected ? "text-indigo-600" : "text-slate-400"}`}
                  />
                  <span>{category.label}</span>
                </div>
                <span
                  className={`text-[11px] px-1.5 py-0.5 rounded tabular-nums ${
                    isSelected ? "bg-indigo-100 text-indigo-700" : "bg-slate-100 text-slate-500"
                  }`}
                >
                  {category.count}
                </span>
              </button>
            );
          })}
        </div>

        <div className="h-px bg-slate-200" />

        {/* Location */}
        <div className="space-y-2">
          <h3 className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 px-1">
            Location
          </h3>
          <input
            type="text"
            placeholder="e.g. Bengaluru, Remote"
            className="w-full h-9 bg-slate-50 border border-slate-200 rounded-lg px-3 text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500/30"
            value={locationFilter}
            onChange={(e) => onLocationChange(e.target.value)}
          />
        </div>

        <div className="h-px bg-slate-200" />

        {/* Employment Type */}
        <div className="space-y-2">
          <h3 className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 px-1">
            Employment Type
          </h3>
          <div className="flex flex-wrap gap-1.5">
            {workTypes.map((t) => {
              const active = jobTypesFilter.includes(t.toLowerCase());
              return (
                <button
                  key={t}
                  type="button"
                  onClick={() => toggleType(t)}
                  className={`px-2.5 py-1 rounded-md text-xs font-medium border transition-colors ${
                    active
                      ? "bg-slate-900 text-white border-slate-900"
                      : "bg-white text-slate-600 border-slate-200 hover:bg-slate-50"
                  }`}
                >
                  {t}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
