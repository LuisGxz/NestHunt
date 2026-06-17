import {
  Schema,
  model,
  models,
  type Model,
  type InferSchemaType,
} from "mongoose";

const favoriteSchema = new Schema(
  {
    user: { type: Schema.Types.ObjectId, ref: "User", required: true },
    property: {
      type: Schema.Types.ObjectId,
      ref: "Property",
      required: true,
    },
  },
  { timestamps: true },
);

// A user can favorite a given property at most once.
favoriteSchema.index({ user: 1, property: 1 }, { unique: true });

export type FavoriteDoc = InferSchemaType<typeof favoriteSchema>;

export const Favorite: Model<FavoriteDoc> =
  (models.Favorite as Model<FavoriteDoc>) ??
  model<FavoriteDoc>("Favorite", favoriteSchema);
