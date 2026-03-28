import { ResultsPageClient } from "@/components/results/results-page-client";

export default async function ResultsPage({
  params,
}: {
  params: Promise<{ quizId: string }>;
}) {
  const { quizId } = await params;
  return <ResultsPageClient quizId={quizId} />;
}
