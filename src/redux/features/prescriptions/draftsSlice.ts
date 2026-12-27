import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import { logout } from "@/src/redux/features/auth/authSlice";
import type { RootState } from "@/src/redux/store/store";
import type { PrescriptionDraft } from "@/src/lib/careTypes";

// Unsigned prescriptions, kept while the doctor looks at another page. They
// stay in memory only: health details must not be left on a shared computer.
const draftsSlice = createSlice({
  name: "drafts",
  initialState: {} as Record<string, PrescriptionDraft>,
  reducers: {
    saveDraft: (drafts, action: PayloadAction<{ key: string; draft: PrescriptionDraft }>) => {
      drafts[action.payload.key] = action.payload.draft;
    },
    removeDraft: (drafts, action: PayloadAction<string>) => {
      delete drafts[action.payload];
    },
  },
  extraReducers: (builder) => {
    builder.addCase(logout, () => ({}));
  },
});

export const { saveDraft, removeDraft } = draftsSlice.actions;

export const selectDraft = (key: string) => (state: RootState) => state.drafts[key];

export default draftsSlice.reducer;
