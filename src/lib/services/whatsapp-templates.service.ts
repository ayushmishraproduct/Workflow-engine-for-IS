import { prisma } from "@/lib/prisma";
import type { WhatsAppTemplateDTO } from "@/types/domain";

/**
 * Read-only: these rows mirror what Meta's WhatsApp Business Platform would
 * return for a business's pre-approved templates. There is intentionally no
 * create/update/delete here -- a workflow's WhatsApp node can only select
 * from this list.
 */
export async function getWhatsAppTemplates(): Promise<WhatsAppTemplateDTO[]> {
  const templates = await prisma.whatsAppTemplate.findMany({
    orderBy: { name: "asc" },
  });
  return templates.map((t) => ({
    id: t.id,
    metaTemplateId: t.metaTemplateId,
    name: t.name,
    category: t.category,
    language: t.language,
    status: t.status,
    bodyPreview: t.bodyPreview,
  }));
}
