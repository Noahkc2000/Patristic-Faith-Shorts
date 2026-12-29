/* "faith", version 2 (the owner's second recording, 2026-12-29). The shots of the first cut are drawn again inside <FaithV2.Provider value={true}>:
   a shot that reads `useV2()` leaves out a label of the first cut (the new video lays its own) or draws a corrected detail. Outside the provider
   (the first cut, composition "Faith") every shot draws exactly what it drew before. */
import React from 'react';
export const FaithV2 = React.createContext(false);
export const useV2 = () => React.useContext(FaithV2);
