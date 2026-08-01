import { createContext, useContext } from 'react'

// One context carries every action node components need — the components
// themselves stay dumb: they render `data` and call these.
export const StudioContext = createContext(null)
export const useStudio = () => useContext(StudioContext)
