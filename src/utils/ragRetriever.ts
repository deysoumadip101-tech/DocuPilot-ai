import { OFFICIAL_KNOWLEDGE_BASE } from '../data/knowledgeBase';
import type {
  BusinessProfile,
  RagRetrievedChunk,
  RegulatoryKnowledgeEntry,
} from '../types/compliance';

const STOP_WORDS = new Set([
  'the', 'and', 'for', 'with', 'that', 'this', 'from', 'want', 'start', 'open',
  'need', 'what', 'how', 'are', 'can', 'will', 'does', 'into', 'your', 'our',
  'have', 'has', 'about', 'near', 'under', 'only', 'also', 'would', 'should',
  'there', 'their', 'which', 'when', 'where', 'who', 'why', 'ami', 'ekta', 'chai',
  'lagbe', 'korte', 'mujhe', 'kya', 'hai', 'mein', 'small', 'new', 'business',
]);

export function tokenize(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter((token) => token.length > 1 && !STOP_WORDS.has(token));
}

function buildSearchDocument(entry: RegulatoryKnowledgeEntry): string {
  return [
    entry.name,
    entry.shortName,
    entry.category,
    entry.authority,
    entry.summary,
    entry.keywords.join(' '),
    entry.eligibilityConditions.join(' '),
    (entry.states ?? []).join(' '),
  ]
    .join(' ')
    .toLowerCase();
}

export function retrieveRelevantRegulations(
  query: string,
  profile?: Partial<BusinessProfile>,
  topK = 6
): RagRetrievedChunk[] {
  const expandedQuery = [
    query,
    profile?.categoryLabel ?? '',
    profile?.state ?? '',
    profile?.city ?? '',
    profile?.ownershipType ?? '',
    profile?.involvesFood ? 'fssai food kitchen foscos hygiene' : '',
    profile?.involvesManufacturing ? 'manufacturing factory pollution pcb legal metrology' : '',
    profile?.involvesImportExport ? 'import export dgft iec' : '',
    profile?.sellsViaPlatforms ? 'gst ecommerce aggregator' : '',
    (profile?.activities ?? []).join(' '),
  ].join(' ');

  const queryTokens = tokenize(expandedQuery);

  const scored = OFFICIAL_KNOWLEDGE_BASE.map((entry) => {
    const docText = buildSearchDocument(entry);
    const docTokens = new Set(tokenize(docText));
    let score = 0;

    for (const qt of queryTokens) {
      if (docTokens.has(qt)) {
        score += 1.2;
      }
      if (entry.keywords.some((kw) => kw.includes(qt) || qt.includes(kw))) {
        score += 2.0;
      }
      if (entry.shortName.toLowerCase().includes(qt) || entry.name.toLowerCase().includes(qt)) {
        score += 2.5;
      }
    }

    if (profile?.category && entry.applicableCategories?.includes(profile.category)) {
      score += 3.0;
    }

    if (profile?.state && entry.states?.includes(profile.state)) {
      score += 1.8;
    }

    if (entry.id === 'gst-registration' || entry.id === 'udyam-msme' || entry.id === 'shops-establishments') {
      score += 1.0;
    }

    return {
      entry,
      score: Math.round(score * 100) / 100,
    };
  })
    .filter((item) => item.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, topK);

  return scored.map(({ entry, score }) => ({
    entryId: entry.id,
    name: entry.name,
    authority: entry.authority,
    officialPortalUrl: entry.officialPortalUrl,
    snippet: `${entry.summary} Statutory fee: ${entry.statutoryFeeText}. Eligibility: ${entry.eligibilityConditions[0]}`,
    score,
    lastVerifiedDate: entry.lastVerifiedDate,
  }));
}

export function getKnowledgeEntryById(id: string): RegulatoryKnowledgeEntry | undefined {
  return OFFICIAL_KNOWLEDGE_BASE.find((entry) => entry.id === id);
}
