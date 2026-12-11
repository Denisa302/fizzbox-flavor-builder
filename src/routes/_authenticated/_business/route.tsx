import { createFileRoute, Outlet, redirect } from "@tanstack/react-router";
import { currentAccount } from "@/lib/auth";

export const Route = createFileRoute("/_authenticated/_business")({
  beforeLoad: async () => {
    const acc = await currentAccount();
    if (acc?.type !== "business") throw redirect({ to: "/" });
  },
  component: () => <Outlet />,
});
