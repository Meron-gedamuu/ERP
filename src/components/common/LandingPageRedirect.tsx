import React, { useContext } from 'react';
import { Navigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { BranchContext } from '../context/branchContext';
import { getConfiguredLandingPage } from '../../Utils/landingPage';
import Loading from './loading';

interface LandingPageRedirectProps {
  children: React.ReactNode;
}

export default function LandingPageRedirect({ children }: LandingPageRedirectProps) {
  const { userDetail, companyDetail } = useContext(BranchContext);
  const userCode = localStorage.getItem('code');

  const { data: landingPage, isLoading } = useQuery({
    queryKey: ['landing_page_redirect', userCode, userDetail?.role?.code ?? null, companyDetail?.code ?? null],
    queryFn: () =>
      getConfiguredLandingPage({
        userCode,
        roleCode: userDetail?.role?.code ?? null,
        companyCode: companyDetail?.code ?? null,
      }),
    enabled: Boolean(userCode),
    staleTime: 5 * 60 * 1000,
    retry: false,
  });

  if (userCode && isLoading) {
    return <Loading />;
  }

  if (landingPage && landingPage !== '/') {
    return <Navigate to={landingPage} replace />;
  }

  return <>{children}</>;
}
