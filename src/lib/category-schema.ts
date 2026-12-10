import { CATEGORY_VALUES, type CategoryValue } from "@/lib/categories";
import { z } from "zod";

export const categorySchema = z.enum(CATEGORY_VALUES as [CategoryValue, ...CategoryValue[]]);
