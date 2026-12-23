import { createFileRoute } from "@tanstack/react-router";
import { QuizApp } from "@/components/quiz/QuizApp";
import { KingsApp } from "@/components/kings/KingsApp";
import { SchoolApp } from "@/components/school/SchoolApp";
import { IS_KINGS, IS_SCHOOL } from "@/lib/app";
import { WonderLink } from "@/components/quiz/WonderWorld";
import { CuriosityCorner } from "@/components/quiz/CuriosityCorner";
import { LegalHost } from "@/components/LegalNotice";

export const Route = createFileRoute("/")({ component: Home });

function Home() {
  return (
    <>
      {IS_SCHOOL ? <SchoolApp /> : IS_KINGS ? <KingsApp /> : <QuizApp />}
      <WonderLink />
      <CuriosityCorner />
      <LegalHost />
    </>
  );
}
