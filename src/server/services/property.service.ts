import { connectToDatabase } from "@/lib/db";
import { AuthError } from "@/lib/auth";
import { toPropertyDTO } from "@/server/mappers";
import { propertyRepository } from "@/server/repositories/property.repository";
import type {
  PropertyInput,
  PropertyUpdate,
  PropertySearch,
} from "@/server/dto/property.dto";
import type { PropertyDTO } from "@/lib/types";

export interface SearchResult {
  items: PropertyDTO[];
  total: number;
  page: number;
  pages: number;
  limit: number;
}

class NotFoundError extends AuthError {
  constructor(message = "Listing not found.") {
    super(404, message);
    this.name = "NotFoundError";
  }
}

export const propertyService = {
  async search(params: PropertySearch): Promise<SearchResult> {
    await connectToDatabase();
    const res = await propertyRepository.search(params);
    return {
      items: res.items.map(toPropertyDTO),
      total: res.total,
      page: res.page,
      pages: res.pages,
      limit: res.limit,
    };
  },

  /** Public detail: published listings, or the owner's own draft. */
  async getById(id: string, viewerId?: string): Promise<PropertyDTO> {
    await connectToDatabase();
    const doc = await propertyRepository.findById(id);
    if (!doc) throw new NotFoundError();
    const dto = toPropertyDTO(doc);
    if (dto.status !== "published" && dto.agent.id !== viewerId) {
      throw new NotFoundError();
    }
    return dto;
  },

  async listByAgent(agentId: string): Promise<PropertyDTO[]> {
    await connectToDatabase();
    const docs = await propertyRepository.listByAgent(agentId);
    return docs.map(toPropertyDTO);
  },

  async create(input: PropertyInput, agentId: string): Promise<PropertyDTO> {
    await connectToDatabase();
    const doc = await propertyRepository.create(input, agentId);
    return toPropertyDTO(doc);
  },

  async update(
    id: string,
    patch: PropertyUpdate,
    agentId: string,
  ): Promise<PropertyDTO> {
    await connectToDatabase();
    const existing = await propertyRepository.findById(id);
    if (!existing) throw new NotFoundError();
    if (toPropertyDTO(existing).agent.id !== agentId) {
      throw new AuthError(403, "You can only edit your own listings.");
    }
    const updated = await propertyRepository.update(id, patch);
    if (!updated) throw new NotFoundError();
    return toPropertyDTO(updated);
  },

  async remove(id: string, agentId: string): Promise<void> {
    await connectToDatabase();
    const existing = await propertyRepository.findById(id);
    if (!existing) throw new NotFoundError();
    if (toPropertyDTO(existing).agent.id !== agentId) {
      throw new AuthError(403, "You can only delete your own listings.");
    }
    await propertyRepository.delete(id);
  },
};
