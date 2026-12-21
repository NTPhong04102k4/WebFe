import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { knowledgeBaseApi, type KnowledgeBaseInput } from "@soldcars/shared/services/api/functions/ai/kb.api";

export const knowledgeBaseKeys = {
  all: ["ai-knowledge-base"] as const,
};

export function useKnowledgeBase() {
  return useQuery({
    queryKey: knowledgeBaseKeys.all,
    queryFn: ({ signal }) => knowledgeBaseApi.list({ signal }),
  });
}

export function useKnowledgeBaseMutations() {
  const queryClient = useQueryClient();
  const invalidate = () => queryClient.invalidateQueries({ queryKey: knowledgeBaseKeys.all });
  return {
    create: useMutation({ mutationFn: (body: KnowledgeBaseInput) => knowledgeBaseApi.create(body), onSuccess: invalidate }),
    update: useMutation({
      mutationFn: ({ id, body }: { id: number; body: KnowledgeBaseInput }) => knowledgeBaseApi.update(id, body),
      onSuccess: invalidate,
    }),
    remove: useMutation({ mutationFn: (id: number) => knowledgeBaseApi.remove(id), onSuccess: invalidate }),
  };
}
