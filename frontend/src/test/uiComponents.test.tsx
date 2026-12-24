import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { RatingStars } from '@/components/ui/RatingStars';
import { ExploreCompaniesView } from '@/features/company-discovery/ExploreCompaniesView';
import { LandingPage } from '@/pages/public/LandingPage';

describe('UI Components & Marketplace Views', () => {
  it('renders No Reviews Yet instead of zero stars when rating is null', () => {
    render(<RatingStars rating={null} reviewCount={0} />);
    expect(screen.getByText('No Reviews Yet')).toBeInTheDocument();
  });

  it('renders landing page hero headline and primary actions', () => {
    render(
      <MemoryRouter>
        <LandingPage />
      </MemoryRouter>
    );
    expect(screen.getByText(/Your ideas\. The right company\./i)).toBeInTheDocument();
    expect(screen.getByText('Find a Company')).toBeInTheDocument();
    expect(screen.getByText('Register Your Company')).toBeInTheDocument();
  });

  it('renders Explore Companies with natural-language search and New Company spotlight', () => {
    render(
      <MemoryRouter>
        <ExploreCompaniesView />
      </MemoryRouter>
    );
    expect(screen.getByText('Discover Indian Service Organizations')).toBeInTheDocument();
    expect(screen.getByText(/Relevant New Companies/i)).toBeInTheDocument();
    expect(screen.getByText('NovaStack Digital')).toBeInTheDocument();
    expect(screen.getByText('SparkByte Studio')).toBeInTheDocument();
  });
});
