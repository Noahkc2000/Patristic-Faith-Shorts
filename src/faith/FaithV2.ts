/* "faith", version 2 (the owner's second recording, 2026-12-29). The shots of the first cut are drawn again inside <FaithV2.Provider value={true}>:
   a shot that reads `useV2()` leaves out a label of the first cut (the new video lays its own) or draws a corrected detail. Outside the provider
   (the first cut, composition "Faith") every shot draws exactly what it drew before. */
import React from 'react';
export const FaithV2 = React.createContext(false);
export const useV2 = () => React.useContext(FaithV2);
/** version 2 only (2026-12-29): the preacher's mouth and head for THIS frame, given by the new video from its own recording.
    `says`: his own words, already set to this frame (its `at` ignores the time it is given); null = his lips are closed.
    `turn`: his head turn, when the new video acts it. undefined = nothing given: the first cut's own mouth and head */
export type V2Preacher = {says: unknown | null; turn?: number};
export const FaithV2Preacher = React.createContext<V2Preacher | undefined>(undefined);
export const useV2Preacher = () => React.useContext(FaithV2Preacher);
