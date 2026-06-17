import { Favorite } from "@/server/models/favorite.model";
import { Property, type PropertyLean } from "@/server/models/property.model";

export const favoriteRepository = {
  /** Add a favorite; idempotent thanks to the unique (user, property) index. */
  async add(userId: string, propertyId: string): Promise<void> {
    await Favorite.updateOne(
      { user: userId, property: propertyId },
      { $setOnInsert: { user: userId, property: propertyId } },
      { upsert: true },
    );
  },

  async remove(userId: string, propertyId: string): Promise<boolean> {
    const res = await Favorite.deleteOne({
      user: userId,
      property: propertyId,
    });
    return res.deletedCount > 0;
  },

  /** Property ids the user has favorited (for hydrating heart states). */
  async idsForUser(userId: string): Promise<string[]> {
    const favs = await Favorite.find({ user: userId })
      .select("property")
      .lean<{ property: unknown }[]>();
    return favs.map((f) => String(f.property));
  },

  /** Full favorited properties for the "Saved" page. */
  async listForUser(userId: string): Promise<PropertyLean[]> {
    const favs = await Favorite.find({ user: userId })
      .sort({ createdAt: -1 })
      .select("property")
      .lean<{ property: unknown }[]>();
    const ids = favs.map((f) => f.property);
    if (ids.length === 0) return [];

    const props = await Property.find({ _id: { $in: ids } })
      .populate("agent", "name agentTitle")
      .lean<PropertyLean[]>();

    // preserve favorite order (most-recently saved first)
    const byId = new Map(props.map((p) => [String(p._id), p]));
    return ids
      .map((id) => byId.get(String(id)))
      .filter((p): p is PropertyLean => Boolean(p));
  },
};
