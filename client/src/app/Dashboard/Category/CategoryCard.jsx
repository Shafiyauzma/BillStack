import React, { useState, useEffect } from 'react';

import './CategoryCard.css';



const CategoryCard = ( {name, icon, onClick} ) => {
  

  return (
    <div className="card-container" onClick={onClick}>
      <div className='inner-view'>
      <span className='icon'>{icon}</span>
      <p className='category-name'>{name}</p>
      </div>
    </div>
  );
};

export default CategoryCard;
