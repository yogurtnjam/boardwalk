import React from 'react';
import { useNavigate } from 'react-router-dom';

function ThemeCard({ name, description, imageUrl, keywords }) {
  const navigate = useNavigate();

  const handleClick = () => {
    navigate(`/search?theme=${keywords}`);
  };

  return (
    <div
      onClick={handleClick}
      className="cursor-pointer rounded-xl overflow-hidden border border-boardwalk-border hover:shadow-md transition-shadow duration-200"
    >
      <div className="w-full h-48 bg-boardwalk-light-gray overflow-hidden">
        {imageUrl
          ? <img src={imageUrl} alt={name} className="w-full h-full object-cover" />
          : <div className="w-full h-full bg-boardwalk-light-gray" />}
      </div>
      <div className="p-4">
        <h3 className="text-base font-semibold text-boardwalk-primary-text mb-1">{name}</h3>
        <p className="text-sm text-boardwalk-secondary-text">{description}</p>
      </div>
    </div>
  );
}

export default ThemeCard;
