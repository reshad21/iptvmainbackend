import { configureStore } from '@reduxjs/toolkit'
import { combineReducers } from 'redux'
import {
    FLUSH,
    PAUSE,
    PERSIST,
    persistReducer, persistStore,
    PURGE,
    REGISTER,
    REHYDRATE,
} from 'redux-persist'
import storage from 'redux-persist/lib/storage'
import { baseApi } from './api/baseApi'
import authReducer from './features/auth/authSlice'
import counterReducer from './features/Theme/counterSlice'
import themeReducer from './features/Theme/themeSlice'
import siteSettingsReducer from './features/SiteSettings/siteSettingsSlice'

const persistConfig = {
    key: 'auth',
    storage,
}

const persistedReducer = persistReducer(persistConfig, authReducer)

const rootReducer = combineReducers({
    [baseApi.reducerPath]: baseApi.reducer,
    counter: counterReducer,
    auth: persistedReducer,
    theme: themeReducer,
    siteSettings: siteSettingsReducer,
});

export const store = configureStore({
    reducer: rootReducer,
    middleware: (getDefaultMiddlewares) =>
        getDefaultMiddlewares({
            serializableCheck: {
                ignoredActions: [FLUSH, REHYDRATE, PAUSE, PERSIST, PURGE, REGISTER],
            },
        }).concat(baseApi.middleware),
})



// Infer the `RootState` and `AppDispatch` types from the store itself
export type RootState = ReturnType<typeof store.getState>
// Inferred type: {posts: PostsState, comments: CommentsState, users: UsersState}
export type AppDispatch = typeof store.dispatch;

export const persistor = persistStore(store)