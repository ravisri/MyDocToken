import {
  createBrowserRouter,
  Outlet,
  ScrollRestoration,
} from "react-router-dom"

import { RequireSignIn } from "@/components/app/RequireSignIn"
import { BookingConfirmedPage } from "@/pages/BookingConfirmedPage"
import { BookingPage } from "@/pages/BookingPage"
import { DoctorProfilePage } from "@/pages/DoctorProfilePage"
import { DoctorsPage } from "@/pages/DoctorsPage"
import { HomePage } from "@/pages/HomePage"
import { NotFoundPage } from "@/pages/NotFoundPage"
import { PatientDetailsPage } from "@/pages/PatientDetailsPage"
import { SignInPage } from "@/pages/SignInPage"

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
          { path: "/bookings/:bookingId", element: <BookingConfirmedPage /> },
        ],
      },

      { path: "*", element: <NotFoundPage /> },
    ],
  },
])
