import { createFileRoute } from "@tanstack/react-router";
import { WorkshopApp } from "@/workshop/app";

export const Route = createFileRoute("/")({ component: Home });

function Home() {
  return <WorkshopApp />;
}
