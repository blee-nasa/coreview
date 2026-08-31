import React from 'react';
import { Button } from '../Button';
import { getAppName, getEnv, navigateTo, ROUTES } from '@api';
import { Bullet } from '../Bullet';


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
