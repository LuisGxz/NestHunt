import {
  Schema,
  model,
  models,
  Types,
  type Model,
  type InferSchemaType,
} from "mongoose";
import { AMENITIES, PROPERTY_TYPES } from "@/lib/types";

const photoSchema = new Schema(
  {
    gradient: { type: String, required: true },
    label: { type: String, required: true },
  },
  { _id: false },
);

const addressSchema = new Schema(
  {
    line1: { type: String, required: true },
    neighborhood: { type: String, required: true },
    city: { type: String, required: true },
    state: { type: String, required: true },
    zip: { type: String, required: true },
  },
  { _id: false },
);

const locationSchema = new Schema(
  {
    type: { type: String, enum: ["Point"], default: "Point", required: true },
    // GeoJSON order: [longitude, latitude]
    coordinates: {
      type: [Number],
      required: true,
      validate: {
        validator: (v: number[]) => v.length === 2,
        message: "coordinates must be [lng, lat]",
      },
    },
  },
  { _id: false },
);

const propertySchema = new Schema(
  {
    title: { type: String, required: true, trim: true },
    description: { type: String, required: true },
    price: { type: Number, required: true, min: 0, index: true },
    listingType: {
      type: String,
      enum: ["sale", "rent"],
      required: true,
      index: true,
    },
    propertyType: {
      type: String,
      enum: [...PROPERTY_TYPES],
      required: true,
      index: true,
    },
    bedrooms: { type: Number, required: true, min: 0, index: true },
    bathrooms: { type: Number, required: true, min: 0 },
    sqft: { type: Number, required: true, min: 0 },
    lotAcres: { type: Number, min: 0 },
    yearBuilt: { type: Number },
    renovatedYear: { type: Number },
    address: { type: addressSchema, required: true },
    location: { type: locationSchema, required: true },
    amenities: [{ type: String, enum: [...AMENITIES] }],
    photos: { type: [photoSchema], default: [] },
    status: {
      type: String,
      enum: ["published", "draft"],
      default: "published",
      index: true,
    },
    agent: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
  },
  { timestamps: true },
);

// Geospatial index powers $geoWithin / $near map searches.
propertySchema.index({ location: "2dsphere" });

export type PropertyDoc = InferSchemaType<typeof propertySchema>;

/** Shape returned by `.lean()` — includes the generated `_id`. */
export type PropertyLean = PropertyDoc & { _id: Types.ObjectId };

export const Property: Model<PropertyDoc> =
  (models.Property as Model<PropertyDoc>) ??
  model<PropertyDoc>("Property", propertySchema);
