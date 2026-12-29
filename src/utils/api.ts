import type {
  BusinessProfile,
  ComplianceAssessment,
  RagRetrievedChunk,
  SupportedLanguage,
} from '../types/compliance';

export interface ServerHealthResponse {
  status: string;
  aiConfigured: boolean;
}

export async function fetchServerHealth(): Promise<ServerHealthResponse> {
  const res = await fetch('/api/health');
  if (!res.ok) {
    throw new Error('Unable to check server status.');
  }
  return res.json();
}

export async function searchRagApi(
  query: string,
  profile?: Partial<BusinessProfile>
): Promise<RagRetrievedChunk[]> {
  const res = await fetch('/api/rag/search', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ query, profile }),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: 'Failed to retrieve regulatory sources.' }));
    throw new Error(err.error || 'Failed to retrieve regulatory sources.');
  }
  const data = await res.json();
  return data.sources;
}

export async function assessWithGeminiApi(
  profile: BusinessProfile
): Promise<ComplianceAssessment> {
  const res = await fetch('/api/ai/assess', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ profile }),
  });
  const data = await res.json().catch(() => null);
  if (!res.ok) {
    throw new Error(data?.error || 'Live AI assessment request failed.');
  }
  return data.assessment;
}

export async function chatWithGeminiApi(params: {
  question: string;
  language: SupportedLanguage;
  profile: BusinessProfile;
  assessment: ComplianceAssessment;
}): Promise<{
  content: string;
  citations: Array<{ title: string; url: string; authority: string }>;
  engineMode: 'gemini-rag';
}> {
  const res = await fetch('/api/ai/chat', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(params),
  });
  const data = await res.json().catch(() => null);
  if (!res.ok) {
    throw new Error(data?.error || 'Live AI assistant request failed.');
  }
  return data;
}
