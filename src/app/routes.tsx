import type { RouteObject } from "react-router-dom";
import { BaseLayout } from "@/layouts/BaseLayout";
import { NotFound } from "@/pages/NotFound";
import { Home } from "@/pages/Home";

export const routes: RouteObject[] = [
  {
    path: "/",
    element: <BaseLayout />,
    children: [
      { index: true, element: <Home /> },
      { path: "*", element: <NotFound /> }
    ]
  }
];
