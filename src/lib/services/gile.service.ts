import { prisma } from "@/lib/prisma";
import type { GileLookupsDTO } from "@/types/domain";

/**
 * Fetches every GILE lookup table in parallel. Used to hydrate the filter
 * dropdowns on the Prompt/Workflow builder screens (Group -> Institute ->
 * Location, Education Type) plus the Application Stage picker.
 */
export async function getGileLookups(): Promise<GileLookupsDTO> {
  const [groups, institutes, locations, educationTypes, stages] =
    await Promise.all([
      prisma.group.findMany({ orderBy: { name: "asc" } }),
      prisma.institute.findMany({ orderBy: { name: "asc" } }),
      prisma.location.findMany({ orderBy: { city: "asc" } }),
      prisma.educationType.findMany({ orderBy: { name: "asc" } }),
      prisma.applicationStage.findMany({ orderBy: { sortOrder: "asc" } }),
    ]);

  return {
    groups: groups.map((g) => ({ id: g.id, name: g.name, code: g.code })),
    institutes: institutes.map((i) => ({
      id: i.id,
      groupId: i.groupId,
      name: i.name,
      code: i.code,
    })),
    locations: locations.map((l) => ({
      id: l.id,
      instituteId: l.instituteId,
      state: l.state,
      city: l.city,
    })),
    educationTypes: educationTypes.map((e) => ({
      id: e.id,
      name: e.name,
      code: e.code,
    })),
    stages: stages.map((s) => ({
      id: s.id,
      groupId: s.groupId,
      name: s.name,
      code: s.code,
      sortOrder: s.sortOrder,
    })),
  };
}
