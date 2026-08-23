import IntroductionPage from '../pages/introduction'
import GlobalReconPage from '../pages/global-recon'
import NotFoundPage from '../pages/not-found'

export const routes = [
  { path: '/', element: IntroductionPage },
  { path: '/global-recon', element: GlobalReconPage },
  { path: '/global-recon/mapping/:reconPlanId', element: GlobalReconPage },
  { path: '/global-recon/results/:runId', element: GlobalReconPage },
  { path: '*', element: NotFoundPage },
]
