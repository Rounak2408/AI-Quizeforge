import { QuizPageClient } from "@/components/quiz/quiz-page-client";

export default async function QuizPage({
  params,
}: {
  params: Promise<{ quizId: string }>;
}) {
  const { quizId } = await params;
  return <QuizPageClient quizId={quizId} />;
}
