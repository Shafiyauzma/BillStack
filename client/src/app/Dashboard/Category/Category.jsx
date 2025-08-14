import React, { useState, useEffect, Suspense } from 'react';
import CategoryCard from './CategoryCard';
import CategoryModal from './CategoryModal';
import './Category.css';
import { FaBriefcaseMedical, FaCar } from 'react-icons/fa';
import { MdCelebration } from 'react-icons/md';
import { BsThreeDots } from 'react-icons/bs';
import { MdCleanHands } from "react-icons/md";
import { GiNotebook, GiGasPump, GiMeal, GiOfficeChair } from "react-icons/gi";

// Lazy load skeleton
const CategorySkeleton = React.lazy(() => import('../../../Skeleton/CategorySkeleton'));

const iconMap = {
  GiMeal: <GiMeal />,
  FaCar: <FaCar />,
  MdCelebration: <MdCelebration />,
  GiNotebook: <GiNotebook />,
  FaBriefcaseMedical: <FaBriefcaseMedical />,
  GiGasPump: <GiGasPump />,
  MdCleanHands: <MdCleanHands />,
  GiOfficeChair: <GiOfficeChair />,
  BsThreeDots: <BsThreeDots />,
};

const Category = () => {
  const [loading, setLoading] = useState(true);
  const [categoryData] = useState([
    { name: 'Food', icon: 'GiMeal' },
    { name: 'Travel', icon: 'FaCar' },
    { name: 'Events', icon: 'MdCelebration' },
    { name: 'Stationery', icon: 'GiNotebook' },
    { name: 'Medical', icon: 'FaBriefcaseMedical' },
    { name: 'Fuel', icon: 'GiGasPump' },
    { name: 'House Keeping', icon: 'MdCleanHands' },
    { name: 'Office Supply', icon: 'GiOfficeChair' },
    { name: 'Other', icon: 'BsThreeDots' }
  ]);

  const [selectedCategory, setSelectedCategory] = useState(null);
  const [selectedIcon, setSelectedIcon] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [date, setDate] = useState('');
  const [time, setTime] = useState('');

  useEffect(() => {
    const timer = setTimeout(() => setLoading(false), 1500);
    return () => clearTimeout(timer);
  }, []);

  const handleCategoryModelOpen = (categoryname, categoryicon) => {
    setSelectedCategory(categoryname);
    setSelectedIcon(categoryicon);
    const now = new Date();
    setDate(now.toLocaleDateString());
    setTime(now.toLocaleTimeString());
    setModalOpen(true);
  };

  return (
    <>
      <Suspense fallback={<div>Loading...</div>}>
        {loading ? (
          <CategorySkeleton />
        ) : (
          <div className="category-container">
            {categoryData.map((category, index) => (
              <CategoryCard
                name={category.name}
                icon={iconMap[category.icon]}
                onClick={() => handleCategoryModelOpen(category.name, category.icon)}
                key={index}
              />
            ))}
          </div>
        )}
      </Suspense>

      <CategoryModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        categoryName={selectedCategory}
        categoryIcon={iconMap[selectedIcon]}
        ptime={time}
        pdate={date}
      />
    </>
  );
};

export default Category;
