import {
  Outlet,
  RouterProvider,
  createRootRoute,
  createRoute,
  createRouter,
  redirect,
} from "@tanstack/react-router";
import { Suspense, lazy } from "react";
import { AuthGuard } from "./components/AuthGuard";
import { Layout } from "./components/Layout";

const RegistryPage = lazy(() =>
  import("./pages/Registry").then((m) => ({ default: m.RegistryPage })),
);
const HistoryPage = lazy(() =>
  import("./pages/History").then((m) => ({ default: m.HistoryPage })),
);
const StoragePage = lazy(() =>
  import("./pages/Storage").then((m) => ({ default: m.StoragePage })),
);
const GuidePage = lazy(() =>
  import("./pages/Guide").then((m) => ({ default: m.GuidePage })),
);

const PageFallback = () => (
  <div className="flex items-center justify-center h-64">
    <div className="w-5 h-5 border-2 border-primary border-t-transparent rounded-full animate-spin" />
  </div>
);

const rootRoute = createRootRoute({
  component: () => (
    <AuthGuard>
      <Layout>
        <Suspense fallback={<PageFallback />}>
          <Outlet />
        </Suspense>
      </Layout>
    </AuthGuard>
  ),
});

const indexRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/",
  beforeLoad: () => {
    throw redirect({ to: "/registry" });
  },
});

const registryRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/registry",
  component: () => <RegistryPage />,
});

const historyRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/history",
  component: () => <HistoryPage />,
});

const storageRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/storage",
  component: () => <StoragePage />,
});

const guideRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/guide",
  component: () => <GuidePage />,
});

const routeTree = rootRoute.addChildren([
  indexRoute,
  registryRoute,
  historyRoute,
  storageRoute,
  guideRoute,
]);

const router = createRouter({ routeTree });

declare module "@tanstack/react-router" {
  interface Register {
    router: typeof router;
  }
}

export default function App() {
  return <RouterProvider router={router} />;
}
