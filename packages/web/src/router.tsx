import type { RouteObject } from 'react-router-dom'
import { AppShell } from '@/components/layout/AppShell'
import { HomePage } from '@/pages/HomePage'
import { UploadPage } from '@/pages/UploadPage'
import { PracticeSetupPage } from '@/pages/PracticeSetupPage'
import { QuizPage } from '@/pages/QuizPage'
import { ExamPage } from '@/pages/ExamPage'
import { ExamResultPage } from '@/pages/ExamResultPage'
import { ErrorBookPage } from '@/pages/ErrorBookPage'
import { ExamHistoryPage } from '@/pages/ExamHistoryPage'
import { SettingsPage } from '@/pages/SettingsPage'

export const routes: RouteObject[] = [
  {
    element: <AppShell />,
    children: [
      { path: '/', element: <HomePage /> },
      { path: '/upload', element: <UploadPage /> },
      { path: '/practice/:bankId', element: <PracticeSetupPage /> },
      { path: '/quiz/:bankId', element: <QuizPage /> },
      { path: '/exam/:bankId', element: <ExamPage /> },
      { path: '/exam/:bankId/result', element: <ExamResultPage /> },
      { path: '/error-book', element: <ErrorBookPage /> },
      { path: '/exam-history', element: <ExamHistoryPage /> },
      { path: '/settings', element: <SettingsPage /> },
    ],
  },
]
