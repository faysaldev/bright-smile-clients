import { baseApi } from "@/src/redux/baseApi/baseApi";
import type { MedicalTest, Medicine } from "@/src/lib/careTypes";
import type { Page } from "@/src/lib/page";
import type { ListType } from "@/src/lib/importList";

const PATHS: Record<ListType, string> = {
  medicines: "/medicines",
  tests: "/medical-tests",
};
const TAGS = { medicines: "Medicine", tests: "MedicalTest" } as const;

// The lists are long and change rarely. They stay ready for a whole day, and
// the server only sends one again after something in it has changed.
const KEEP_LISTS = 24 * 60 * 60;

export interface ListFilter {
  search?: string;
  /** A category of the medicines, or a group of the tests */
  group?: string;
  /** Only what doctors added themselves */
  byDoctors?: boolean;
}

export interface ListPage extends Page<Medicine | MedicalTest> {
  /** Every group there is, for the filter */
  groups: string[];
  /** How many there are without a filter */
  listTotal: number;
}

export interface ImportResult {
  added: number;
  updated: number;
  same: number;
}

const getData = <T,>(response: { data: T }) => response.data;

const catalogApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getMedicines: builder.query<Medicine[], void>({
      query: () => PATHS.medicines,
      transformResponse: getData<Medicine[]>,
      providesTags: ["Medicine"],
      keepUnusedDataFor: KEEP_LISTS,
    }),
    getMedicalTests: builder.query<MedicalTest[], void>({
      query: () => PATHS.tests,
      transformResponse: getData<MedicalTest[]>,
      providesTags: ["MedicalTest"],
      keepUnusedDataFor: KEEP_LISTS,
    }),
    /** One page of either list, for the admin. */
    getListPage: builder.query<ListPage, { type: ListType; page: number } & ListFilter>({
      query: ({ type, ...params }) => ({ url: PATHS[type], params }),
      transformResponse: getData<ListPage>,
      providesTags: (_result, _error, { type }) => [TAGS[type]],
    }),
    /** Everything the filter finds, on all its pages. */
    getListIds: builder.query<string[], { type: ListType } & ListFilter>({
      query: ({ type, ...params }) => ({ url: `${PATHS[type]}/ids`, params }),
      transformResponse: getData<string[]>,
      keepUnusedDataFor: 0,
    }),
    /** For each generic name a patient should not get, the allergy behind it. */
    getAllergyWarnings: builder.query<Record<string, string>, string>({
      query: (patientId) => `${PATHS.medicines}/warnings/${patientId}`,
      transformResponse: getData<Record<string, string>>,
      providesTags: ["Patient", "Medicine"],
    }),
    getSavedMedicines: builder.query<string[], void>({
      query: () => `${PATHS.medicines}/saved`,
      transformResponse: getData<string[]>,
      providesTags: ["SavedMedicine"],
    }),
    setMedicineSaved: builder.mutation<unknown, { id: string; isSaved: boolean }>({
      query: ({ id, isSaved }) => ({
        url: `${PATHS.medicines}/${id}/saved`,
        method: "PUT",
        body: { isSaved },
      }),
      // The star changes at once, and changes back if it could not be saved
      onQueryStarted: ({ id, isSaved }, { dispatch, queryFulfilled }) => {
        const change = dispatch(
          catalogApi.util.updateQueryData("getSavedMedicines", undefined, (ids) => {
            const others = ids.filter((saved) => saved !== id);
            return isSaved ? [...others, id] : others;
          }),
        );
        queryFulfilled.catch(change.undo);
      },
    }),
    saveListItem: builder.mutation<
      unknown,
      { type: ListType; id?: string; data: Record<string, string> }
    >({
      query: ({ type, id, data }) => ({
        url: id ? `${PATHS[type]}/${id}` : PATHS[type],
        method: id ? "PUT" : "POST",
        body: data,
      }),
      invalidatesTags: (_result, _error, { type }) => [TAGS[type], "ActivityLog"],
    }),
    deleteListItems: builder.mutation<{ deleted: number }, { type: ListType; ids: string[] }>({
      query: ({ type, ids }) => ({
        url: `${PATHS[type]}/delete`,
        method: "POST",
        body: { ids },
      }),
      transformResponse: getData<{ deleted: number }>,
      invalidatesTags: (_result, _error, { type }) => [TAGS[type], "ActivityLog"],
    }),
    importList: builder.mutation<ImportResult, { type: ListType; items: object[] }>({
      query: ({ type, items }) => ({
        url: `${PATHS[type]}/import`,
        method: "POST",
        body: { items },
      }),
      transformResponse: getData<ImportResult>,
      invalidatesTags: (_result, _error, { type }) => [TAGS[type], "ActivityLog"],
    }),
  }),
});

export const {
  useGetMedicinesQuery,
  useGetMedicalTestsQuery,
  useGetListPageQuery,
  useLazyGetListIdsQuery,
  useGetAllergyWarningsQuery,
  useGetSavedMedicinesQuery,
  useSetMedicineSavedMutation,
  useSaveListItemMutation,
  useDeleteListItemsMutation,
  useImportListMutation,
} = catalogApi;
