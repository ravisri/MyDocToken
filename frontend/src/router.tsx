import {
  createBrowserRouter,
  Outlet,
  ScrollRestoration,
} from "react-router-dom"

import { RequireAdmin } from "@/components/app/RequireAdmin"
import { RequireSignIn } from "@/components/app/RequireSignIn"
import { RequireStaff } from "@/components/app/RequireStaff"
import { ADMIN_CLINICS_PATH, toAdminClinicPage } from "@/lib/admin"
import {
  CLINIC_SETUP_PATH,
  CLINIC_STATUS_PATH,
  START_CLINIC_PATH,
} from "@/lib/clinic-setup"
import {
  DOCTOR_QUEUE_PATH,
  isDoctorAt,
  isReceptionAt,
  PAYMENT_CHECKS_PATH,
  RECEPTION_PATH,
  toBookingPage,
  toVisitPage,
  WALK_IN_PATH,
} from "@/lib/staff-clinic"
import { AdminClinicsPage } from "@/pages/AdminClinicsPage"
import { BookingDetailsPage } from "@/pages/BookingDetailsPage"
import { BookingPage } from "@/pages/BookingPage"
import { ClinicReviewPage } from "@/pages/ClinicReviewPage"
import { ClinicStatusPage } from "@/pages/ClinicStatusPage"
import { CompleteProfilePage } from "@/pages/CompleteProfilePage"
import { DoctorProfilePage } from "@/pages/DoctorProfilePage"
import { DoctorQueuePage } from "@/pages/DoctorQueuePage"
import { DoctorsPage } from "@/pages/DoctorsPage"
import { HomePage } from "@/pages/HomePage"
import { LiveQueuePage } from "@/pages/LiveQueuePage"
import { NotFoundPage } from "@/pages/NotFoundPage"
import { PatientDetailsPage } from "@/pages/PatientDetailsPage"
import { PaymentChecksPage } from "@/pages/PaymentChecksPage"
import { PaymentPage } from "@/pages/PaymentPage"
import { PaymentProofPage } from "@/pages/PaymentProofPage"
import { PaymentStatusPage } from "@/pages/PaymentStatusPage"
import { SignInPage } from "@/pages/SignInPage"
import { StartClinicPage } from "@/pages/StartClinicPage"
import { TodayQueuePage } from "@/pages/TodayQueuePage"
import { TokenPage } from "@/pages/TokenPage"
import { VisitRecordPage } from "@/pages/VisitRecordPage"
import { WalkInPage } from "@/pages/WalkInPage"

export const router = createBrowserRouter([
  {
    // Around every page: a new page opens at the top, and Back returns to the old position.
    element: (
      <>
        <Outlet />
        <ScrollRestoration />
      </>
    ),
    children: [
      // Public: anyone can open these. Only sign-in, and later privacy and terms.
      { path: "/sign-in", element: <SignInPage /> },

      // Private: signed-out visitors go to /sign-in first. Add new pages here.
      {
        element: <RequireSignIn />,
        children: [
          { path: "/", element: <HomePage /> },
          { path: "/doctors", element: <DoctorsPage /> },
          { path: "/doctors/:doctorId", element: <DoctorProfilePage /> },
          { path: "/doctors/:doctorId/book", element: <BookingPage /> },
          {
            path: "/bookings/:bookingId/details",
            element: <PatientDetailsPage />,
          },
          { path: "/bookings/:bookingId/pay", element: <PaymentPage /> },
          { path: "/bookings/:bookingId/proof", element: <PaymentProofPage /> },
          {
            path: "/bookings/:bookingId/payment",
            element: <PaymentStatusPage />,
          },
          { path: "/bookings/:bookingId", element: <TokenPage /> },
          { path: "/bookings/:bookingId/queue", element: <LiveQueuePage /> },

          // Anyone can add a clinic, so these are not inside RequireStaff.
          { path: START_CLINIC_PATH, element: <StartClinicPage /> },
          { path: CLINIC_SETUP_PATH, element: <CompleteProfilePage /> },
          { path: CLINIC_STATUS_PATH, element: <ClinicStatusPage /> },

          // Clinic staff only.
          {
            element: <RequireStaff canOpen={isReceptionAt} />,
            children: [
              { path: RECEPTION_PATH, element: <TodayQueuePage /> },
              { path: PAYMENT_CHECKS_PATH, element: <PaymentChecksPage /> },
              { path: WALK_IN_PATH, element: <WalkInPage /> },
              {
                path: toBookingPage(":bookingId"),
                element: <BookingDetailsPage />,
              },
            ],
          },
          {
            element: <RequireStaff canOpen={isDoctorAt} />,
            children: [
              { path: DOCTOR_QUEUE_PATH, element: <DoctorQueuePage /> },
              { path: toVisitPage(":bookingId"), element: <VisitRecordPage /> },
            ],
          },

          // Our super admins only.
          {
            element: <RequireAdmin />,
            children: [
              { path: ADMIN_CLINICS_PATH, element: <AdminClinicsPage /> },
              {
                path: toAdminClinicPage(":clinicId"),
                element: <ClinicReviewPage />,
              },
            ],
          },
        ],
      },

      { path: "*", element: <NotFoundPage /> },
    ],
  },
])
