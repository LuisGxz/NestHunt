import { connectToDatabase } from "@/lib/db";
import { AuthError } from "@/lib/auth";
import { toPropertyDTO } from "@/server/mappers";
import { favoriteRepository } from "@/server/repositories/favorite.repository";
import { propertyRepository } from "@/server/repositories/property.repository";
import type { PropertyDTO } from "@/lib/types";

export const favoriteService = {
  async add(userId: string, propertyId: string): Promise<void> {
    await connectToDatabase();
    const property = await propertyRepository.findById(propertyId);
    if (!property) throw new AuthError(404, "Listing not found.");
    await favoriteRepository.add(userId, propertyId);
  },

  async remove(userId: string, propertyId: string): Promise<void> {
    await connectToDatabase();
    await favoriteRepository.remove(userId, propertyId);
  },

  async ids(userId: string): Promise<string[]> {
    await connectToDatabase();
    return favoriteRepository.idsForUser(userId);
  },

  async list(userId: string): Promise<PropertyDTO[]> {
    await connectToDatabase();
    const docs = await favoriteRepository.listForUser(userId);
    return docs.map(toPropertyDTO);
  },
};
