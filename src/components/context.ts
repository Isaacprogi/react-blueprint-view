import { createContext } from "react";
import type { BlueprintContextType } from "../../utils/type";

export const BlueprintContext = createContext<BlueprintContextType | null>(
  null
);
