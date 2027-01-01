import { useContext } from "react";
import { BlueprintContext } from "./context";

export function useBlueprint() {
  const ctx = useContext(BlueprintContext);
  if (!ctx) {
    throw new Error("useBlueprint must be used inside BlueprintProvider");
  }
  return ctx;
}
