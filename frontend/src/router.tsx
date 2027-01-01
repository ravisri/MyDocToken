import { createBrowserRouter } from "react-router-dom"

import { RequireSignIn } from "@/components/app/RequireSignIn"
import { HomePage } from "@/pages/HomePage"
import { NotFoundPage } from "@/pages/NotFoundPage"
import { SignInPage } from "@/pages/SignInPage"

export const router = createBrowserRouter([
  // Public: anyone can open these. Only sign-in, and later privacy and terms.
  { path: "/sign-in", element: <SignInPage /> },

  // Private: signed-out visitors go to /sign-in first. Add new pages here.
  {
    element: <RequireSignIn />,
    children: [{ path: "/", element: <HomePage /> }],
  },

  { path: "*", element: <NotFoundPage /> },
])
