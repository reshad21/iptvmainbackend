import { createSlice } from "@reduxjs/toolkit";

export type TSiteSettings = {
    logo: string;
    name: string;
    favicon: string;
};

const initialState: TSiteSettings = {
    logo: "",
    name: "",
    favicon: "",
};

const siteSettingsSlice = createSlice({
    name: "siteSettings",
    initialState,
    reducers: {
        setSiteSettings: (state, action) => {
            state.logo = action.payload.logo;
            state.name = action.payload.name;
            state.favicon = action.payload.favicon;
        },
    },
});

export const { setSiteSettings } = siteSettingsSlice.actions;
export default siteSettingsSlice.reducer;
