// CategorySkeleton.js
import React from 'react';
import Skeleton from '@mui/material/Skeleton';


const CategorySkeleton = () => {
  return (
    <div className="category-container" style={{border:"none"}}>
      {Array.from({ length: 9 }).map((_, i) => (
        <div className="card-container" key={i} style={{border:"none"}}>
          <div className="inner-view">
            <Skeleton variant="circular" width={50} height={50} />
            <Skeleton variant="text" width={70} height={20} />
          </div>
        </div>
        
      ))}
    </div>
  );
};

export default CategorySkeleton;
