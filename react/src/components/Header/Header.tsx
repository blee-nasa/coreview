import React from 'react';
import { Button } from '@/components/Button/Button';
import { ApplicationService } from '@services';
import { Bullet } from '@/components/Bullet/Bullet';

const { getAppName, getEnv, navigateTo, ROUTES } = ApplicationService;

export const Header = () => {
  const appName = getAppName();
  const branchNameShort = getEnv().branchNameShort;

  const AppLogo = () => {
    const handleClick = () => navigateTo(ROUTES.ROOT);

    return (
      <Button
        className="btn"
        onClick={handleClick}
      >
        <span className="fw-bold fst-italic">
          {appName}
          <Bullet />
          {branchNameShort}
        </span>
      </Button>
    )
  }

  return (
    <AppLogo />
  );
}
