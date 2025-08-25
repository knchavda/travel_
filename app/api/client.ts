import AsyncStorage from '@react-native-async-storage/async-storage';
import axios from 'axios';

const apiClient = axios.create({
    baseURL: 'https://app.44d7defe02178ef04b134bbb5364a7bc-15235.sites.k-hosting.co.uk/api',
});

apiClient.interceptors.request.use(async (config) => {
    const token = await AsyncStorage.getItem('token');
    console.log('Current Token from AsyncStorage:', token);

    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
});

export default apiClient;