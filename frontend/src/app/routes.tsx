import { createBrowserRouter } from "react-router";
import LoginPage from "./pages/LoginPage";
import DashboardLayout from "./layouts/DashboardLayout";
import Dashboard from "./pages/Dashboard";
import Projects from "./pages/Projects";
import Budget from "./pages/Budget";
import Expenses from "./pages/Expenses";
import Materials from "./pages/Materials";
import Reports from "./pages/Reports";

export const router = createBrowserRouter([
  {
    path: "/login",
    Component: LoginPage,
  },
  {
    path: "/",
    Component: DashboardLayout,
    children: [
      { index: true, Component: Dashboard },
      { path: "projects", Component: Projects },
      { path: "budget", Component: Budget },
      { path: "expenses", Component: Expenses },
      { path: "materials", Component: Materials },
      { path: "reports", Component: Reports },
    ],
  },
]);
