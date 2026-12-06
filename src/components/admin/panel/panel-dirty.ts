import { createContext } from "react";

// Lets a part of a panel (for example the rows of a section) tell the panel "something changed"
// when the change is not a typed input: adding or removing a row.
export const PanelDirty = createContext<() => void>(() => {});