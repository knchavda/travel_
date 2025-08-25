import Footer from '@/components/footer';
import { Slot, usePathname } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Image, SafeAreaView, ScrollView, StyleSheet, View } from 'react-native';
import { Provider, useDispatch, useSelector } from 'react-redux';
import Header from '../components/header';
import Sidebar from '../components/sidebar';
import { AppDispatch, RootState, store } from '../store';
import { fetchMenu, initializeApp, setLangCode } from '../store/appSlice';

const splashImageSource = require('../assets/images/image.png');

function AppLayout() {
  const dispatch = useDispatch<AppDispatch>();
  const { langCode, languages, menuItems, status } = useSelector((state: RootState) => state.app);
  const [isDrawerVisible, setDrawerVisible] = useState(false);
  const pathname = usePathname();
  const [isSplashVisible, setIsSplashVisible] = useState(true);

  useEffect(() => {
    if (status === 'idle') {
      dispatch(initializeApp());
    }
  }, [status, dispatch]);

  useEffect(() => {
    if (status === 'succeeded' && languages.length > 0) {
      dispatch(fetchMenu(langCode));
    }
  }, [langCode, status, languages, dispatch]);

  useEffect(() => {
    const timer = setTimeout(() => {
      setIsSplashVisible(false);
    }, 2000);
    return () => clearTimeout(timer);
  }, []);

  const handleLanguageChange = (code: string) => {
    if (code !== langCode) {
      dispatch(setLangCode(code));
    }
  };


  if (isSplashVisible) {
    return (

      <View style={styles.splashContainer}>
        
        <Image
          source={splashImageSource}
          style={styles.splashImage}
          resizeMode="contain"
        />
        
        <ActivityIndicator size="large" color="#0D276B" style={styles.loader} />
      </View>
    );
  }

  if (status === 'loading' || status === 'idle') {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#3B88C3" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <SafeAreaView style={styles.safeArea}>
        <StatusBar style="dark" />
        <Sidebar
          isVisible={isDrawerVisible}
          onClose={() => setDrawerVisible(false)}
          menuItems={menuItems}
        />
        <Header
          onMenuPress={() => setDrawerVisible(true)}
          languages={languages}
          onLanguageChange={handleLanguageChange}
        />
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          style={styles.scrollView}
        >
          <Slot />
          {pathname !== '/' && <Footer />}
        </ScrollView>
      </SafeAreaView>
    </View>
  );
}

export default function RootLayout() {
  return (
    <Provider store={store}>
      <AppLayout />
    </Provider>
  );
}


const styles = StyleSheet.create({
  container: {
    flex: 1,
  },

  splashContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#fbfbfbff',
  },

  splashImage: {
    width: '100%',
    height: '100%',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#eeebebff',
  },

  loader: {
    marginTop: 20,
  },
  safeArea: {
    flex: 1,
    backgroundColor: '#F4F6F8',
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    paddingBottom: 20,
  },
});