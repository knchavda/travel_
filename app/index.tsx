import { Href, useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Image,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  useWindowDimensions,
} from 'react-native';
import RenderHTML from 'react-native-render-html';
import { useSelector } from 'react-redux';
import { RootState } from '../store';
import apiClient from './api/client';

interface PageData {
  title: string;
  content: string;
}

const bgImage = require('../assets/images/bg.png');
const logoImage = require('../assets/images/logo.png');


export default function HomeScreen() {
  const router = useRouter();
  const { width } = useWindowDimensions();

  const [pageData, setPageData] = useState<PageData | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const { langCode } = useSelector((state: RootState) => state.app);
  const pageSlug = 'home';

  useEffect(() => {
    if (!langCode) return;
    const fetchPageContent = async () => {
      setIsLoading(true);
      try {
        const response = await apiClient.get<PageData>(
          `/page/${pageSlug}/${langCode}`
        );
        setPageData(response.data);
      } catch (error: any) {
        console.error(`PAGE ERROR: '${pageSlug}'`, error.message);
        setPageData(null);
      } finally {
        setIsLoading(false);
      }
    };
    fetchPageContent();
  }, [langCode]);

  const handleStartNow = () => {
    router.push('/form' as Href);
  };


  const tagsStyles = {
    p: styles.paragraph,
    strong: styles.sectionTitle,
    ul: styles.contentWrapper,

    li: {
      ...styles.benefitText,


      marker: {
        color: '#7ED321',
        fontSize: 22,
        content: '"\\2713"',
      },
    },
  };

  if (isLoading) {
    return (
      <SafeAreaView
        style={[styles.safeArea, { justifyContent: 'center', alignItems: 'center' }]}
      >
        <ActivityIndicator size="large" color="#0D276B" />
      </SafeAreaView>
    );
  }

  if (!pageData) {
    return (
      <SafeAreaView
        style={[styles.safeArea, { justifyContent: 'center', alignItems: 'center' }]}
      >
        <Text>Sorry, the content could not be loaded.</Text>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <Image
        source={bgImage}
        style={[styles.backgroundImage, { top: '45%' }]}
        resizeMode="cover"
      />
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContentContainer}
      >
        <View style={styles.container}>
          <Image
            source={logoImage}
            style={styles.logo}
            resizeMode="contain"
          />

          <Text style={styles.mainTitle}>{pageData.title}</Text>

          <RenderHTML
            contentWidth={width}
            source={{ html: pageData.content.replace(/ /g, ' ') }}
            tagsStyles={tagsStyles}
          />

          <TouchableOpacity style={styles.startButton} onPress={handleStartNow}>
            <Text style={styles.startButtonText}>Start Now</Text>
          </TouchableOpacity>
          <Text style={styles.disclaimerText}>
            This app is <Text style={{ fontWeight: 'bold' }}>NOT</Text> affiliated
            with any United States governmental agency.
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}


const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#f8f4f4ff',
  },
  scrollView: {
    flex: 1,
    backgroundColor: 'transparent',
  },
  backgroundImage: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    opacity: 0.15,
    width: '100%',
  },
  scrollContentContainer: {
    paddingBottom: 40,
  },
  container: {
    paddingHorizontal: 20,
    paddingTop: 20,
  },
  contentWrapper: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 20,
    marginBottom: 30,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 5,
  },
  logo: {
    width: '80%',
    height: 60,
    alignSelf: 'center',
    marginBottom: 30,
  },
  mainTitle: {
    fontSize: 26,
    fontWeight: 'bold',
    color: '#0D276B',
    textAlign: 'center',
    marginBottom: 30,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#0D276B',
    marginBottom: 10,
  },
  paragraph: {
    fontSize: 15,
    color: '#0D276B',
    lineHeight: 22,
    marginBottom: 25,
  },
  benefitText: {
    fontSize: 16,
    color: '#0D276B',

    paddingLeft: 10,
    marginBottom: 15,
  },
  startButton: {
    backgroundColor: '#7ED321',
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 20,
  },
  startButtonText: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: 'bold',
  },
  disclaimerText: {
    fontSize: 12,
    color: 'grey',
    textAlign: 'center',
    lineHeight: 18,
  },
});