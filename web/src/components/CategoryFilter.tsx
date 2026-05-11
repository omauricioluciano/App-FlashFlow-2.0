interface CategoryFilterProps {
  categories: string[];
  selectedCategory: string;
  onChange: (category: string) => void;
}

export function CategoryFilter({ categories, selectedCategory, onChange }: CategoryFilterProps) {
  return (
    <div className="filter-chips">
      {categories.map((category) => (
        <button
          key={category}
          type="button"
          className={selectedCategory === category ? "filter-chip active" : "filter-chip"}
          onClick={() => onChange(category)}
        >
          {category}
        </button>
      ))}
    </div>
  );
}
