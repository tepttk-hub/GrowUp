import React from 'react';

interface CountryFlagProps {
  countryId: string;
  className?: string;
  alt?: string;
}

export const CountryFlag: React.FC<CountryFlagProps> = ({ countryId, className, alt }) => {
  const [error, setError] = React.useState(false);

  const src = error ? '/flags/generic.svg' : `/flags/${countryId}.svg`;

  return (
    <img 
      src={src} 
      alt={alt || `Flag of ${countryId}`} 
      className={className} 
      onError={() => setError(true)} 
    />
  );
};
