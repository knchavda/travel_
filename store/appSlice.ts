import AsyncStorage from '@react-native-async-storage/async-storage';
import { createAsyncThunk, createSlice, PayloadAction } from '@reduxjs/toolkit';
import * as Device from 'expo-device';
import apiClient from '../app/api/client';


interface Language {
    id: string;
    code: string;
    name: string;
    country: string;
    flag: string;
}
interface MenuItem {
    id: string;
    name: string;
    slug: string;
    position: string;
    title: string;
}


interface AppState {
    langCode: string;
    languages: Language[];
    menuItems: MenuItem[];
    status: 'idle' | 'loading' | 'succeeded' | 'failed';
    error: string | null;
}


const initialState: AppState = {
    langCode: 'en',
    languages: [],
    menuItems: [],
    status: 'idle',
    error: null,
};


const getNewToken = async () => {
    const deviceId = Device.osBuildId;
    const formData = new FormData();
    formData.append('device_id', deviceId as string);
    formData.append('username', 'esta_api');
    formData.append('password', '$7n@zV%52j6~74}^+hFY2xc#svKt4');
    const tokenResponse = await apiClient.post('/token', formData, { headers: { 'Content-Type': 'multipart/form-data' } });
    const newToken = tokenResponse.data.token;
    if (!newToken) throw new Error("server error");
    await AsyncStorage.setItem('token', newToken);
    apiClient.defaults.headers.common['Authorization'] = `Bearer ${newToken}`;
    return newToken;
}


export const initializeApp = createAsyncThunk('app/initializeApp', async (_, { rejectWithValue }) => {
    try {
        let token = await AsyncStorage.getItem('token');

        if (token) {
            apiClient.defaults.headers.common['Authorization'] = `Bearer ${token}`;
        } else {
            token = await getNewToken();
        }

        const langResponse = await apiClient.get('/languages');
        return langResponse.data as Language[];

    } catch (error: any) {
        const isAuthError = error.response?.status === 403 || error.response?.status === 401;

        if (isAuthError) {
            try {
                await AsyncStorage.removeItem('token');
                await getNewToken();
                const retryResponse = await apiClient.get('/languages');
                return retryResponse.data as Language[];
            } catch (retryError: any) {
                console.error("error.", retryError.message);
                return rejectWithValue("Token refresh and retry failed.");
            }
        }

        console.error(" REDUX ERROR: .", error.message);
        return rejectWithValue(error.message);
    }
});

export const fetchMenu = createAsyncThunk('app/fetchMenu', async (langCode: string, { rejectWithValue }) => {
    try {
        const menuResponse = await apiClient.get(`/menu/${langCode}`);
        return menuResponse.data as MenuItem[];
    } catch (error: any) {
        return rejectWithValue(error.message);
    }
});


const appSlice = createSlice({
    name: 'app',
    initialState,
    reducers: {
        setLangCode: (state, action: PayloadAction<string>) => {
            state.langCode = action.payload;
        },

    },
    extraReducers: (builder) => {
        builder
            .addCase(initializeApp.pending, (state) => {
                state.status = 'loading';
            })
            .addCase(initializeApp.fulfilled, (state, action) => {
                state.status = 'succeeded';
                state.languages = action.payload;
            })
            .addCase(initializeApp.rejected, (state, action) => {
                state.status = 'failed';
                state.error = action.payload as string;
            })
            .addCase(fetchMenu.fulfilled, (state, action) => {
                state.menuItems = action.payload;
            });
    },
});


export const { setLangCode } = appSlice.actions;
export default appSlice.reducer;